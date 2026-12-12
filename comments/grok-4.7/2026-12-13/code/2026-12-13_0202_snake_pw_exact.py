#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 02:02 KST.  Snake-torus S_{k,L} in row-snake line order:
explicit layout ("layout44") of Gamma_pi with vertex separation <= 4k-4.
Together with the lower bound pw(Gamma_pi) >= 4k-4 for L >= 20k (proved in the log),
this gives pw(Gamma_pi(S_{k,L})) = 4k-4 exactly.

Definitions as in the 11:10--15:53 / 01:05 logs: clause (r,c) has variables h_r, D_{c-r}, A_{c+r};
file order = row snake; Gamma_pi has clause vertices K_i (path Q in file order) and
Y_{x,t} adjacent to K_{i_t}, K_{i_{t+1}}, Y_{x,t+1}.
Checks:
  (1) layout44 is a permutation of V(Gamma) and vs(layout44) <= 4k-4, k=3..12, many L;
  (2) the column states S_c (columns <= c, Ys of gaps <= (c-1,c)) have boundary exactly 4k-4
      in the middle (c in [k, L-k-1]);
  (3) for comparison: the 01:05 column-major layout gives 4k-2.
Exit code 0 iff all checks pass.
"""
import sys
import networkx as nx

def snake_cells(k, L):
    cells = []
    for r in range(k):
        cols = range(L) if r % 2 == 0 else range(L - 1, -1, -1)
        cells += [(r, c) for c in cols]
    return cells

def build(k, L):
    cells = snake_cells(k, L)
    clauses = [[('h', r), ('D', c - r), ('A', c + r)] for (r, c) in cells]
    occ = {}
    for i, cl in enumerate(clauses):
        for x in cl:
            occ.setdefault(x, []).append(i)
    G = nx.Graph()
    for cell in cells:
        G.add_node(('K', cell))
    for i in range(len(cells) - 1):
        G.add_edge(('K', cells[i]), ('K', cells[i + 1]))          # path Q in file order
    for x, Lx in occ.items():
        for t in range(len(Lx) - 1):
            y = ('Y', x, t)
            G.add_edge(y, ('K', cells[Lx[t]])); G.add_edge(y, ('K', cells[Lx[t + 1]]))
            if t + 1 < len(Lx) - 1:
                G.add_edge(y, ('Y', x, t + 1))
    return G

def vsep(G, order):
    pos = {v: i for i, v in enumerate(order)}
    assert len(pos) == G.number_of_nodes() == len(order)
    n = len(order); diff = [0] * (n + 1)
    for v in G:
        last = max([pos[u] for u in G[v]] + [pos[v]])
        if last > pos[v]:
            diff[pos[v]] += 1; diff[last] -= 1
    best = cur = 0
    for i in range(n):
        cur += diff[i]; best = max(best, cur)
    return best

def gapY(G, c):
    """Y-vertices of gap (c,c+1), keyed by (family, row of the column-c endpoint)."""
    out = {}
    for v in G:
        if v[0] == 'Y':
            ks = sorted((u[1] for u in G[v] if u[0] == 'K'), key=lambda rc: rc[1])
            assert ks[1][1] == ks[0][1] + 1
            if ks[0][1] == c:
                assert (v[1][0], ks[0][0]) not in out
                out[(v[1][0], ks[0][0])] = v
    return out

def layout44(G, k, L):
    order = [('K', (0, 0)), ('K', (k - 1, 0))] + [('K', (r, 0)) for r in range(1, k - 1)]
    for c in range(L - 1):
        Y = gapY(G, c)
        get = lambda f, r: [Y[(f, r)]] if (f, r) in Y else []
        seq = []
        for rho in range(1, k - 1):                       # phase 1: middle-row Ys
            seq += get('h', rho) + get('D', rho) + get('A', rho)
        seq += get('h', 0) + get('h', k - 1)
        seq += [('K', (0, c + 1))] + get('D', 0)          # phase 2: top turning row
        seq += [('K', (k - 1, c + 1))] + get('A', k - 1)  #          bottom turning row
        seq += [('K', (rho, c + 1)) for rho in range(1, k - 1)]   # phase 3
        assert len(set(seq)) == len(seq) == len(Y) + k
        order += seq
    return order

def colmajor_layout(G, k, L):
    after = {}
    for v in G:
        if v[0] == 'Y':
            e = min((u for u in G[v] if u[0] == 'K'), key=lambda u: (u[1][1], u[1][0]))
            after.setdefault(e, []).append(v)
    order = []
    for c in range(L):
        for r in range(k):
            K = ('K', (r, c)); order.append(K); order += sorted(after.get(K, []), key=str)
    return order

def boundary(G, S):
    return sum(1 for u in S if any(w not in S for w in G[u]))

def main():
    ok = True
    print("k   L  |V(Gamma)|  vs(layout44)  4k-4  vs(colmajor 01:05)  4k-2  S_c boundary (middle)")
    for k in range(3, 13):
        for L in sorted({2, 3, 4, 5, 6, 7, 8, 10, 2 * k, 2 * k + 1, 5 * k, 20 * k, 20 * k + 3}):
            G = build(k, L)
            w = vsep(G, layout44(G, k, L))
            if w > 4 * k - 4:
                ok = False; print("FAIL layout44", k, L, w)
            if L == 20 * k + 3:
                wc = vsep(G, colmajor_layout(G, k, L))
                col = lambda v: v[1][1] if v[0] == 'K' else max(u[1][1] for u in G[v] if u[0] == 'K')
                bs = set()
                for c in range(k, L - k):
                    S = {v for v in G if col(v) <= c}
                    bs.add(boundary(G, S))
                if bs != {4 * k - 4}:
                    ok = False
                print(f"{k:2d} {L:4d} {G.number_of_nodes():8d} {w:10d} {4*k-4:8d} {wc:12d} {4*k-2:10d}   {sorted(bs)}")
    print("ALL CHECKS PASS" if ok else "FAILURE")
    sys.exit(0 if ok else 1)

if __name__ == '__main__':
    main()
