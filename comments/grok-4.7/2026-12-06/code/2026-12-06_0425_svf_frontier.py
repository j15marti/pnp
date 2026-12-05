#!/usr/bin/env python3
"""Grok 4.7 (2026-12-06 ~04 KST): exact / improved t-probe scalar-equality frontier for M49-SVF-1.

Model (SVF-1): x in {0,1}^r is preprocessed into a deterministic s-bit snapshot; a claim y
arrives later; the verifier may read <= t raw coordinates of x (adaptively) and must output
[x = y] exactly.  A snapshot fiber A is admissible iff every point of A is isolated inside A by a
subcube of codimension <= t (a "t-witness family", = teaching dimension <= t).  Hence
    s_min(r,t) = ceil(log2 chi_t(r)),  chi_t(r) = min #parts of a partition of {0,1}^r into
    t-witness families,
and the fiber bound gives s_min >= r - log2 f(r,t), f(r,t) = max size of a t-witness family.

Sections
  A. spot check of M49-PRT-1 formula F(d,q) by brute force (review).
  B. f(r,t) exactly (SAT, pysat) for small r, versus SVF's D(r,t) = sum_{i<=t} C(r,i).
  C. chi_t(r) exactly (SAT) for small r  ->  exact s_min(r,t).
  D. linear coset-leader construction: max m such that some m x r binary matrix H has every
     syndrome equal to a sum of exactly t DISTINCT columns (=> saving of m bits).
     Compared with SVF's t*floor(log2 floor(r/t)) and with the unequal-block value.
All numbers printed are computed by this script; nothing is hard-coded except formulas.
"""
import itertools, math, sys, time
from pysat.solvers import Cadical153
from pysat.card import CardEnc, EncType
from pysat.formula import IDPool

def D(r, t):
    return sum(math.comb(r, i) for i in range(min(t, r) + 1))

# ---------------- A. PRT-1 spot check ----------------
def prt_bruteforce(d):
    k = d + 1
    def full(p, odd):
        par = bin(p).count('1') & 1
        last = par ^ (1 if odd else 0)
        return [(p >> (d - 1 - i)) & 1 for i in range(d)] + [last]
    targets = [full(y, False) for y in range(2 ** d)]
    claims = [full(x, True) for x in range(2 ** d)]
    def mm(a, Y):
        for i in range(k):
            if a[i] != Y[i]:
                return i
        raise AssertionError
    best = [0] * (2 ** d + 1)
    for mask in range(2 ** (2 ** d)):
        qs = [i for i in range(2 ** d) if mask >> i & 1]
        vecs = {tuple(mm(claims[i], Y) for i in qs) for Y in targets}
        q = len(qs)
        best[q] = max(best[q], len(vecs))
    return best

def F(d, q):
    return 1 + sum(min(2 ** j, q) for j in range(d))

# ---------------- witness structure ----------------
def subcubes(r, t):
    """list of (S tuple, pattern) as (maskS, valS) with |S|<=t"""
    out = []
    for w in range(t + 1):
        for S in itertools.combinations(range(r), w):
            mS = sum(1 << i for i in S)
            out.append(mS)
    return out

def members(r, mS, val):
    free = [i for i in range(r) if not mS >> i & 1]
    base = val & mS
    res = []
    for bits in range(1 << len(free)):
        y = base
        for j, i in enumerate(free):
            if bits >> j & 1:
                y |= 1 << i
        res.append(y)
    return res

def is_witness_family(A, r, t):
    A = set(A)
    Ss = subcubes(r, t)
    for x in A:
        ok = False
        for mS in Ss:
            if all(((y ^ x) & mS) != 0 for y in A if y != x):
                ok = True
                break
        if not ok:
            return False
    return True

# ---------------- B. f(r,t) ----------------
def max_family(r, t):
    pool = IDPool()
    a = {x: pool.id(('a', x)) for x in range(1 << r)}
    cls = []
    Ss = subcubes(r, t)
    for x in range(1 << r):
        ws = []
        for mS in Ss:
            w = pool.id(('w', x, mS))
            ws.append(w)
            for y in members(r, mS, x):
                if y != x:
                    cls.append([-w, -a[y]])
        cls.append([-a[x]] + ws)
    lits = list(a.values())
    lo, hi, best = 1, 1 << r, None
    # increase k until UNSAT (monotone)
    k = 1
    model_best = None
    while True:
        card = CardEnc.atleast(lits, bound=k, vpool=pool, encoding=EncType.seqcounter)
        with Cadical153(bootstrap_with=cls + card.clauses) as s:
            if s.solve():
                m = set(v for v in s.get_model() if v > 0)
                A = [x for x in range(1 << r) if a[x] in m]
                assert is_witness_family(A, r, t)
                model_best = A
                k = len(A) + 1
            else:
                return k - 1, model_best

