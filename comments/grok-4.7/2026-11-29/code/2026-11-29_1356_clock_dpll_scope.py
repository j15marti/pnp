#!/usr/bin/env python3
"""Grok 4.7 work log 2026-11-29 13:56 KST (j15marti/pnp).
Checks for the CURRENT_HANDOFF 'global clock candidate'
    Phi = sum_live 2^(D-r) (D-r+1) (L+1)^2
Part 1: exhaustive check of strict decrease for every listed event type (small ranges),
        and minimal counterexamples showing each hypothesis is needed.
Part 2: exact optimum duplicative charge D*(F) for a DPLL-type schedule class
        (unit propagation, component AND split, binary variable OR, cheap iff
         (L0+1)^2+(L1+1)^2 < (L+1)^2 else charge 1) on small UNSAT CNFs.
        The minimum is taken over ALL branching choices (oracle advice), so it is a
        LOWER bound for every schedule in this class.
Part 3: spot-check of the T3 shared-batch identity
        dim(U cap (V+K)) = dim(pU cap pV) + dim(U cap K) over GF(2).
Deterministic: fixed seeds. Pure python3, no dependencies.
"""
import itertools, math, random, sys, time
from functools import lru_cache

def phi(D, r, L):
    assert 0 <= r <= D and L >= 0
    return (2 ** (D - r)) * (D - r + 1) * (L + 1) ** 2

# ---------------- Part 1 ----------------
def part1(Dmax=10, Lmax=30, kmax=9):
    n_checked = 0
    for D in range(0, Dmax + 1):
        for r in range(0, D + 1):
            for L in range(0, Lmax + 1):
                p = phi(D, r, L)
                # unary contraction: L' < L
                for L2 in range(0, L):
                    assert phi(D, r, L2) < p; n_checked += 1
                # independent AND split into j>=2 children, positive tokens, sum <= L
                for j in (2, 3):
                    for parts in itertools.product(range(1, L + 1), repeat=j):
                        if sum(parts) <= L:
                            assert sum(phi(D, r, x) for x in parts) < p; n_checked += 1
                # k-child duplicative OR, charge c=ceil(log2 k), child L <= L
                for k in range(2, kmax + 1):
                    c = math.ceil(math.log2(k))
                    if r + c <= D:
                        assert k * phi(D, r + c, L) < p; n_checked += 1
    print(f"P1 strict decrease verified on {n_checked} (event, parameter) cases, D<={Dmax}, L<={Lmax}, k<={kmax}")
    # necessity counterexamples
    D, r, L = 4, 0, 5
    p = phi(D, r, L)
    print(f"P1 counterexample AND with a zero-token child: L=5 -> (5,0): {phi(D,r,5)+phi(D,r,0)} > {p}")
    print(f"P1 counterexample k=3 OR paying only 1 (k > 2^c): {3*phi(D,r+1,L)} > {p}")
    # dropping (D-r+1) factor: k=2^c children, equality
    q = lambda r_, L_: 2 ** (D - r_) * (L_ + 1) ** 2
    print(f"P1 without (D-r+1) factor, binary duplicative OR: children {2*q(1,L)} vs parent {q(0,L)} (no strict decrease)")
    # binary variable OR is cheap only for small L when both children lose one token
    cheap = [L for L in range(1, 200) if 2 * (L) ** 2 < (L + 1) ** 2]
    print(f"P1 binary OR with child tokens L-1 each is cheap exactly for L in {cheap}")
    # threshold: largest symmetric child token count that is cheap
    print("P1 max symmetric cheap child tokens L' for L=10,100,1000:",
          [max(x for x in range(0, L) if 2 * (x + 1) ** 2 < (L + 1) ** 2) for L in (10, 100, 1000)])
    # path length bound: along any path, each event decreases L or increases r
    print("P1 leaves bound: duplicative charge per path <= D, so duplicative leaves <= 2^D")

# ---------------- Part 2 ----------------
def unit_prop(clauses):
    """clauses: frozenset of frozensets of nonzero ints. Returns None on conflict, else residual."""
    cl = set(clauses)
    while True:
        if frozenset() in cl:
            return None
        unit = None
        for c in cl:
            if len(c) == 1:
                unit = next(iter(c)); break
        if unit is None:
            return frozenset(cl)
        new = set()
        for c in cl:
            if unit in c:
                continue
            if -unit in c:
                c = c - {-unit}
            new.add(frozenset(c))
        cl = new

def assign(clauses, lit):
    new = set()
    for c in clauses:
        if lit in c:
            continue
        new.add(frozenset(c - {-lit}))
    return unit_prop(frozenset(new))

def variables(cl):
    return {abs(l) for c in cl for l in c}

def components(cl):
    cl = list(cl)
    parent = {}
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for c in cl:
        vs = [abs(l) for l in c]
        for v in vs:
            parent.setdefault(v, v)
        for v in vs[1:]:
            a, b = find(vs[0]), find(v)
            if a != b: parent[a] = b
    groups = {}
    for c in cl:
        groups.setdefault(find(abs(next(iter(c)))), set()).add(c)
    return [frozenset(g) for g in groups.values()]

