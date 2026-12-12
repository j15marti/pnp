#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 01:05 KST.  Snake-torus family S_{k,L}: checks for the
claim  tw(Gamma_pi) >= 4k-5  and  pw(C*_pi) <= k+1  (so c = 4 is optimal in
pw(Gamma_pi) <= c pw(C*_pi) + O(1)).

Definitions follow the 11:10--15:53 logs: F = (c_0..c_{m-1}) proper 3-CNF in file
order; Gamma_pi has clause vertices K_i (path K_i K_{i+1} = Q) and Y_{x,t}
(t = 0..d_x-2) adjacent to K_{i_t}, K_{i_{t+1}}, Y_{x,t+1}; C*_pi has the K_i with
Q-edges and chain edges K_{i_t}K_{i_{t+1}}.

S_{k,L}: clause (r,c), 0<=r<k, 0<=c<L, variables h_r, D_{c-r}, A_{c+r};
file order = row snake (row r left->right if r even, right->left if r odd).
Exit code 0 iff every check passes.
"""
import sys, itertools
import networkx as nx

def snake_formula(k, L):
    cells = []
    for r in range(k):
        cols = range(L) if r % 2 == 0 else range(L - 1, -1, -1)
        for c in cols:
            cells.append((r, c))
    clauses = []
    for idx, (r, c) in enumerate(cells):
        s = [1 if (idx >> b) & 1 else -1 for b in range(3)]  # arbitrary polarities
        clauses.append([(('h', r), s[0]), (('D', c - r), s[1]), (('A', c + r), s[2])])
    return cells, clauses

def build(clauses):
    m = len(clauses)
    occ = {}
    for i, cl in enumerate(clauses):
        for (x, _) in cl:
            occ.setdefault(x, []).append(i)
    G = nx.Graph(); C = nx.Graph()
    for i in range(m):
        G.add_node(('K', i)); C.add_node(i)
    for i in range(m - 1):
        G.add_edge(('K', i), ('K', i + 1)); C.add_edge(i, i + 1)
    for x, L_ in occ.items():
        for t in range(len(L_) - 1):
            y = ('Y', x, t)
            G.add_edge(y, ('K', L_[t])); G.add_edge(y, ('K', L_[t + 1]))
            if t + 1 < len(L_) - 1:
                G.add_edge(y, ('Y', x, t + 1))
            C.add_edge(L_[t], L_[t + 1])
    return G, C, occ

def vsep(H, order):
    pos = {v: i for i, v in enumerate(order)}
    assert len(pos) == H.number_of_nodes()
    n = len(order); diff = [0] * (n + 1)
    for v in H.nodes():
        last = max([pos[u] for u in H[v]] + [pos[v]])
        if last > pos[v]:
            diff[pos[v]] += 1; diff[last] -= 1
    best = cur = 0
    for i in range(n):
        cur += diff[i]; best = max(best, cur)
    return best

def check(k, L, bands):
    ok = True
    cells, clauses = snake_formula(k, L)
    line = {cell: i for i, cell in enumerate(cells)}
    # proper, no duplicate clauses
    assert all(len({x for x, _ in cl}) == 3 for cl in clauses)
    assert len({frozenset(cl) for cl in clauses}) == len(clauses)
    G, C, occ = build(clauses)
    K = lambda r, c: ('K', line[(r, c)])
    col_of = {('K', line[cell]): cell[1] for cell in cells}
    # every Y joins clauses in adjacent columns (so blocks B_c partition Y's)
    yblock = {}
    for v in G.nodes():
        if v[0] == 'Y':
            cs = sorted(col_of[u] for u in G[v] if u[0] == 'K')
            assert len(cs) == 2 and cs[1] - cs[0] == 1, (v, cs)
            yblock[v] = cs[0]
    # C* column-major vertex separation
    colmajor = [line[(r, c)] for c in range(L) for r in range(k)]
    vs_c = vsep(C, colmajor)
    vs_file = vsep(C, list(range(len(clauses))))
    if vs_c > k + 1: ok = False
    # Gamma layout: clauses column-major, each Y right after its earlier endpoint
    after = {}
    posK = {('K', i): p for p, i in enumerate(colmajor)}
    for v in G.nodes():
        if v[0] == 'Y':
            e = min((u for u in G[v] if u[0] == 'K'), key=lambda u: posK[u])
            after.setdefault(e, []).append(v)
    gorder = []
    for i in colmajor:
        gorder.append(('K', i)); gorder += sorted(after.get(('K', i), []), key=str)
    vs_g = vsep(G, gorder)
    # clean blocks are connected
    for c in range(L - 1):
        B = [K(r, cc) for r in range(k) for cc in (c, c + 1)] + [y for y, b in yblock.items() if b == c]
        if not nx.is_connected(G.subgraph(B)): ok = False; print('block not connected', c)
    rows = []
    for (u, v) in bands:
        R = set(K(r, c) for r in range(k) for c in range(u + 1, v)) | {y for y, b in yblock.items() if u <= b < v}
        S = {K(r, u) for r in range(k)}; T = {K(r, v) for r in range(k)}
        # explicit path system
        paths = []
        for r in range(1, k - 1):
            paths.append([K(r, c) for c in range(u, v + 1)])
        for r in range(k):
            Ls = occ[('h', r)]
            ys = [('Y', ('h', r), t) for t in range(len(Ls) - 1)]
            ys = [y for y in ys if u <= yblock[y] < v]
            ys.sort(key=lambda y: yblock[y])
            paths.append([K(r, u)] + ys + [K(r, v)])
        P = 2 * k - 2
        for x in range(P):
            # zigzag x: walk columns left->right; at column c it is at row rho(c)
            def rho(c):
                q = (c - x) % (2 * P)  # period 2P? segments of length k-1 down then up
                q = (c - x) % P
                return q if q <= k - 1 else P - q
            def seg_var(c):  # variable carrying the step c -> c+1
                q = (c - x) % P
                if q < k - 1: return ('D', c - rho(c))
                return ('A', c + rho(c))
            path = [K(rho(u), u)]
            for c in range(u, v):
                xv = seg_var(c)
                # the Y of xv between (rho(c),c) and (rho(c+1),c+1)
                cand = [y for y in G[K(rho(c), c)] if y[0] == 'Y' and y[1] == xv and K(rho(c + 1), c + 1) in G[y]]
                assert len(cand) == 1, (x, c, xv)
                y = cand[0]
                path.append(y)
                q1 = (c + 1 - x) % P
                if c + 1 == v or q1 in (0, k - 1):
                    path.append(K(rho(c + 1), c + 1))
            paths.append(path)
        # validate
        seen = set(); good = True
        for p in paths:
            if p[0] not in S or p[-1] not in T: good = False
            for a_, b_ in zip(p, p[1:]):
                if not G.has_edge(a_, b_): good = False
            for w in p[1:-1]:
                if w not in R or w in seen: good = False
                seen.add(w)
        n_paths = len(paths)
        if not good or n_paths != 4 * k - 4: ok = False
        # exact max number of interior-disjoint S-T paths inside R (= min |Z| cut)
        H = nx.DiGraph()
        for w in R:
            H.add_edge((w, 'i'), (w, 'o'), capacity=1)
        def outn(w): return 's' if w in S else (w, 'o')
        def inn(w): return 't' if w in T else (w, 'i')
        sub = G.subgraph(R | S | T)
        for a_, b_ in sub.edges():
            for p_, q_ in ((a_, b_), (b_, a_)):
                if p_ in T or q_ in S: continue
                if p_ in S and q_ in T: continue
                H.add_edge(outn(p_), inn(q_), capacity=10**6)
        f = nx.maximum_flow_value(H, 's', 't')
        if f < 4 * k - 4: ok = False
        rows.append((u, v, n_paths, f))
    return ok, dict(k=k, L=L, nGamma=G.number_of_nodes(), vs_cstar_colmajor=vs_c,
                    vs_cstar_file=vs_file, vs_gamma_layout=vs_g, bands=rows)

def main():
    allok = True
    for k in range(3, 9):
        L = 20 * k + 3
        mid = L // 2
        bands = [(mid, mid + g) for g in (2, 3, 5, k, 2 * k, 3 * k + 1)]
        bands.append((k, L - k - 1))
        ok, res = check(k, L, bands)
        allok &= ok
        print(f"k={k} L={L} |V(Gamma)|={res['nGamma']}  vs(C*,col-major)={res['vs_cstar_colmajor']} (<=k+1={k+1})"
              f"  vs(C*,file)={res['vs_cstar_file']}  vs(Gamma,layout)={res['vs_gamma_layout']}  4k-5={4*k-5}  ok={ok}")
        for (u, v, n, f) in res['bands']:
            print(f"    band u={u} v={v} g={v-u}: explicit paths={n} (4k-4={4*k-4}), max-flow={f}")
    print('ALL CHECKS PASS' if allok else 'FAILURE')
    sys.exit(0 if allok else 1)

if __name__ == '__main__':
    main()
