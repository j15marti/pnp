#!/usr/bin/env python3
"""Grok 4.7 hourly work 2026-11-29: linear-observation separator interface vs
coordinate interface, period-surplus identity, and exact subspace-arrangement
path-width on small families.  Deterministic (fixed seeds).  Pure Python 3.

Objects (UCAC 06:00 Theorem 1 conventions): factor R_i is a set of 0/1 rows on
scope S_i (a tuple of global variable indices).  Stab_i = {v in F2^{S_i} :
R_i + v = R_i}.  U_i = forms supported on S_i annihilating Stab_i (so R_i
depends only on U_i x).  For a prefix A with complement B:
  lin(A)   = dim(U_A cap U_B) = dim U_A + dim U_B - dim U_E
  coord(A) = |X_A cap X_B|,  X_A = union of scopes in A
  P(A)     = {v in F2^{X_A}: v|S_i in Stab_i for all i in A}  (prefix period space)
Identity checked here (proved in the .tex):
  lin(A) = coord(A) - dim P(A) - dim P(B) + dim P(E).
For complement-symmetric factors (Stab_i = {0, 1_{S_i}}): dim P(A) = #components,
so lin(A) = cycle rank of the bipartite component graph H_{A,B}.
"""
import itertools, random, json, sys, hashlib

def rank(vecs):
    basis = {}  # pivot -> vec
    r = 0
    for v in vecs:
        while v:
            p = v.bit_length() - 1
            if p in basis:
                v ^= basis[p]
            else:
                basis[p] = v; r += 1; break
    return r

def stabilizer(rows, k):
    R = set(rows)
    return [v for v in range(1 << k) if all((r ^ v) in R for r in R)]

def span_basis(vecs):
    basis = {}
    out = []
    for v in vecs:
        w = v
        while w:
            p = w.bit_length() - 1
            if p in basis: w ^= basis[p]
            else: basis[p] = w; out.append(v); break
    return out

def factor_U(scope, rows):
    """global-bitmask basis of U_i (forms on scope annihilating Stab_i)."""
    k = len(scope)
    St = stabilizer(rows, k)
    forms = []
    for a in range(1 << k):
        if all(bin(a & s).count('1') % 2 == 0 for s in St):
            g = 0
            for j in range(k):
                if a >> j & 1: g |= 1 << scope[j]
            forms.append(g)
    return span_basis(forms), St

def period_dim(fac_idx, factors):
    """dim P(A): solve v on X_A with v|S_i in Stab_i.  Linear system: v|S_i
    annihilated by U_i, i.e. v orthogonal to all U_i forms -> P(A) = annihilator
    of U_A inside F2^{X_A}; dim = |X_A| - dim U_A.  We compute it independently
    by brute-force enumeration of Stab-compatible assignments when small."""
    X = sorted(set(j for i in fac_idx for j in factors[i][0]))
    pos = {x: t for t, x in enumerate(X)}
    if len(X) > 18:
        return None
    cnt = 0
    for v in range(1 << len(X)):
        ok = True
        for i in fac_idx:
            sc, rows, St = factors[i][0], factors[i][1], factors[i][3]
            loc = 0
            for j, x in enumerate(sc):
                if v >> pos[x] & 1: loc |= 1 << j
            if loc not in St: ok = False; break
        if ok: cnt += 1
    d = cnt.bit_length() - 1
    assert cnt == 1 << d
    return d

def make_factor(scope, rows):
    U, St = factor_U(scope, rows)
    return (tuple(scope), list(rows), U, set(St))

def lin_coord(A, factors, m):
    B = [i for i in range(m) if i not in A]
    UA = [u for i in A for u in factors[i][2]]
    UB = [u for i in B for u in factors[i][2]]
    dA, dB, dE = rank(UA), rank(UB), rank(UA + UB)
    XA = set(j for i in A for j in factors[i][0]); XB = set(j for i in B for j in factors[i][0])
    return dA + dB - dE, len(XA & XB), (dA, dB, dE, XA, XB)

