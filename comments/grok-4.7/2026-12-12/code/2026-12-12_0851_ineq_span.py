#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 08:51 KST.  Span check behind Proposition 7 of the 08:51 log (b* = O(1) on the 05:45 family).
Interleaved clause layout: block j = clauses 2j, 2j+1 and (if new) split clause t=min(max(0,j-1),n-3).
For every edge of G we compute the block distance |blk(u)-blk(v)| of its endpoints' layout keys,
and the largest number of vertices with a given block key."""
import sys, os, json
from collections import Counter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location("bw", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2026-12-12_0851_boundary_width.py"))
bw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bw)

def keys(net, cpos):
    owners = net["owners"]; anc = bw.anchors(net); key = [None] * len(owners)
    for v in range(len(owners)):
        if anc[v]: key[v] = min(cpos[c] for c in anc[v])
    for v, o in enumerate(owners):
        if o[0] == "wire":
            a, b = o[1] // 4, o[2] // 4
            ka = min(cpos[c] for c in anc[a]) if anc[a] else 0
            kb = min(cpos[c] for c in anc[b]) if anc[b] else 0
            key[v] = max(ka, kb)
    return key

ns = [8, 16, 32, 64, 128, 256, 512]
nets = bw.compile_many([bw.dimacs(2 * n, bw.ineq_cnf(n, "0" * n, "0" * n)) for n in ns])
for n, net in zip(ns, nets):
    nt = len(net["ternary"]); order = bw.ineq_interleave(nt, n)
    blk = {}
    for j in range(n):
        for c in (2 * j, 2 * j + 1): blk[c] = j
    for t in range(n - 2): blk[2 * n + t] = min(t + 1, n - 1) if t > 0 else 0
    cpos = {c: i for i, c in enumerate(order)}
    key = keys(net, cpos); inv = {i: c for c, i in cpos.items()}
    kb = [blk[inv[k]] for k in key]
    spans = Counter()
    for a, b, s in net["edges"]:
        spans[abs(kb[a // 4] - kb[b // 4])] += 1
    long_ = sum(c for d, c in spans.items() if d > 1)
    per = Counter(kb)
    edges = [(a // 4, b // 4) for a, b, s in net["edges"]]
    vo = bw.clause_layout(net, cpos); b, _ = bw.boundary(edges, bw.edge_order_from_vertex_order(edges, vo))
    print(json.dumps({"n": n, "edges": len(edges), "edges_by_block_distance": dict(sorted(spans.items()))[0:0] if False else {str(d): c for d, c in sorted(spans.items()) if d <= 1},
                      "edges_block_distance_gt1": long_, "max_block_distance": max(spans), "max_vertices_per_block": max(per.values()), "b_interleave": b}))