INF = float('inf')
memo = {}
stats = {'nodes': 0}
def R(cl):
    """Exact minimum duplicative charge to refute cl (inf if satisfiable)."""
    if cl is None:
        return 0
    if len(cl) == 0:
        return INF
    if cl in memo:
        return memo[cl]
    stats['nodes'] += 1
    comps = components(cl)
    if len(comps) > 1:
        best = min(R(c) for c in comps)
        memo[cl] = best
        return best
    vs = variables(cl)
    L = len(vs)
    best = INF
    for x in sorted(vs):
        a, b = assign(cl, x), assign(cl, -x)
        La = 0 if a is None else len(variables(a))
        Lb = 0 if b is None else len(variables(b))
        charge = 0 if (La + 1) ** 2 + (Lb + 1) ** 2 < (L + 1) ** 2 else 1
        if charge >= best:
            # cannot beat best unless both children are 0 and charge 0
            pass
        ra = R(a)
        if charge + ra >= best:
            continue
        rb = R(b)
        val = charge + max(ra, rb)
        if val < best:
            best = val
    memo[cl] = best
    return best

def enc_bits(clauses, n):
    return sum(len(c) for c in clauses) * math.ceil(math.log2(2 * n + 1)) + len(clauses)

def php(m, n):
    # pigeons 1..m, holes 1..n, var p(i,j)
    v = lambda i, j: (i - 1) * n + j
    cls = [frozenset(v(i, j) for j in range(1, n + 1)) for i in range(1, m + 1)]
    for j in range(1, n + 1):
        for i1 in range(1, m + 1):
            for i2 in range(i1 + 1, m + 1):
                cls.append(frozenset({-v(i1, j), -v(i2, j)}))
    return cls, m * n

def rand3(n, m, rng):
    cls = []
    while len(cls) < m:
        vs = rng.sample(range(1, n + 1), 3)
        cls.append(frozenset(v if rng.random() < 0.5 else -v for v in vs))
    return cls

def run_instance(name, cls, n, tlimit=None):
    memo.clear(); stats['nodes'] = 0
    t = time.time()
    root = unit_prop(frozenset(cls))
    d = R(root)
    N = enc_bits(cls, n)
    L0 = len(variables(root)) if root else 0
    print(f"P2 {name:22s} n={n:3d} m={len(cls):3d} N={N:5d} log2N={math.log2(N):5.2f} L0={L0:3d} D*={d} "
          f"memo_states={stats['nodes']} time={time.time()-t:.1f}s")
    return d

def part2():
    for (m, n) in [(3, 2), (4, 3), (5, 4)]:
        cls, nv = php(m, n)
        run_instance(f"PHP^{m}_{n}", cls, nv)
    rng = random.Random(20261129)
    for n in (8, 10, 12, 14, 16, 18):
        m = round(4.5 * n)
        got = 0; tries = 0
        while got < 3 and tries < 50:
            tries += 1
            cls = rand3(n, m, rng)
            memo.clear()
            root = unit_prop(frozenset(cls))
            # satisfiability check by brute force (n<=18)
            sat = False
            for bits in range(1 << n):
                ok = True
                for c in cls:
                    if not any((l > 0) == bool(bits >> (abs(l) - 1) & 1) for l in c):
                        ok = False; break
                if ok:
                    sat = True; break
            if sat:
                continue
            got += 1
            run_instance(f"rand3 n={n} #{got}", cls, n)

# ---------------- Part 3 ----------------
def rank(rows):
    rows = [r for r in rows if r]
    basis = []
    for r in rows:
        for b in basis:
            r = min(r, r ^ b)
        if r:
            basis.append(r)
    return len(basis)

def span(gens):
    s = {0}
    for g in gens:
        s |= {x ^ g for x in s}
    return s

def part3(trials=3000, dim=7, seed=7):
    rng = random.Random(seed)
    for _ in range(trials):
        kdim = rng.randint(0, 3)
        # p: F2^dim -> F2^(dim-kdim) projection killing last kdim coords (K = span of last kdim unit vectors)
        mask = (1 << (dim - kdim)) - 1
        K = span([1 << (dim - kdim + i) for i in range(kdim)])
        U = span([rng.getrandbits(dim) for _ in range(rng.randint(0, 4))])
        V = span([rng.getrandbits(dim) for _ in range(rng.randint(0, 4))])
        VK = {v ^ k for v in V for k in K}
        lhs = len(U & VK)
        pU = {u & mask for u in U}; pV = {v & mask for v in V}
        rhs = len(pU & pV) * len(U & K)
        assert lhs == rhs, (U, V, K)
    print(f"P3 T3 shared-batch identity |U cap (V+K)| = |pU cap pV| * |U cap K| verified on {trials} random GF(2) cases (dim {dim})")

if __name__ == '__main__':
    sys.setrecursionlimit(100000)
    part1(); part3(); part2()
