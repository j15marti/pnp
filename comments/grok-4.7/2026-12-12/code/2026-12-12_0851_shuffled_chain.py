#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 08:51 KST.  Clause-order sensitivity of compile.js (Proposition 8 of the 08:51 log).
Source: the width-2 chain 3-CNF C_n = {(x_i v -x_{i+1} v x_{i+2})}, tw(primal) <= 2, trivially satisfiable.
compile.js links all occurrences of the anchor 'f' by ONE carrier chain in FILE order of clauses.
Minor M: contract each clause gadget (4 B vertices + z/w groups), each x-group, and each f-carrier together with
the wires it owns.  M contains I(C_n) plus a path through the clauses in file order.
We compare file order = natural vs file order = random permutation:
  twM_lb : max(minor-min-width, spectral bound) lower bound on tw(M) <= tw(G)  ->  b* >= (twM_lb-1)/2 (Thm 1)
  b_best : best heuristic edge order (upper bound on b*), layouts by natural chain order and by file order."""
import os, sys, json, random
from collections import defaultdict
import importlib.util
import networkx as nx
spec = importlib.util.spec_from_file_location("bw", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2026-12-12_0851_boundary_width.py"))
bw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bw)

def minor_M(net):
    types, owners, tern = net["types"], net["owners"], net["ternary"]
    nB = 4 * len(tern); pid = bw.port_ids(tern)
    def grp_port(p):
        v, r = divmod(p, 4)
        if v < nB: return ("id", pid[(v, r)])
        return ("carrier", v)
    def node(v):
        o = owners[v]
        if o[0] == "clause": return ("cl", o[2])
        if o[0] == "carrier":
            g = o[1]
            if g == "f": return ("fc", v)
            return node_id(g)
        k, x = grp_port(o[1])
        if k == "carrier": return node(x)
        return node_id(x)
    def node_id(g):
        if g.startswith("x"): return ("var", int(g[1:]))
        if g.startswith("z"): return ("cl", int(g[1:]))
        if g.startswith("w"): return ("cl", int(g[1:].split("_")[0]))
        raise ValueError(g)   # 'f' with exactly 2 occurrences never happens here (>=2 clauses)
    br = [node(v) for v in range(len(types))]
    G = nx.Graph(); G.add_edges_from((a // 4, b // 4) for a, b, s in net["edges"])
    sets = defaultdict(list)
    for v, b in enumerate(br): sets[b].append(v)
    for b, vs in sets.items(): assert nx.is_connected(G.subgraph(vs)), b
    M = nx.Graph()
    for a, b in G.edges():
        if br[a] != br[b]: M.add_edge(br[a], br[b])
    return M

rng = random.Random(1212)
rows = []
for n in [64, 128, 256, 512]:
    cls = bw.chain_cnf(n)
    perm = list(range(len(cls))); rng.shuffle(perm)
    for tag, order in [("natural", list(range(len(cls)))), ("shuffled", perm)]:
        F = [cls[i] for i in order]
        net = bw.compile_many([bw.dimacs(n, F)])[0]
        M = minor_M(net)
        twlb = max(bw.mmw({v: set(M[v]) for v in M}), bw.spectral_tw_lb(M))
        edges = [(a // 4, b // 4) for a, b, s in net["edges"]]
        nt = len(net["ternary"])
        inv = {fi: order[fi] for fi in range(nt)}  # file index -> chain index
        lay = {"cl-file": {c: c for c in range(nt)}, "cl-chain": {c: inv[c] for c in range(nt)}}
        bs = {}
        for k, cpos in lay.items():
            vo = bw.clause_layout(net, cpos); eo = bw.edge_order_from_vertex_order(edges, vo)
            b, _ = bw.boundary(edges, eo); bw.thm1_pathdec_check(edges, eo, b); bs[k] = b
        bfile, _ = bw.boundary(edges, list(range(len(edges))))
        r = dict(n=n, order=tag, V=len(net["types"]), M_nodes=M.number_of_nodes(), twM_lb=twlb,
                 b_lb=max(0, -(-(twlb - 1) // 2)), b_file=bfile, **{"b_" + k: v for k, v in bs.items()})
        print(json.dumps(r)); sys.stdout.flush()
