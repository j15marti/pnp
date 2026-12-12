#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 03:18 KST.  Exact treewidth of interior column windows of Gamma_pi(S_{k,L})
(snake torus, row-snake order) by the Samer-Veith elimination-ordering SAT encoding.

  tw(G) <= w  iff  some elimination ordering has every vertex with <= w later neighbours in the fill graph.
  SAT  -> the ordering is decoded and its elimination width is recomputed independently (certificate).
  UNSAT-> no such ordering exists, i.e. tw(G) >= w+1.  Cross-checked with a second solver and with a
          clique-last symmetry break (KNOWN: some optimal ordering eliminates any fixed clique last).

Graph builder: same generic Gamma_pi definition as code/2026-12-13_0202_snake_pw_exact.py (copied inline).
Usage: python3 2026-12-13_0318_tw_snake_sat.py k m w [solver] [sb]
"""
import sys, time, itertools, functools
import networkx as nx
from pysat.solvers import Solver
from pysat.card import CardEnc, EncType
from pysat.formula import IDPool

def snake_formula(k, L):
    cells = []
    for r in range(k):
        cols = range(L) if r % 2 == 0 else range(L - 1, -1, -1)
        for c in cols: cells.append((r, c))
    return cells, [[('h', r), ('D', c - r), ('A', c + r)] for (r, c) in cells]

def build(k, L):
    cells, clauses = snake_formula(k, L); occ = {}
    for i, cl in enumerate(clauses):
        for x in cl: occ.setdefault(x, []).append(i)
    G = nx.Graph()
    for i in range(len(cells)): G.add_node(('K', cells[i]))
    for i in range(len(cells) - 1): G.add_edge(('K', cells[i]), ('K', cells[i + 1]))
    for x, Lx in occ.items():
        for t in range(len(Lx) - 1):
            y = ('Y', x, t)
            G.add_edge(y, ('K', cells[Lx[t]])); G.add_edge(y, ('K', cells[Lx[t + 1]]))
            if t + 1 < len(Lx) - 1: G.add_edge(y, ('Y', x, t + 1))
    return G

def window(k, L, c0, m):
    """Subgraph of Gamma_pi(S_{k,L}) induced by the clauses of columns c0..c0+m-1 and the Y's between them."""
    G = build(k, L); cols = set(range(c0, c0 + m))
    keep = [v for v in G if (v[0] == 'K' and v[1][1] in cols) or
            (v[0] == 'Y' and all(u[1][1] in cols for u in G[v] if u[0] == 'K'))]
    return G.subgraph(keep).copy()

def elim_width(G, order):
    H = nx.Graph(G); w = 0
    for v in order:
        nb = list(H[v]); w = max(w, len(nb))
        for x, y in itertools.combinations(nb, 2): H.add_edge(x, y)
        H.remove_node(v)
    return w

def tw_leq(G, w, solver="cadical153", sb=False):
    V = list(G); n = len(V); idx = {v: i for i, v in enumerate(V)}; pool = IDPool()
    def o(i, j): return pool.id(('o', i, j)) if i < j else -pool.id(('o', j, i))
    def a(i, j): return pool.id(('a', i, j))
    cls = []
    for i in range(n):                       # acyclic tournament = total order
        for j in range(i + 1, n):
            for l in range(j + 1, n):
                cls.append([-o(i, j), -o(j, l), o(i, l)]); cls.append([o(i, j), o(j, l), -o(i, l)])
    if sb:                                   # clique-last symmetry break
        C = set(idx[v] for v in max(nx.find_cliques(G), key=len))
        for x in range(n):
            if x not in C:
                for c in C: cls.append([o(x, c)])
    for u, v in G.edges():                   # edges point to the later endpoint
        i, j = idx[u], idx[v]; cls.append([-o(i, j), a(i, j)]); cls.append([o(i, j), a(j, i)])
    for i in range(n):                       # fill-in
        for j in range(n):
            if j == i: continue
            cls.append([-a(i, j), o(i, j)])
            for l in range(j + 1, n):
                if l == i: continue
                cls.append([-a(i, j), -a(i, l), -o(j, l), a(j, l)]); cls.append([-a(i, j), -a(i, l), o(j, l), a(l, j)])
    for i in range(n):                       # out-degree <= w
        cls.extend(CardEnc.atmost(lits=[a(i, j) for j in range(n) if j != i], bound=w,
                                  vpool=pool, encoding=EncType.seqcounter).clauses)
    s = Solver(name=solver, bootstrap_with=cls); r = s.solve(); order = None
    if r:
        model = set(l for l in s.get_model() if l > 0)
        def lt(x, y):
            lit = o(x, y); return (lit in model) if lit > 0 else (-lit not in model)
        order = [V[i] for i in sorted(range(n), key=functools.cmp_to_key(lambda x, y: -1 if lt(x, y) else 1))]
    s.delete(); return r, order, len(cls)

if __name__ == "__main__":
    k, m, w = int(sys.argv[1]), int(sys.argv[2]), int(sys.argv[3])
    sv = sys.argv[4] if len(sys.argv) > 4 else "cadical153"; sb = len(sys.argv) > 5 and sys.argv[5] == "sb"
    L = 20 * k + m + 10; c0 = (L - m) // 2
    G = window(k, L, c0, m); t = time.time()
    r, order, nc = tw_leq(G, w, sv, sb)
    msg = (f"k={k} m={m} |V|={G.number_of_nodes()} |E|={G.number_of_edges()} tw<={w}? {r} "
           f"clauses={nc} solver={sv} sb={sb} time={time.time()-t:.1f}s")
    if r: msg += f" certificate_elim_width={elim_width(G, order)}"
    print(msg, flush=True)
