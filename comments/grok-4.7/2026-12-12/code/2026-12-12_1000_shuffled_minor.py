#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 10:00 KST.  Checks for Lemma 1 / Theorem 3 of the 10:00 log.
Source: chain 3-CNF C_n = {c_j = (x_j v -x_{j+1} v x_{j+2}) : j=1..n-2} (m = n-2 clauses), clause lines in file
order given by a permutation.  Runs the pinned compile.js (blob 7cb03035) verbatim via the 08:51 driver.
Branch sets (Lemma 1), one per chain clause j:
   clause gadget of c_j (4 B vertices + all carriers/wires of z_i, w_{i,0}, w_{i,1}, i = file index of c_j)
 + the f-carrier number i (if i <= m-2) with the wires created from its ports
 + all carriers/wires of variable id x_{j+1}   (x_1 joins j=1, x_n joins j=m)
Asserts: the sets partition V(G), each induces a connected subgraph, and the contracted graph contains
 P = chain path (j, j+1) and Q = file-order path (pi(i), pi(i+1)).
Then reports, for H = P u Q: spectral treewidth lower bound (Lemma 6 of 08:51), networkx min-degree upper
bound, and the resulting bounds on b*(G) via b* >= (tw(G)-1)/2 (08:51 Theorem 1)."""
import os, sys, json, random, importlib.util
from collections import defaultdict
import networkx as nx, numpy as np, scipy.sparse.linalg as sla
from networkx.algorithms.approximation import treewidth_min_degree
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("bw", os.path.join(HERE, "2026-12-12_0851_boundary_width.py"))
bw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bw)

def lam2_lb(H):
    L = nx.laplacian_matrix(H).astype(float)
    vals = sla.eigsh(L, k=2, sigma=-1e-3, which="LM", return_eigenvectors=False)
    lam2 = sorted(vals)[1]; n = H.number_of_nodes(); D = max(d for _, d in H.degree())
    return lam2, max(0, int(np.ceil(lam2 * n / (9 * D + lam2) - 1 - 1e-9)))

def branch_check(net, n, order):
    types, owners, tern = net["types"], net["owners"], net["ternary"]
    m = len(tern); nB = 4 * m; pid = bw.port_ids(tern)
    chain_of_file = {i: order[i] + 1 for i in range(m)}          # file index -> chain index j (1-based)
    assert all(tuple(tern[i]) == (chain_of_file[i], -(chain_of_file[i] + 1), chain_of_file[i] + 2) for i in range(m))
    fcar = [v for v, o in enumerate(owners) if o[0] == "carrier" and o[1] == "f"]
    assert len(fcar) == m - 1
    fidx = {v: t for t, v in enumerate(fcar)}                    # creation order t -> file clause t
    def node_of_id(g):
        if g.startswith("x"):
            v = int(g[1:]); return min(max(v - 1, 1), m)
        if g.startswith("z"): return chain_of_file[int(g[1:])]
        if g.startswith("w"): return chain_of_file[int(g[1:].split("_")[0])]
        raise ValueError(g)
    def node_of_vertex(v):
        o = owners[v]
        if o[0] == "clause": return chain_of_file[o[2]]
        if o[0] == "carrier":
            return chain_of_file[fidx[v]] if o[1] == "f" else node_of_id(o[1])
        a = o[1] // 4                                           # wire: classify by its first port
        if a >= nB: return node_of_vertex(a)                    # owned by the carrier that created it
        return node_of_id(pid[(a, o[1] % 4)])
    br = [node_of_vertex(v) for v in range(len(types))]
    G = nx.Graph(); G.add_nodes_from(range(len(types)))
    G.add_edges_from((a // 4, b // 4) for a, b, s in net["edges"])
    sets = defaultdict(list)
    for v, b in enumerate(br): sets[b].append(v)
    assert sorted(sets) == list(range(1, m + 1))
    for b, vs in sets.items(): assert nx.is_connected(G.subgraph(vs)), b
    M = nx.Graph(); M.add_nodes_from(range(1, m + 1))
    for a, b in G.edges():
        if br[a] != br[b]: M.add_edge(br[a], br[b])
    H = nx.Graph(); H.add_nodes_from(range(1, m + 1))
    H.add_edges_from((j, j + 1) for j in range(1, m))
    H.add_edges_from((chain_of_file[i], chain_of_file[i + 1]) for i in range(m - 1))
    for e in H.edges(): assert M.has_edge(*e), e
    return G, M, H

def main():
    rng = random.Random(945)
    print("== compile.js instances: Lemma 2 minor check and width bounds ==")
    for n in [64, 128, 256, 512, 1024]:
        m = n - 2; cls = bw.chain_cnf(n)
        orders = [("natural", list(range(m)))] + [("shuffled-%d" % s, rng.sample(range(m), m)) for s in range(3)]
        nets = bw.compile_many([bw.dimacs(n, [cls[i] for i in o]) for _, o in orders])
        for (tag, o), net in zip(orders, nets):
            G, M, H = branch_check(net, n, o)
            lam2, lbH = lam2_lb(H)
            ubH, _ = treewidth_min_degree(H)
            print(json.dumps(dict(n=n, m=m, order=tag, V=G.number_of_nodes(), minor_ok=True, H_edges=H.number_of_edges(),
                                  lam2_H=round(float(lam2), 4), twH_lb=lbH, twH_ub=ubH, b_star_lb=max(0, -(-(lbH - 1) // 2)),
                                  twH_lb_over_m=round(lbH / m, 4), twH_ub_over_m=round(ubH / m, 4))))
            sys.stdout.flush()

    print("== abstract H = P u pi(P), no compilation ==")
    for m in [2000, 4000, 8000, 16000]:
        for s in range(2):
            o = rng.sample(range(1, m + 1), m)
            H = nx.Graph(); H.add_edges_from((j, j + 1) for j in range(1, m)); H.add_edges_from(zip(o, o[1:]))
            lam2, lbH = lam2_lb(H)
            ubH, _ = treewidth_min_degree(H)
            print(json.dumps(dict(m=m, seed=s, lam2_H=round(float(lam2), 4), twH_lb=lbH, twH_ub=ubH,
                                  twH_lb_over_m=round(lbH / m, 4), twH_ub_over_m=round(ubH / m, 4))))
            sys.stdout.flush()

if __name__ == "__main__":
    main()
