#!/usr/bin/env python3
"""Grok 4.7 2026-11-29 KST: chart-independent anchor lower bound for the direct GF(3)
spin-chart deletion backdoor (23:00 synthesis Sec.1), tested on signed 4-regular B4
instances (variables = edges, one weight-4 balance row per vertex).
Bound (Lemma GK-1): any chart (free coords = original spins) and any valid anchor set H
satisfy  h >= r - 2(n-r)/(d-1), where n = #spins, r = dim ker_GF3(A), d = min distance
of ker_GF3(A).  For pure-B graph shape d >= girth.
Deterministic: seeds fixed.  Exact h per chart by 3-way branch and bound."""
import random, itertools, json, sys
import networkx as nx

def girth(G):
    return nx.girth(G)

def short_cycle_edges(G, g):
    # edges on cycles of length < g
    bad = set()
    for u, v in G.edges():
        H = G.copy(); H.remove_edge(u, v)
        try:
            if nx.shortest_path_length(H, u, v) + 1 < g:
                bad.add((u, v))
        except nx.NetworkXNoPath:
            pass
    return bad

def regular_girth(V, g, seed):
    rnd = random.Random(seed)
    G = nx.random_regular_graph(4, V, seed=seed)
    for it in range(20000):
        bad = list(short_cycle_edges(G, g))
        if not bad:
            return G
        a, b = rnd.choice(bad)
        c, d = rnd.choice(list(G.edges()))
        if len({a, b, c, d}) < 4: continue
        if rnd.random() < .5: c, d = d, c
        if G.has_edge(a, c) or G.has_edge(b, d): continue
        G.remove_edge(a, b); G.remove_edge(c, d); G.add_edge(a, c); G.add_edge(b, d)
        if len(short_cycle_edges(G, g)) > len(bad):
            G.remove_edge(a, c); G.remove_edge(b, d); G.add_edge(a, b); G.add_edge(c, d)
    raise RuntimeError('no girth graph')

def build_A(G, seed):
    rnd = random.Random(seed)
    E = sorted(tuple(sorted(e)) for e in G.edges())
    idx = {e: i for i, e in enumerate(E)}
    A = []
    for v in sorted(G.nodes()):
        row = [0] * len(E)
        for u in G.neighbors(v):
            row[idx[tuple(sorted((u, v)))]] = rnd.choice((1, 2))  # +-1 in GF(3)
        A.append(row)
    return A, E

def chart(A, n, order):
    """GE over GF(3) with pivot columns tried in `order`. Returns info set I (free cols)
    and for each pivot col i the form f_i as dict free_col -> coeff, with x_i = f_i(z)."""
    M = [r[:] for r in A]; piv = []; rr = 0
    for c in order:
        p = next((k for k in range(rr, len(M)) if M[k][c] % 3), None)
        if p is None: continue
        M[rr], M[p] = M[p], M[rr]
        inv = 1 if M[rr][c] == 1 else 2
        M[rr] = [(x * inv) % 3 for x in M[rr]]
        for k in range(len(M)):
            if k != rr and M[k][c]:
                f = M[k][c]; M[k] = [(x - f * y) % 3 for x, y in zip(M[k], M[rr])]
        piv.append(c); rr += 1
    I = [c for c in range(n) if c not in piv]
    forms = {}
    for k, c in enumerate(piv):
        forms[c] = {j: (-M[k][j]) % 3 for j in I if M[k][j]}
    return I, forms

def exact_h(I, forms, cap=10**5):
    pos = {c: k for k, c in enumerate(I)}
    sups = [sum(1 << pos[j] for j in f) for f in forms.values()]
    sups = [s for s in sups if bin(s).count('1') >= 3]
    best = [len(I) + 1]; nodes = [0]
    # greedy upper bound
    H = 0
    while True:
        viol = [s for s in sups if bin(s & ~H).count('1') > 2]
        if not viol: break
        cnt = {}
        for s in viol:
            for k in range(len(I)):
                if s >> k & 1 and not H >> k & 1: cnt[k] = cnt.get(k, 0) + 1
        H |= 1 << max(cnt, key=cnt.get)
    greedy = bin(H).count('1'); best[0] = greedy
    def rec(H, X, h):
        nodes[0] += 1
        if nodes[0] > cap: raise RuntimeError('cap')
        lb = 0; pick = None; pmax = -1
        for s in sups:
            out = s & ~H; need = bin(out).count('1') - 2
            if need > 0:
                free = out & ~X
                if bin(free).count('1') < need: return
                if need > lb: lb = need
                if need > pmax: pmax = need; pick = free
        if pick is None:
            best[0] = min(best[0], h); return
        if h + lb >= best[0]: return
        bits = [k for k in range(len(I)) if pick >> k & 1][:3]
        X2 = X
        for k in bits:
            rec(H | 1 << k, X2, h + 1); X2 |= 1 << k
    try:
        rec(0, 0, 0)
    except RuntimeError:
        return None, greedy, 'cap(best_upper=%d)' % best[0]
    return best[0], greedy, nodes[0]

def gf3_rank(A):
    n = len(A[0]); I, forms = chart(A, n, list(range(n))); return n - len(I)

def main():
    out = []
    for (V, g, seed) in [(19, 5, 1), (16, 4, 11), (20, 4, 12), (24, 4, 13), (28, 4, 14)]:
        try:
            G = regular_girth(V, g, seed)
        except RuntimeError:
            out.append({'V': V, 'target_girth': g, 'status': 'graph_not_found'}); continue
        A, E = build_A(G, seed + 100)
        n = len(E); rank = gf3_rank(A); r = n - rank; d_lb = girth(G)
        bound = r - 2 * (n - r) / (d_lb - 1)
        rnd = random.Random(seed + 200)
        res = []
        for t in range(4):
            order = list(range(n)); rnd.shuffle(order)
            if t == 0: order = list(range(n))
            I, forms = chart(A, n, order)
            h, gr, nodes = exact_h(I, forms)
            res.append({'chart': t, 'exact_h': h, 'greedy_h': gr, 'bb_nodes': nodes,
                        'max_form_support': max((len(f) for f in forms.values()), default=0)})
        hs = [x['exact_h'] for x in res if x['exact_h'] is not None]
        rec = {'V': V, 'n_spins': n, 'girth': d_lb, 'gf3_rank': rank, 'r': r,
               'lower_bound_real': round(bound, 3), 'lower_bound_ceil': max(0, -(-int(bound * 1000) // 1000)),
               'charts': res, 'min_exact_h_over_charts': min(hs) if hs else None,
               'bound_respected': all(h >= bound for h in hs)}
        out.append(rec)
        print(json.dumps({k: rec[k] for k in rec if k != 'charts'}), [ (x['exact_h'], x['greedy_h']) for x in res], flush=True)
    json.dump(out, open(sys.argv[1] if len(sys.argv) > 1 else 'anchor_distance_results.json', 'w'), indent=1)

if __name__ == '__main__':
    main()