# ---------------- C. chi_t(r) ----------------
def partition_exists(r, t, K):
    pool = IDPool()
    N = 1 << r
    c = {(x, k): pool.id(('c', x, k)) for x in range(N) for k in range(K)}
    cls = []
    for x in range(N):
        cls.append([c[(x, k)] for k in range(K)])
    cls.append([c[(0, 0)]])  # symmetry breaking
    Ss = subcubes(r, t)
    for x in range(N):
        ws = []
        for mS in Ss:
            w = pool.id(('w', x, mS))
            ws.append(w)
            for y in members(r, mS, x):
                if y != x:
                    for k in range(K):
                        cls.append([-w, -c[(x, k)], -c[(y, k)]])
        cls.append(ws)
    with Cadical153(bootstrap_with=cls) as s:
        if not s.solve():
            return None
        m = set(v for v in s.get_model() if v > 0)
    parts = [[x for x in range(N) if c[(x, k)] in m and all(c[(x, j)] not in m for j in range(k))] for k in range(K)]
    for P in parts:
        assert is_witness_family(P, r, t)
    assert sum(len(P) for P in parts) == N
    return parts

def chi(r, t, f):
    K = max(1, math.ceil((1 << r) / f))
    while True:
        P = partition_exists(r, t, K)
        if P is not None:
            return K, P
        K += 1

# ---------------- D. linear exact-t sum covers ----------------
def exact_t_cover(r, m, t, seed_cols=None):
    """SAT: m x r matrix H s.t. every v in F2^m is sum of exactly t distinct columns."""
    pool = IDPool()
    h = {(i, b): pool.id(('h', i, b)) for i in range(r) for b in range(m)}
    cls = []
    # xor helper per (subset, bit): z = xor of h over subset
    tuples = list(itertools.combinations(range(r), t))
    z = {}
    for T in tuples:
        for b in range(m):
            # build chain xor
            prev = h[(T[0], b)]
            for j in T[1:]:
                nz = pool.id(('x', T[:T.index(j) + 1], b))
                q = h[(j, b)]
                cls += [[-nz, prev, q], [-nz, -prev, -q], [nz, -prev, q], [nz, prev, -q]]
                prev = nz
            z[(T, b)] = prev
    for v in range(1 << m):
        sels = []
        for T in tuples:
            p = pool.id(('p', v, T))
            sels.append(p)
            for b in range(m):
                lit = z[(T, b)] if (v >> b & 1) else -z[(T, b)]
                cls.append([-p, lit])
        cls.append(sels)
    # symmetry breaking: column 0 is zero vector is WLOG? (translate: adding a fixed vector u to all
    # columns shifts every t-sum by t*u; for even t this is identity, so WLOG col0 = 0 when t even)
    if t % 2 == 0:
        for b in range(m):
            cls.append([-h[(0, b)]])
    with Cadical153(bootstrap_with=cls) as s:
        if not s.solve():
            return None
        mod = set(v for v in s.get_model() if v > 0)
    H = [[1 if h[(i, b)] in mod else 0 for b in range(m)] for i in range(r)]
    cols = [sum(H[i][b] << b for b in range(m)) for i in range(r)]
    # independent verification
    sums = set()
    for T in tuples:
        v = 0
        for i in T:
            v ^= cols[i]
        sums.add(v)
    assert sums == set(range(1 << m)), "verification failed"
    return cols

def svf_saving(r, t):
    q = r // t
    return t * int(math.floor(math.log2(q))) if q >= 1 else 0

def unequal_block_saving(r, t):
    best = 0
    for a in itertools.product(range(0, int(math.log2(r)) + 1), repeat=t):
        if sum(2 ** x for x in a) <= r:
            best = max(best, sum(a))
    return best

def verify_scheme(r, t, cols, m, trials_all=True):
    """Exhaustively verify the linear snapshot scheme: snapshot = codeword c (r-m bits), verifier
    reads <= t coords.  Returns number of (x,y) pairs checked."""
    N = 1 << r
    def syn(x):
        v = 0
        for i in range(r):
            if x >> i & 1:
                v ^= cols[i]
        return v
    leader = {}
    for T in itertools.combinations(range(r), t):
        v = 0
        for i in T:
            v ^= cols[i]
        if v not in leader:
            leader[v] = sum(1 << i for i in T)
    assert len(leader) == 1 << m
    centre = [x ^ leader[syn(x)] for x in range(N)]
    codewords = sorted(set(centre))
    assert len(codewords) == 1 << (r - m)
    checked = 0
    maxreads = 0
    for x in range(N):
        cx = centre[x]
        for y in range(N):
            cy = centre[y]
            if cy != cx:
                out = False; reads = 0
            else:
                S = leader[syn(y)]  # witness = support of y's leader
                reads = bin(S).count('1')
                out = ((x ^ y) & S) == 0
            maxreads = max(maxreads, reads)
            assert out == (x == y)
            checked += 1
    return checked, maxreads


