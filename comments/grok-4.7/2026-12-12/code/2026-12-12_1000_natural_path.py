#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 10:00 KST.  Check for Proposition 4 of the 10:00 log (natural clause order).
With the chain 3-CNF C_n in natural file order, the Lemma-1 branch sets of compile(C_n) contract to a PATH
(every edge of G joins equal or consecutive branch sets) and have bounded size c.  Ordering the vertices by
branch index gives vertex separation <= 2c, hence b* <= 4(2c+1) by 08:51 Theorem 1.  We print c and the
per-node size profile, assert the path property, and compute b of the induced edge order directly."""
import os, json, importlib.util
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
def load(name, fn):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, fn))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod); return mod
bw = load("bw", "2026-12-12_0851_boundary_width.py")
sm = load("sm", "2026-12-12_1000_shuffled_minor.py")
for n in [16, 64, 256, 1024, 4096]:
    m = n - 2; order = list(range(m))
    net = bw.compile_many([bw.dimacs(n, bw.chain_cnf(n))])[0]
    G, M, H = sm.branch_check(net, n, order)
    assert all(abs(a - b) == 1 for a, b in M.edges()), "minor is not a path"
    # recompute branch of each vertex via the same contraction (re-derive from M construction)
    br = {}
    owners = net["owners"]
    sizes = Counter()
    # branch sizes: rebuild with the function used inside branch_check
    import networkx as nx
    edges = [(a // 4, b // 4) for a, b, s in net["edges"]]
    # vertex order by branch index (stable), via BFS-free reconstruction:
    def branch_index(net):
        tern = net["ternary"]; nB = 4 * m; pid = bw.port_ids(tern)
        fcar = [v for v, o in enumerate(owners) if o[0] == "carrier" and o[1] == "f"]
        fidx = {v: t for t, v in enumerate(fcar)}
        def nid(g):
            if g.startswith("x"): return min(max(int(g[1:]) - 1, 1), m)
            if g.startswith("z"): return int(g[1:]) + 1
            return int(g[1:].split("_")[0]) + 1
        def nv(v):
            o = owners[v]
            if o[0] == "clause": return o[2] + 1
            if o[0] == "carrier": return fidx[v] + 1 if o[1] == "f" else nid(o[1])
            a = o[1] // 4
            return nv(a) if a >= nB else nid(pid[(a, o[1] % 4)])
        return [nv(v) for v in range(len(owners))]
    bi = branch_index(net)
    sizes = Counter(bi); c = max(sizes.values())
    vo = sorted(range(len(bi)), key=lambda v: (bi[v], v))
    eo = bw.edge_order_from_vertex_order(edges, vo)
    b, _ = bw.boundary(edges, eo); bw.thm1_pathdec_check(edges, eo, b)
    prof = sorted(Counter(sizes.values()).items())
    print(json.dumps(dict(n=n, m=m, V=len(bi), minor_is_path=True, c_max_branch=c, branch_size_profile=prof,
                          bound_4_2c_plus_1=4 * (2 * c + 1), b_branch_order=b)))