def components(fac_idx, factors):
    parent = {}
    def f(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for i in fac_idx:
        for j in factors[i][0]: parent.setdefault(j, j)
    for i in fac_idx:
        s = factors[i][0]
        for j in s[1:]:
            a, b = f(s[0]), f(j)
            if a != b: parent[a] = b
    return len(set(f(x) for x in parent))

# ---------------- families ----------------
def nae_rows(k=3):
    return [r for r in range(1 << k) if r not in (0, (1 << k) - 1)]

def exact_weight_rows(k, w):
    return [r for r in range(1 << k) if bin(r).count('1') == w]

def random_table(rng, k):
    while True:
        rows = [r for r in range(1 << k) if rng.random() < 0.5]
        if rows: return rows

def random_period_table(rng, k):
    # random table invariant under a random subspace of translations
    dim = rng.randint(0, k - 1)
    gens = [rng.randrange(1, 1 << k) for _ in range(dim)]
    St = {0}
    for g in gens: St |= {s ^ g for s in St}
    reps = []
    seen = set()
    for r in range(1 << k):
        if r in seen: continue
        coset = {r ^ s for s in St}; seen |= coset
        if rng.random() < 0.5: reps.append(coset)
    if not reps: reps = [{s for s in St}]
    return sorted(set().union(*reps))

def check_identity(rng, trials, gen):
    mism = 0; cyc_mism = 0; checked = 0; saves = []
    for t in range(trials):
        n = rng.randint(4, 9); m = rng.randint(2, 7)
        factors = []
        for _ in range(m):
            k = rng.randint(2, min(4, n))
            sc = rng.sample(range(n), k)
            factors.append(make_factor(sc, gen(rng, k)))
        order = list(range(m)); rng.shuffle(order)
        for c in range(1, m):
            A = order[:c]; B = order[c:]
            lin, coord, _ = lin_coord(A, factors, m)
            pA = period_dim(A, factors); pB = period_dim(B, factors); pE = period_dim(list(range(m)), factors)
            if lin != coord - pA - pB + pE: mism += 1
            checked += 1
            saves.append(coord - lin)
    return dict(checked=checked, mismatches=mism, max_saving=max(saves), mean_saving=sum(saves)/len(saves))

def check_complement_symmetric(rng, trials):
    """NAE-3 / exact-half-4 / XOR-2 factors: lin = cycle rank of H."""
    mism = 0; checked = 0
    for t in range(trials):
        n = rng.randint(4, 12); m = rng.randint(2, 8)
        factors = []
        for _ in range(m):
            kind = rng.choice(['nae3', 'b4', 'e4', 'xor2'])
            k = {'nae3': 3, 'b4': 4, 'e4': 4, 'xor2': 2}[kind]
            if k > n: kind, k = 'xor2', 2
            sc = rng.sample(range(n), k)
            rows = {'nae3': nae_rows(3), 'b4': exact_weight_rows(4, 2), 'e4': [0, 15],
                    'xor2': rng.choice([[0, 3], [1, 2]])}[kind]
            f = make_factor(sc, rows)
            assert f[3] == {0, (1 << k) - 1}, (kind, f[3])
            factors.append(f)
        order = list(range(m)); rng.shuffle(order)
        for c in range(1, m):
            A = order[:c]; B = order[c:]
            lin, coord, _ = lin_coord(A, factors, m)
            cA, cB, cE = components(A, factors), components(B, factors), components(list(range(m)), factors)
            # H: nodes = comps of A and of B, edges = shared vertices; beta1 = |E|-|V|+c(H) with c(H)=c(E)
            beta1 = coord - cA - cB + cE
            if lin != beta1: mism += 1
            checked += 1
    return dict(checked=checked, mismatches=mism)

def exact_pathwidths(factors):
    m = len(factors)
    full = (1 << m) - 1
    lam = [0] * (1 << m); lamc = [0] * (1 << m)
    Uf = [factors[i][2] for i in range(m)]
    dE = rank([u for i in range(m) for u in Uf[i]])
    scopes = [set(f[0]) for f in factors]
    for S in range(1 << m):
        A = [i for i in range(m) if S >> i & 1]; B = [i for i in range(m) if not S >> i & 1]
        dA = rank([u for i in A for u in Uf[i]]); dB = rank([u for i in B for u in Uf[i]])
        lam[S] = dA + dB - dE
        XA = set().union(*[scopes[i] for i in A]) if A else set()
        XB = set().union(*[scopes[i] for i in B]) if B else set()
        lamc[S] = len(XA & XB)
    def dp(L):
        f = [0] * (1 << m)
        for S in range(1, 1 << m):
            best = min(f[S & ~(1 << i)] for i in range(m) if S >> i & 1)
            f[S] = max(L[S], best)
        return f[full]
    return dp(lam), dp(lamc), lam, lamc

def greedy_width(lam, m):
    S = 0; w = 0
    for _ in range(m):
        best = None
        for i in range(m):
            if not S >> i & 1:
                v = lam[S | 1 << i]
                if best is None or v < best[0]: best = (v, i)
        S |= 1 << best[1]; w = max(w, best[0])
    return w

def nae_family(rng, n, m):
    return [make_factor(rng.sample(range(n), 3), nae_rows(3)) for _ in range(m)]

def native_like(rng, nv):
    """random simple-ish 4-regular port graph on nv vertices (configuration model,
    retry until no loops); variables = ports (4 per vertex); factors = vertex
    tables (E: all-equal, B: weight exactly two) and edge XOR tables."""
    while True:
        ports = [(v, p) for v in range(nv) for p in range(4)]
        rng.shuffle(ports)
        pairs = [(ports[2*i], ports[2*i+1]) for i in range(2 * nv)]
        if all(a[0] != b[0] for a, b in pairs): break
    fac = []
    for v in range(nv):
        sc = [4 * v + p for p in range(4)]
        fac.append(make_factor(sc, [0, 15] if rng.random() < 0.5 else exact_weight_rows(4, 2)))
    for a, b in pairs:
        fac.append(make_factor([4 * a[0] + a[1], 4 * b[0] + b[1]], rng.choice([[0, 3], [1, 2]])))
    return fac

def main():
    out = {}
    rng = random.Random(20261129)
    out['identity_random_tables'] = check_identity(rng, 150, random_table)
    out['identity_random_period_tables'] = check_identity(rng, 150, random_period_table)
    out['complement_symmetric_cycle_rank'] = check_complement_symmetric(rng, 300)
    # exact pathwidths on random NAE-3 hypergraphs
    rows = []
    for n, m in [(6, 6), (8, 8), (10, 10), (12, 12), (12, 14), (14, 14), (16, 16)]:
        for s in range(5 if m <= 14 else 3):
            r = random.Random(1000 * n + 10 * m + s)
            fac = nae_family(r, n, m)
            pl, pc, lam, lamc = exact_pathwidths(fac)
            rows.append(dict(family='NAE3', n=n, m=m, seed=s, pw_linear=pl, pw_coord=pc,
                             greedy_linear=greedy_width(lam, m), components=components(list(range(m)), fac)))
            print(rows[-1], flush=True)
    for nv in [3, 4, 5]:
        for s in range(3):
            r = random.Random(77000 + 10 * nv + s)
            fac = native_like(r, nv)
            pl, pc, lam, lamc = exact_pathwidths(fac)
            rows.append(dict(family='native-like-EB4', vertices=nv, m=len(fac), seed=s, pw_linear=pl,
                             pw_coord=pc, greedy_linear=greedy_width(lam, len(fac)),
                             components=components(list(range(len(fac))), fac)))
            print(rows[-1], flush=True)
    out['exact_pathwidth'] = rows
    s = json.dumps(out, indent=1, sort_keys=True, default=list)
    open('0001_period_interface_results.json', 'w').write(s + '\n')
    print(json.dumps({k: v for k, v in out.items() if k != 'exact_pathwidth'}, indent=1))
    print('results sha256', hashlib.sha256((s + '\n').encode()).hexdigest())

if __name__ == '__main__':
    main()