def _run_case(args):
    kind, r, t = args
    t0 = time.time()
    if kind == 'f':
        f, A = max_family(r, t)
        return (kind, r, t, f, sorted(A), time.time() - t0)
    if kind == 'chi':
        f = FKNOWN[(r, t)]
        K, P = chi(r, t, f)
        return (kind, r, t, K, sorted(len(p) for p in P), time.time() - t0)
    if kind == 'lin':
        m = 0; cols_best = None
        while math.comb(r, t) >= (1 << (m + 1)):
            cols = exact_t_cover(r, m + 1, t)
            if cols is None:
                break
            m += 1; cols_best = cols
        ver = None
        if r <= 10 and cols_best is not None:
            ver = verify_scheme(r, t, cols_best, m)
        return (kind, r, t, m, (cols_best, ver), time.time() - t0)

FKNOWN = {}

def run_pool(cases, timeout):
    import multiprocessing as mp
    res = {}
    with mp.Pool(7) as pool:
        handles = {c: pool.apply_async(_run_case, (c,)) for c in cases}
        deadline = time.time() + timeout
        for c, h in handles.items():
            try:
                res[c] = h.get(timeout=max(1, deadline - time.time()))
            except mp.TimeoutError:
                res[c] = None
        pool.terminate()
    return res

if __name__ == '__main__':
    T = int(sys.argv[1]) if len(sys.argv) > 1 else 300
    t0 = time.time()
    print('== A. M49-PRT-1 brute force: max #reply vectors over q-query sets vs F(d,q)')
    for d in range(1, 5):
        b = prt_bruteforce(d)
        ok = all(b[q] == F(d, q) for q in range(2 ** d + 1))
        print(f'd={d}: brute={b}  F={[F(d,q) for q in range(2**d+1)]}  match={ok}')
    print(f'\n== B. f(r,t) = max t-witness family (exact, SAT; per-batch wall limit {T}s) vs D(r,t)')
    fc = [('f', r, 1) for r in range(2, 8)] + [('f', r, 2) for r in range(3, 8)] + [('f', r, 3) for r in range(4, 8)]
    res = run_pool(fc, T)
    for c in fc:
        _, r, t = c
        if res[c] is None:
            print(f'r={r} t={t}: TIMEOUT (not decided within limit)  D={D(r,t)}  C(r,t)={math.comb(r,t)}')
            continue
        _, _, _, f, A, el = res[c]
        FKNOWN[(r, t)] = f
        print(f'r={r} t={t}: f={f}  D={D(r,t)}  C(r,t)={math.comb(r,t)}  ({el:.1f}s) example={A[:16]}{"..." if len(A)>16 else ""}', flush=True)
    print(f'\n== C. chi_t(r) (exact min partition into t-witness families) and exact s_min=ceil(log2 chi)')
    cc = [('chi', r, t) for (r, t) in [(2,1),(3,1),(4,1),(5,1),(6,1),(3,2),(4,2),(5,2),(6,2),(4,3),(5,3),(6,3)] if (r, t) in FKNOWN]
    res = run_pool(cc, T)
    for c in cc:
        _, r, t = c
        f = FKNOWN[(r, t)]
        lowD = max(0, math.ceil(r - math.log2(D(r, t))))
        lowf = max(0, math.ceil(r - math.log2(f)))
        up = r - svf_saving(r, t)
        if res[c] is None:
            print(f'r={r} t={t}: TIMEOUT | SVF lower={lowD} fiber lower={lowf} SVF upper={up}')
            continue
        _, _, _, K, sizes, el = res[c]
        smin = math.ceil(math.log2(K)) if K > 1 else 0
        print(f'r={r} t={t}: chi={K} s_min={smin} | SVF lower ceil(r-log2 D)={lowD}, fiber lower ceil(r-log2 f)={lowf}, SVF upper r-t*floor(log2 floor(r/t))={up}  part sizes={sizes} ({el:.1f}s)', flush=True)
    print('\n== D. linear exact-t-sum covers (saving m bits)')
    lc = [('lin', r, 2) for r in range(3, 21)] + [('lin', r, 3) for r in range(4, 15)]
    res = run_pool(lc, T)
    for c in lc:
        _, r, t = c
        ub = int(math.floor(math.log2(D(r, t))))
        if res[c] is None:
            print(f't={t} r={r}: TIMEOUT  SVF={svf_saving(r,t)} unequal-blocks={unequal_block_saving(r,t)} upper={ub}')
            continue
        _, _, _, m, (cols, ver), el = res[c]
        line = f't={t} r={r}: m_lin>={m} (max m with SAT found; next m UNSAT or C(r,t)<2^(m+1))  SVF={svf_saving(r,t)}  unequal-blocks={unequal_block_saving(r,t)}  saving-upper floor(log2 D)={ub}  cols={cols} ({el:.1f}s)'
        if ver:
            line += f'  [scheme exhaustively verified on {ver[0]} (x,y) pairs, max reads {ver[1]}]'
        print(line, flush=True)
    print(f'\nelapsed {time.time()-t0:.1f}s')
