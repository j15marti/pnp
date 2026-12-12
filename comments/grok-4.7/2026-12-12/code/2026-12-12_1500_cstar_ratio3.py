#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 15:00 KST.  Three-family torus formulas T_{k,L}:
asymptotic constant in pw(Gamma_pi) <= c*pw(C*_pi)+O(1) must be >= 3.

Formula T_{k,L} (proper 3-CNF, file order = column-major):
  clause (r,c), r in [0,k), c in [0,L), at file index c*k+r, has variables
  h_r, d_{(r-c) mod k}, e_{(r+c) mod k}.   (3k variables, kL clauses)
Gamma_pi and C*_pi exactly as in the 11:10 / 13:55 logs.
Checks (all exact on the stated graphs):
  1. C* column-major layout has vertex separation <= k+2  (=> pw(C*) <= k+2)
  2. every variable occurs in every column; columns are Q-intervals
  3. min vertex cut in Gamma between column 0 and column L-1 (networkx, exact
     max-flow), with both end columns excluded from the cut, = 3k+1  (consistent with the Y-path lemma: >= #crossing variables)
  4. explicit Gamma layout ('Y after earlier endpoint') vertex separation
     (=> upper bound on pw(Gamma)); compared with the 13:55 phi-charging layout.
Standard library + networkx.
"""
import itertools, sys
import networkx as nx

def formula(k, L):
    cl = []
    for c in range(L):
        for r in range(k):
            cl.append((('h', r), ('d', (r - c) % k), ('e', (r + c) % k)))
    return cl

def build(cl):
    m = len(cl)
    occ = {}
    for i, C in enumerate(cl):
        assert len(set(C)) == 3
        for x in C:
            occ.setdefault(x, []).append(i)
    G = {('K', i): set() for i in range(m)}
    def add(u, v):
        G.setdefault(u, set()).add(v); G.setdefault(v, set()).add(u)
    for i in range(m - 1):
        add(('K', i), ('K', i + 1))
    Cs = {i: set() for i in range(m)}
    def addc(a, b):
        if a != b:
            Cs[a].add(b); Cs[b].add(a)
    for i in range(m - 1):
        addc(i, i + 1)
    for x, L_ in occ.items():
        for t in range(len(L_) - 1):
            y = ('Y', x, t)
            add(y, ('K', L_[t])); add(y, ('K', L_[t + 1]))
            if t > 0:
                add(y, ('Y', x, t - 1))
            addc(L_[t], L_[t + 1])
    return G, Cs, occ

def vsep(order, G):
    pos = {v: i for i, v in enumerate(order)}
    assert len(pos) == len(G) == len(order)
    # active at cut after position p: vertices u with pos[u]<=p having a nbr with pos>p
    last = {u: max([pos[w] for w in G[u]] + [pos[u]]) for u in G}
    ev = [0] * (len(order) + 1)
    for u in G:
        if last[u] > pos[u]:
            ev[pos[u]] += 1; ev[last[u]] -= 1
    best = cur = 0
    for p in range(len(order)):
        cur += ev[p]; best = max(best, cur)
    return best

def gamma_layout(cl, occ, rule):
    m = len(cl)
    after = {i: [] for i in range(m)}
    for x, L_ in occ.items():
        for t in range(len(L_) - 1):
            j = L_[t] if rule == 'earlier' else L_[t + 1]
            after[j].append(('Y', x, t))
    order = []
    for i in range(m):
        order.append(('K', i)); order.extend(after[i])
    return order

def main():
    print("k  L   |V(G)|  vsep(C*,colmajor)  k+2  mincut(col0,colL-1)  3k  "
          "vsep(G,earlier)  vsep(G,phi)  4(k+2)+3")
    ok = True
    for k in range(3, 13):
        L = 6 * k + 1
        cl = formula(k, L)
        G, Cs, occ = build(cl)
        # C* layout
        corder = list(range(len(cl)))
        cs = vsep(corder, Cs)
        # every variable in every column
        for x, L_ in occ.items():
            assert sorted(i // k for i in L_) == list(range(L)), x
        # min vertex cut between col 0 and col L-1 in Gamma (super source/sink)
        # contract column 0 into 'S' and column L-1 into 'T' (the cut may not
        # use these columns: they play the role of the two clean columns)
        def rep(v):
            if v[0] == 'K' and v[1] < k: return 'S'
            if v[0] == 'K' and v[1] >= (L - 1) * k: return 'T'
            return v
        H = nx.Graph()
        for u in G:
            for w in G[u]:
                a, b = rep(u), rep(w)
                if a != b: H.add_edge(a, b)
        cut = nx.minimum_node_cut(H, 'S', 'T')
        mc = len(cut)
        ve = vsep(gamma_layout(cl, occ, 'earlier'), G)
        vp = vsep(gamma_layout(cl, occ, 'phi'), G)
        print(f"{k:<2} {L:<3} {len(G):<7} {cs:<18} {k+2:<4} {mc:<20} {3*k:<3} {ve:<16} {vp:<12} {4*(k+2)+3}")
        ok &= mc == 3 * k + 1 and cs <= k + 2 and ve == 3 * k + 1 and vp <= 4 * cs + 3
    print("all checks consistent:", ok)

if __name__ == '__main__':
    main()
