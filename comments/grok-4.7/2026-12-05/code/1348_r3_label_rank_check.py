#!/usr/bin/env python3
# file: comments/grok-4.7/2026-12-05/code/1348_r3_label_rank_check.py
"""Grok 4.7 work 2026-12-05 1348 KST.
Exact minimum joint block-label rank for r=3 affine reads (APA-1 'not claimed optimal for r>2').
R_min(U1,U2,U3;k) = min{dim W : dim(W cap U_j) >= k for all j}   (Lemma A)
Theorem B: R_min = max{k, 3k - sigma, max_{i<j}(2k - d_ij), min(k,c) + ceil(3(k-c)_+/2)}
  c = dim(U1 cap U2 cap U3), d_ij = dim(U_i cap U_j), sigma = sum dim U_j - dim(U1+U2+U3).
This script: (1) exhaustive R_min over F2^m vs formula; (2) exhaustive check of the
4-variable packing identity used in the construction; (3) r=4 exploration vs max over triples.
Seed 20261205. Pure Python, no dependencies."""
import itertools, random, json, sys, time
random.seed(20261205)

def reduce_basis(vs):
    basis = []
    for v in vs:
        for b in basis:
            if v ^ b < v: v ^= b
        if v:
            basis = [b ^ v if b ^ v < b else b for b in basis]
            basis.append(v); basis.sort(reverse=True)
    return tuple(basis)

def span(B):
    s = {0}
    for b in B: s |= {x ^ b for x in s}
    return frozenset(s)

def dimset(S): return len(S).bit_length() - 1

def all_subspaces(m):
    seen = {()}; out = []; frontier = [()]
    while frontier:
        nf = []
        for B in frontier:
            out.append(B); S = span(B)
            for v in range(1, 1 << m):
                if v not in S:
                    C = reduce_basis(list(B) + [v])
                    if C not in seen: seen.add(C); nf.append(C)
        frontier = nf
    return out

SUBS = {}; SPANS = {}
def subs(m):
    if m not in SUBS:
        L = sorted(all_subspaces(m), key=len)
        SUBS[m] = L; SPANS[m] = [span(B) for B in L]
    return SUBS[m], SPANS[m]

def rmin(m, Us, k):
    L, S = subs(m)
    US = [span(u) for u in Us]
    for B, SW in zip(L, S):
        if all(dimset(SW & s) >= k for s in US): return len(B)
    return None

