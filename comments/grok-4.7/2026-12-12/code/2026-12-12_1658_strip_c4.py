#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 16:58 KST.  Strip family S_{k,L} (boustrophedon file order).

Checks, from the definitions of Gamma_pi and C*_pi (as in the 11:10--15:53 logs):
 (1) S_{k,L} is a proper 3-CNF;
 (2) the column-major layout of C*_pi has vertex separation <= k+1 (exact value printed);
     the vertex separation of C*_pi along the file order is printed for comparison;
 (3) the explicit family of 4k-4 paths of Lemma 3 is a family of vertex-disjoint paths in
     Gamma_pi from K(Z1) to K(Z2), for several pairs of disjoint width-(2k+2) column blocks;
 (4) an exact max-flow (min vertex cut) between K(Z1) and K(Z2) (networkx), for comparison;
 (5) the 2(W-1) Y-vertices joining consecutive rows inside a block are distinct and adjacent;
 (6) a layout of Gamma_pi built from the column-major order (each Y right after the later of its
     two clause vertices) -- an upper bound on pw(Gamma_pi), compared with 4k-5 and 4(k+1)+3.
Exit code 0 iff every assertion holds.  Pure Python 3 + networkx.
"""
import sys
import networkx as nx

def strip_formula(k, L):
    """Clauses in file order. Cell (r,c) is on line r*L + (c if r even else L-1-c)."""
    line = {}
    for r in range(k):
        for c in range(L):
            line[(r, c)] = r * L + (c if r % 2 == 0 else L - 1 - c)
    cell = {v: u for u, v in line.items()}
    clauses = []
    for i in range(k * L):
        r, c = cell[i]
        clauses.append((('h', r), ('d', c - r), ('e', c + r)))
    return clauses, line, cell

def build(clauses):
    m = len(clauses)
    occ = {}
    for i, cl in enumerate(clauses):
        assert len(set(cl)) == 3, "not proper"
        for x in cl:
            occ.setdefault(x, []).append(i)
    G = nx.Graph()   # Gamma_pi
    C = nx.Graph()   # C*_pi
    for i in range(m):
        G.add_node(('K', i)); C.add_node(i)
    for i in range(m - 1):
        G.add_edge(('K', i), ('K', i + 1)); C.add_edge(i, i + 1)
    for x, L_x in occ.items():
        for t in range(len(L_x) - 1):
            y = ('Y', x, t)
            G.add_edge(y, ('K', L_x[t])); G.add_edge(y, ('K', L_x[t + 1]))
            if t > 0:
                G.add_edge(y, ('Y', x, t - 1))
            C.add_edge(L_x[t], L_x[t + 1])
    return G, C, occ

def vs_of_layout(G, order):
    pos = {v: p for p, v in enumerate(order)}
    assert len(pos) == G.number_of_nodes()
    n = len(order)
    diff = [0] * (n + 2)
    for v in order:
        last = max((pos[u] for u in G[v]), default=-1)
        if last > pos[v]:            # active for prefixes of length pos[v]+1 .. last
            diff[pos[v] + 1] += 1
            diff[last + 1] -= 1
    best = cur = 0
    for p in range(n + 1):
        cur += diff[p]
        best = max(best, cur)
    return best

def Yid(occ, line, x, cellA, cellB):
    """The Y vertex of variable x between its consecutive occurrences at cells A and B."""
    a, b = sorted((line[cellA], line[cellB]))
    Lx = occ[x]
    t = Lx.index(a)
    assert Lx[t + 1] == b, ("not consecutive", x, cellA, cellB)
    return ('Y', x, t)

def explicit_paths(k, L, line, occ, x0, y0, W):
    K = lambda r, c: ('K', line[(r, c)])
    x, P = x0 + W - 1, 2 * (k - 1)
    paths = []
    for r in range(1, k - 1):                       # (a) rows 1..k-2 along Q
        paths.append([K(r, c) for c in range(x, y0 + 1)])
    for r in range(k):                              # (b) h-chains
        p = [K(r, x0)]
        for c in range(x0, y0 + W - 1):
            p.append(Yid(occ, line, ('h', r), (r, c), (r, c + 1)))
        p.append(K(r, y0 + W - 1))
        paths.append(p)
    for rho in range(P):                            # (c) zigzags, one per residue mod 2(k-1)
        # bounce points: (0,c) with c = rho mod P, (k-1,c) with c = rho+k-1 mod P
        start = None
        for c in range(x0 + 1, x0 + P + 1):
            if (c - rho) % P == 0: start = (0, c); break
            if (c - rho - (k - 1)) % P == 0: start = (k - 1, c); break
        assert start is not None and start[1] <= x0 + W - 1
        r, c = start
        p = [K(r, c)]
        while True:
            if r == 0:   # go down along d_{c}
                s = c
                for t in range(k - 1):
                    p.append(Yid(occ, line, ('d', s), (t, s + t), (t + 1, s + t + 1)))
                r, c = k - 1, s + k - 1
            else:        # go up along e_{c+k-1}
                s = c + (k - 1)
                for t in range(k - 1, 0, -1):
                    p.append(Yid(occ, line, ('e', s), (t, s - t), (t - 1, s - t + 1)))
                r, c = 0, s
            p.append(K(r, c))
            if c >= y0:
                assert c <= y0 + W - 2
                break
        paths.append(p)
    return paths

def check_paths(G, paths, Z1, Z2):
    seen = set()
    for p in paths:
        assert p[0] in Z1 and p[-1] in Z2, "endpoint"
        for a, b in zip(p, p[1:]):
            assert G.has_edge(a, b), ("not an edge", a, b)
        for v in p:
            assert v not in seen, ("not disjoint", v)
            seen.add(v)
    return len(paths)

def min_vertex_cut(G, S, T):
    H = nx.DiGraph()
    INF = 10 ** 9
    for v in G:
        H.add_edge((v, 'i'), (v, 'o'), capacity=1)
    for a, b in G.edges():
        H.add_edge((a, 'o'), (b, 'i'), capacity=INF)
        H.add_edge((b, 'o'), (a, 'i'), capacity=INF)
    for v in S: H.add_edge('s', (v, 'i'), capacity=INF)
    for v in T: H.add_edge((v, 'o'), 't', capacity=INF)
    return nx.maximum_flow_value(H, 's', 't')

def main():
    ok = True
    print("k  L     |V(G)|  vs_pi(C*)  vs_colmajor(C*)  4k-4 paths(pairs)  maxflow(adj/far)  vs(Gamma layout)  4k-5  4(k+1)+3")
    for k in range(3, 9):
        W = 2 * k + 2
        L = W * (8 * k + 1)
        clauses, line, cell = strip_formula(k, L)
        G, C, occ = build(clauses)
        # (2) column-major layout of C*
        sigma = [line[(r, c)] for c in range(L) for r in range(k)]
        vsC = vs_of_layout(C, sigma)
        assert vsC <= k + 1, vsC
        vsPi = vs_of_layout(C, list(range(k * L)))   # along the file order
        # (3) explicit paths for several block pairs
        nb = L // W
        pairs = [(0, 1), (0, nb - 1), (3, 4), (5, 9), (nb - 2, nb - 1)]
        for (i, j) in pairs:
            x0, y0 = i * W, j * W
            Z1 = {('K', line[(r, c)]) for r in range(k) for c in range(x0, x0 + W)}
            Z2 = {('K', line[(r, c)]) for r in range(k) for c in range(y0, y0 + W)}
            npaths = check_paths(G, explicit_paths(k, L, line, occ, x0, y0, W), Z1, Z2)
            assert npaths == 4 * k - 4
        # (5) row-joining Y's inside block 2
        x0 = 2 * W
        for r in range(k - 1):
            Ys = set()
            for c in range(x0, x0 + W - 1):
                yd = Yid(occ, line, ('d', c - r), (r, c), (r + 1, c + 1))
                ye = Yid(occ, line, ('e', c + 1 + r), (r, c + 1), (r + 1, c))
                for y in (yd, ye):
                    assert G.has_edge(y, ('K', line[(r, c)])) or G.has_edge(y, ('K', line[(r, c + 1)]))
                Ys.add(yd); Ys.add(ye)
            assert len(Ys) == 2 * (W - 1)
        # (4) exact max flow for small k (adjacent blocks 1,2 and far blocks 1, nb-2)
        flows = []
        if k <= 6:
            for (i, j) in [(1, 2), (1, nb - 2)]:
                x0, y0 = i * W, j * W
                Z1 = [('K', line[(r, c)]) for r in range(k) for c in range(x0, x0 + W)]
                Z2 = [('K', line[(r, c)]) for r in range(k) for c in range(y0, y0 + W)]
                f = min_vertex_cut(G, Z1, Z2)
                assert f >= 4 * k - 4
                flows.append(f)
        # (6) Gamma layout: column-major K order, each Y right after its later endpoint
        posK = {i: p for p, i in enumerate(sigma)}
        after = {i: [] for i in sigma}
        for v in G:
            if v[0] == 'Y':
                ends = [u[1] for u in G[v] if u[0] == 'K']
                after[max(ends, key=lambda i: posK[i])].append(v)
        order = []
        for i in sigma:
            order.append(('K', i)); order.extend(sorted(after[i], key=str))
        vsG = vs_of_layout(G, order)
        assert 4 * k - 5 <= vsG <= 4 * vsC + 3
        print(f"{k}  {L:<5} {G.number_of_nodes():<7} {vsPi:<10} {vsC:<16} {4*k-4} ({len(pairs)} pairs ok)    "
              f"{'/'.join(map(str, flows)) if flows else '-':<17} {vsG:<17} {4*k-5:<5} {4*(k+1)+3}")
    print("ALL CHECKS PASSED" if ok else "FAIL")
    return 0 if ok else 1

if __name__ == "__main__":
    sys.exit(main())
