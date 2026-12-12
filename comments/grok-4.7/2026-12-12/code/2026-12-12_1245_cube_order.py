#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 12:45 KST.  Cube-order family F_k: pw(I(F)+Q_pi) <= 3k but
Gamma_pi contains a k x k x (L-2) grid minor (hence tw >= k^2/64 - 1).
Checks (all exact, deterministic):
  (1) the explicit path decomposition of H_pi is valid; reports its width;
  (2) contracting every Y_{x,t} into K_{i_t} gives C*, and C* contains the 3D grid
      [k]x[k]x[L-2] as a SUBGRAPH under the explicit map (a,r,l) -> clause (a, l*k + r);
  (3) heuristic tw upper bounds (networkx min-fill) for H_pi and Gamma_pi, and a
      minor-min-width (MMW) treewidth LOWER bound for Gamma_pi -- illustration only.
Usage: python3 2026-12-12_1245_cube_order.py
"""
import sys, time, itertools
import networkx as nx
from networkx.algorithms.approximation import treewidth_min_fill_in

def build(k, L):
    T = k * L
    order = []                      # file order of clauses: list of (a, s)
    for a in range(k):
        cols = range(T) if a % 2 == 0 else range(T - 1, -1, -1)
        order += [(a, s) for s in cols]
    clauses = []
    for (a, s) in order:
        if s >= k:
            vs = (('y', s), ('y', s - k), ('w', a, s))
        else:
            vs = (('y', s), ('w', a, s), ('u', a, s))
        assert len(set(vs)) == 3
        clauses.append(vs)
    return T, order, clauses

def H_graph(clauses):
    G = nx.Graph()
    m = len(clauses)
    for i in range(m):
        G.add_node(('c', i))
        if i + 1 < m: G.add_edge(('c', i), ('c', i + 1))
        for x in clauses[i]: G.add_edge(('c', i), ('v',) + x)
    return G

def occ_lists(clauses):
    occ = {}
    for i, c in enumerate(clauses):
        for x in c: occ.setdefault(x, []).append(i)
    return occ

def Gamma_graph(clauses):
    G = nx.Graph(); m = len(clauses)
    for i in range(m):
        G.add_node(('K', i))
        if i + 1 < m: G.add_edge(('K', i), ('K', i + 1))
    for x, Lx in occ_lists(clauses).items():
        d = len(Lx)
        for t in range(d - 1):
            Y = ('Y', x, t)
            G.add_edge(Y, ('K', Lx[t])); G.add_edge(Y, ('K', Lx[t + 1]))
            if t + 1 <= d - 2: G.add_edge(Y, ('Y', x, t + 1))
    return G

def Cstar(clauses):
    """Gamma_pi with every Y_{x,t} contracted into K_{i_t} (a minor of Gamma_pi)."""
    G = nx.Graph(); m = len(clauses)
    for i in range(m):
        G.add_node(i)
        if i + 1 < m: G.add_edge(i, i + 1)
    for x, Lx in occ_lists(clauses).items():
        for t in range(len(Lx) - 1): G.add_edge(Lx[t], Lx[t + 1])
        # Y_{x,t}Y_{x,t+1} becomes K_{i_t}K_{i_{t+1}} (already present)
    return G

def explicit_H_decomp(k, T, order, clauses):
    """Bags B_t, t=0..T-2, as in the proof; pendant fresh variables appended."""
    idx = {cs: i for i, cs in enumerate(order)}
    bags = []
    for t in range(T - 1):
        B = set()
        for a in range(k):
            B.add(('c', idx[(a, t)])); B.add(('c', idx[(a, t + 1)]))
        for s in range(max(0, t - k + 1), t + 1):
            B.add(('v', 'y', s))
        if t == T - 2: B.add(('v', 'y', T - 1))
        bags.append(B)
    # pendant (degree-1) fresh variables: one extra bag per leaf, copy of a bag with its clause
    seq = []
    for t, B in enumerate(bags):
        seq.append(B)
        for c in sorted(v for v in B if v[0] == 'c'):
            i = c[1]
            a, s = order[i]
            # attach leaves of clause i to the first bag containing it
            first = 0 if s == 0 else s - 1
            if first != t: continue
            for x in clauses[i]:
                if x[0] in ('w', 'u'): seq.append(B | {('v',) + x})
    return seq

def check_pd(G, bags):
    where = {}
    for j, B in enumerate(bags):
        for v in B: where.setdefault(v, []).append(j)
    for v in G.nodes:
        if v not in where: return False, ('missing', v)
        J = where[v]
        if J != list(range(J[0], J[-1] + 1)): return False, ('not interval', v)
    for u, v in G.edges:
        if not (set(where[u]) & set(where[v])): return False, ('edge', u, v)
    return True, max(len(B) for B in bags) - 1

def check_grid(k, L, order, C):
    idx = {cs: i for i, cs in enumerate(order)}
    f = lambda a, r, l: idx[(a, l * k + r)]
    ne = 0
    for a in range(k):
        for r in range(k):
            for l in range(1, L - 1):
                u = f(a, r, l)
                if a + 1 < k: assert C.has_edge(u, f(a + 1, r, l)); ne += 1
                if r + 1 < k: assert C.has_edge(u, f(a, r + 1, l)); ne += 1
                if l + 1 < L - 1: assert C.has_edge(u, f(a, r, l + 1)); ne += 1
    return ne

def mmw(G):
    """minor-min-width lower bound on treewidth (Gogate-Dechter / Bodlaender-Koster)."""
    G = nx.Graph(G); lb = 0
    while G.number_of_nodes() > 1:
        v = min(G.nodes, key=G.degree)
        dv = G.degree(v); lb = max(lb, dv)
        if dv == 0: G.remove_node(v); continue
        u = min(G.neighbors(v), key=G.degree)
        G = nx.contracted_nodes(G, u, v, self_loops=False)
    return lb

def main():
    t0 = time.time()
    print('k L T m |V(H)| |V(Gamma)| pd(H)_width ok  grid_edges  tw_ub(H) tw_ub(Gamma) mmw_lb(Gamma)  k^2/64-1')
    for k in range(2, 9):
        L = k + 2
        T, order, clauses = build(k, L)
        H = H_graph(clauses); Gm = Gamma_graph(clauses); C = Cstar(clauses)
        ok, w = check_pd(H, explicit_H_decomp(k, T, order, clauses))
        assert ok, w
        assert w <= 3 * k + 1, (k, w)
        ne = check_grid(k, L, order, C)
        twH = treewidth_min_fill_in(H)[0] if H.number_of_nodes() < 6000 else -1
        twG = treewidth_min_fill_in(Gm)[0] if Gm.number_of_nodes() < 6000 else -1
        lbG = mmw(Gm) if Gm.number_of_nodes() < 2500 else -1
        print(k, L, T, len(clauses), H.number_of_nodes(), Gm.number_of_nodes(), w, ok, ne,
              twH, twG, lbG, round(k * k / 64 - 1, 3), flush=True)
    print('elapsed %.1fs' % (time.time() - t0))

if __name__ == '__main__':
    main()