def formula3(Us, k):
    S = [span(u) for u in Us]
    u = [dimset(s) for s in S]
    c = dimset(S[0] & S[1] & S[2])
    d = [dimset(S[i] & S[j]) for i, j in itertools.combinations(range(3), 2)]
    tot = dimset(span(reduce_basis([v for B in Us for v in B])))
    sigma = sum(u) - tot
    K = max(0, k - c)
    return max([k, 3 * k - sigma] + [2 * k - x for x in d] + [min(k, c) + (3 * K + 1) // 2])

def random_subspace(m, dim, pool):
    vs = []
    while len(reduce_basis(vs)) < dim:
        vs.append(random.choice(pool) if (pool and random.random() < 0.6) else random.randrange(1, 1 << m))
    return reduce_basis(vs)

def block_instance(m):
    """Build a triple from random D4 block multiplicities, then apply random invertible map."""
    while True:
        mult = {t: random.randint(0, 2) for t in ['123','12','13','23','1','2','3','T','0']}
        dimV = sum(mult.values()) + mult['T']
        if 1 <= dimV <= m: break
    e = iter(range(m)); U = [[], [], []]
    for t, n in mult.items():
        for _ in range(n):
            if t == 'T':
                a, b = 1 << next(e), 1 << next(e)
                U[0].append(a); U[1].append(b); U[2].append(a ^ b)
            else:
                v = 1 << next(e)
                for ch in t:
                    if ch in '123': U[int(ch) - 1].append(v)
    while True:  # random invertible matrix on F2^m
        cols = [random.randrange(1, 1 << m) for _ in range(m)]
        if len(reduce_basis(cols)) == m: break
    def app(v):
        r = 0
        for i in range(m):
            if v >> i & 1: r ^= cols[i]
        return r
    return [reduce_basis([app(v) for v in Ui]) for Ui in U], mult

def part1():
    stats = dict(cases=0, mismatches=0, by_m={}, apa_gap=0)
    plan = {3: (300, 300), 4: (300, 300), 5: (200, 200), 6: (60, 60)}
    for m, (nr, nb) in plan.items():
        subs(m)
        cnt = 0
        for it in range(nr + nb):
            if it < nr:
                pool = [random.randrange(1, 1 << m) for _ in range(3)]
                Us = [random_subspace(m, random.randint(1, m), pool) for _ in range(3)]
            else:
                Us, _ = block_instance(m)
                if any(len(u) == 0 for u in Us): continue
            kmax = min(len(u) for u in Us)
            for k in range(1, kmax + 1):
                r = rmin(m, Us, k); f = formula3(Us, k)
                stats['cases'] += 1; cnt += 1
                if r != f:
                    stats['mismatches'] += 1
                    print('MISMATCH', m, Us, k, r, f)
                S = [span(u) for u in Us]; c = dimset(S[0] & S[1] & S[2])
                if r < c + 3 * (k - c) and k > c: stats['apa_gap'] += 1
        stats['by_m'][m] = cnt
    return stats

def gmax(K, n):  # brute force max sum b_p, b_p<=n_p, b_ij+b_ik<=K
    best = -1
    for b in itertools.product(*[range(min(x, K) + 1) for x in n]):
        if b[0] + b[1] <= K and b[0] + b[2] <= K and b[1] + b[2] <= K:
            best = max(best, sum(b))
    return best

def part2(N=9):
    """Packing identity: max{sum b + f : b_p<=n_p, f<=t, b_ij+b_ik+f<=K} = min(sum n + t, K+min n, floor(3K/2))."""
    checks = 0; bad = 0
    for K in range(0, N + 1):
        for n in itertools.product(range(N + 1), repeat=3):
            if not (n[0] <= n[1] <= n[2]): continue
            g = [gmax(Kp, n) for Kp in range(K + 1)]
            for t in range(N + 1):
                best = max(f + g[K - f] for f in range(min(t, K) + 1))
                pred = min(sum(n) + t, K + n[0], (3 * K) // 2)
                checks += 1
                if best != pred: bad += 1
            # also g closed form
            for Kp in range(K + 1):
                if g[Kp] != min(sum(n), Kp + n[0], (3 * Kp) // 2): bad += 1
    return dict(checks=checks, failures=bad)

def part3():
    """r=4: compare exhaustive R_min with max over the four sub-triples of formula3 (a valid lower bound)."""
    out = dict(cases=0, gap=0, examples=[])
    for m in [3, 4, 5]:
        subs(m)
        for it in range({3: 200, 4: 200, 5: 80}[m]):
            pool = [random.randrange(1, 1 << m) for _ in range(3)]
            Us = [random_subspace(m, random.randint(1, m), pool) for _ in range(4)]
            for k in range(1, min(len(u) for u in Us) + 1):
                r = rmin(m, Us, k)
                lb = max(formula3([Us[a] for a in tr], k) for tr in itertools.combinations(range(4), 3))
                out['cases'] += 1
                assert r >= lb
                if r > lb:
                    out['gap'] += 1
                    if len(out['examples']) < 3:
                        out['examples'].append(dict(m=m, k=k, U=[list(u) for u in Us], rmin=r, triple_lb=lb))
    return out

if __name__ == '__main__':
    t0 = time.time()
    p1 = part1(); print('PART1 exhaustive r=3 R_min vs Theorem B:', json.dumps(p1))
    p2 = part2(); print('PART2 packing identity grid K,n_p,t<=9:', json.dumps(p2))
    p3 = part3(); print('PART3 r=4 R_min vs max-over-triples:', json.dumps(p3))
    # explicit r=4 certificate: U1=<1100,0010>, U2=<1001>, U3=<0010,0001>, U4=<1010,0101>, k=1
    Us = [(12, 2), (9,), (2, 1), (10, 5)]
    US = [span(u) for u in Us]
    two = [B for B in subs(4)[0] if len(B) <= 2]
    ok2 = [B for B in two if all(dimset(span(B) & s) >= 1 for s in US)]
    print('PART3b r=4 explicit example: #subspaces F2^4 =', len(subs(4)[0]), '; feasible W of dim<=2:', len(ok2),
          '; triple bounds:', [formula3([Us[a] for a in tr], 1) for tr in itertools.combinations(range(4), 3)],
          '; R_min =', rmin(4, Us, 1))
    print('subspace counts m=3..6:', [len(subs(m)[0]) for m in (3, 4, 5, 6)])
    print('elapsed_s %.1f' % (time.time() - t0))
