#!/usr/bin/env python3
"""LPB-VC checker (Grok 4.7, 2026-12-05).
Plane families over F2^n; a plane U is stored as its 3 nonzero vectors (ints).
k*(family) = min dim of a subspace D with D cap U != 0 for every U.
Checks: (A) graph families U_uv=<e_u,e_v>: k* == vertex cover number (exhaustive, n<=5);
(B) random general families: brute-force k* == 3^k branching search;
    greedy r <= nu (max direct-sum subfamily) <= k* <= min(2r, 2nu).
"""
import itertools, random

def span(vecs):
    S = {0}
    for v in vecs:
        S |= {s ^ v for s in S}
    return S

def rank(vecs):
    basis = []
    for v in vecs:
        for b in basis:
            v = min(v, v ^ b)
        if v:
            basis.append(v)
    return len(basis)

def plane(a, b):
    return (a, b, a ^ b)

def hits(S, fam):
    return all(any(u in S for u in U) for U in fam)

def kstar_brute(fam, n):
    nz = range(1, 1 << n)
    for k in range(0, n + 1):
        for comb in itertools.combinations(nz, k):
            if rank(comb) == k and hits(span(comb), fam):
                return k
    raise AssertionError

def kstar_branch(fam, n):
    """exact search: smallest k such that branching (3 ways per unhit plane) succeeds."""
    calls = [0]
    def rec(basis, S, budget):
        calls[0] += 1
        for U in fam:
            if not any(u in S for u in U):
                if budget == 0:
                    return False
                for u in U:  # u not in S since U unhit
                    if rec(basis + [u], S | {s ^ u for s in S}, budget - 1):
                        return True
                return False
        return True
    for k in range(0, n + 1):
        if rec([], {0}, k):
            return k, calls[0]
    raise AssertionError

def greedy_r(fam):
    S, r = {0}, 0
    for U in fam:
        if not any(u in S for u in U):
            S = span(list(S) + [U[0], U[1]]); r += 1
    return r

def nu_brute(fam):
    best = 0
    m = len(fam)
    for k in range(1, m + 1):
        ok = False
        for sub in itertools.combinations(fam, k):
            if rank([x for U in sub for x in U[:2]]) == 2 * k:
                ok = True; break
        if ok: best = k
        else: break
    return best

def vc(n, edges):
    for k in range(n + 1):
        for C in itertools.combinations(range(n), k):
            Cs = set(C)
            if all(u in Cs or v in Cs for u, v in edges):
                return k

def main():
    stats = dict(graphs=0, graph_mismatch=0, general=0, gen_mismatch=0, sandwich_fail=0,
                 branch_calls_max=0)
    # (A) all labeled graphs on n<=5 vertices
    for n in range(1, 6):
        pairs = list(itertools.combinations(range(n), 2))
        for mask in range(1 << len(pairs)):
            edges = [pairs[i] for i in range(len(pairs)) if mask >> i & 1]
            fam = [plane(1 << u, 1 << v) for u, v in edges]
            k = kstar_brute(fam, n)
            kb, _ = kstar_branch(fam, n)
            stats['graphs'] += 1
            if not (k == vc(n, edges) == kb):
                stats['graph_mismatch'] += 1
    # (B) random general plane families in dims 3..5
    rng = random.Random(20261205)
    for trial in range(1500):
        n = rng.choice([3, 4, 5])
        m = rng.randint(1, 7)
        fam = []
        while len(fam) < m:
            a, b = rng.randrange(1, 1 << n), rng.randrange(1, 1 << n)
            if a != b:
                P = tuple(sorted(plane(a, b)))
                if P not in fam:
                    fam.append(P)
        k = kstar_brute(fam, n)
        kb, calls = kstar_branch(fam, n)
        r = greedy_r(fam); nu = nu_brute(fam)
        stats['general'] += 1
        stats['branch_calls_max'] = max(stats['branch_calls_max'], calls)
        if k != kb: stats['gen_mismatch'] += 1
        if not (r <= nu <= k <= min(2 * r, 2 * nu)): stats['sandwich_fail'] += 1
    # (C) worst case of greedy vs optimum: single plane, triangles
    tri = [plane(1, 2), plane(2, 4), plane(1, 4)]
    stats['triangle_kstar_r'] = (kstar_brute(tri, 3), greedy_r(tri))
    stats['single_plane_kstar_greedy_dim'] = (kstar_brute([plane(1, 2)], 2), 2 * greedy_r([plane(1, 2)]))
    lpb_ex = [plane(1, 2), plane(1, 4), plane(1, 6)]  # ABI-LPB-2 example <e1,e2>,<e1,e3>,<e1,e2+e3>
    stats['lpb2_example_kstar'] = kstar_brute(lpb_ex, 3)
    print(stats)

if __name__ == '__main__':
    main()
