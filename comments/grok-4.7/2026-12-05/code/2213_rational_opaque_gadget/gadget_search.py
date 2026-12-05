#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 ~2154 KST.  Search for native planar cubic exact-one
2-port gadgets (ABI-PBT edge-insertion type) that are simultaneously
  (E) exact port relation = {(0,0),(1,1)}  (equality, both values realised),
  (P) parity-blind: GF(2) affine hull projects onto all 4 port pairs,
  (Q) rational-opaque: Q-affine hull of the opened system projects onto all of Q^2.
Graphs: duals of 3-connected Eulerian plane triangulations from plantri -b -d
(= all 3-connected planar cubic bipartite graphs).  Both colour classes are tried
as the variable side.  Exact arithmetic: fractions for Q-rank, bit-ops for GF(2)."""
import sys, subprocess, itertools
from fractions import Fraction

PLANTRI = '../plantri55/plantri'

def graphs(n):
    V = n + 2
    out = subprocess.run([PLANTRI, '-b', '-d', '-a', str(V)], capture_output=True, text=True).stdout
    for line in out.split('\n'):
        line = line.strip()
        if not line: continue
        nv, adj = line.split(' ', 1)
        nv = int(nv); rows = adj.split(',')
        g = {i: [ord(c) - ord('a') for c in rows[i]] for i in range(nv)}
        yield g

def bipartition(g):
    col = {0: 0}; st = [0]
    while st:
        u = st.pop()
        for w in g[u]:
            if w not in col: col[w] = 1 - col[u]; st.append(w)
            else: assert col[w] != col[u]
    return [v for v in g if col[v] == 0], [v for v in g if col[v] == 1]

def qrank(rows):
    M = [[Fraction(x) for x in r] for r in rows]
    rk = 0; ncol = len(M[0]) if M else 0
    for c in range(ncol):
        p = next((i for i in range(rk, len(M)) if M[i][c] != 0), None)
        if p is None: continue
        M[rk], M[p] = M[p], M[rk]
        for i in range(len(M)):
            if i != rk and M[i][c] != 0:
                f = M[i][c] / M[rk][c]
                M[i] = [a - f * b for a, b in zip(M[i], M[rk])]
        rk += 1
    return rk

def gf2rank(rows):
    vecs = [sum((int(x) & 1) << j for j, x in enumerate(r)) for r in rows]
    basis = []
    for v in vecs:
        for b in basis: v = min(v, v ^ b)
        if v: basis.append(v)
    return len(basis)

def opened_system(M, a, b):
    """M: clause x var 0/1 lists. returns A (n x (nv+1)) with last column = y."""
    A = [list(r) + [0] for r in M]
    A[b][a] = 0; A[b][-1] = 1
    return A

def unit(k, i):
    r = [0] * k; r[i] = 1; return r

def analyse(M, a, b):
    nC = len(M); nv = len(M[0])
    A = opened_system(M, a, b); k = nv + 1
    res = {}
    rq = qrank(A)
    res['Q_proj_dim'] = qrank(A + [unit(k, a), unit(k, nv)]) - rq
    r2 = gf2rank(A)
    res['F2_proj_dim'] = gf2rank(A + [unit(k, a), unit(k, nv)]) - r2
    # exact Boolean port relation
    rel = set()
    for xs in range(1 << nv):
        x = [(xs >> j) & 1 for j in range(nv)]
        ok = True; y = None
        for c in range(nC):
            s = sum(A[c][j] * x[j] for j in range(nv))
            if c == b:
                y = 1 - s
                if y not in (0, 1): ok = False; break
            elif s != 1: ok = False; break
        if ok: rel.add((x[a], y))
    res['exact_rel'] = sorted(rel)
    # rational / GF2 pins in the opened system (coordinate constant on affine hull)
    res['Q_pins'] = [i for i in range(k) if qrank(A + [unit(k, i)]) == rq]
    res['F2_pins'] = [i for i in range(k) if gf2rank(A + [unit(k, i)]) == r2]
    res['Q_rank'] = rq; res['F2_rank'] = r2
    return res

def main():
    ns = [int(s) for s in sys.argv[1:]] or [6, 9, 12]
    for n in ns:
        tot = hits = 0
        for gi, g in enumerate(graphs(n)):
            P0, P1 = bipartition(g)
            for side, (V, C) in enumerate([(P0, P1), (P1, P0)]):
                vi = {v: i for i, v in enumerate(V)}; ci = {c: i for i, c in enumerate(C)}
                M = [[0] * len(V) for _ in C]
                for c in C:
                    for v in g[c]: M[ci[c]][vi[v]] = 1
                for c in C:
                    for v in g[c]:
                        tot += 1
                        a, b = vi[v], ci[c]
                        A = opened_system(M, a, b); k = len(V) + 1
                        rq = qrank(A)
                        if qrank(A + [unit(k, a), unit(k, len(V))]) - rq < 2: continue
                        r = analyse(M, a, b)
                        good = (r['exact_rel'] == [(0, 0), (1, 1)] and r['F2_proj_dim'] == 2)
                        if good:
                            hits += 1
                            print(f'HIT n={n} graph#{gi} side={side} edge(var {a}, clause {b}) ', r, flush=True)
                            print('   clauses:', [tuple(j for j in range(len(V)) if M[i][j]) for i in range(len(C))], flush=True)
        print(f'n={n}: edges examined {tot}, rational-opaque+parity-blind+equality hits {hits}', flush=True)

if __name__ == '__main__':
    main()
