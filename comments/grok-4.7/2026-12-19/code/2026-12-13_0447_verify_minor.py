#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 04:47 KST.  Independent verifier of the certificate tw(W_{4,6}) >= 12.
(1) rebuild W_{4,6} from the committed builder and check it equals the graph stored in the JSON;
(2) check the minor model: branch sets are nonempty, pairwise disjoint, each induces a connected subgraph
    of W, and every edge of H is realised by a W-edge between the two branch sets  => H is a minor of W;
(3) run the solver-free exhaustive DP ./tw_dp (2026-12-13_0447_tw_dp.c) with w = 11 on H.
KNOWN THEOREM: treewidth is minor-monotone, so tw(W) >= tw(H) >= 12.  No PACE / SAT solver is used here.
Usage: python3 2026-12-13_0447_verify_minor.py minor.json"""
import sys, os, json, subprocess, itertools
import networkx as nx, importlib.util as iu
here = os.path.dirname(os.path.abspath(__file__))
sp = iu.spec_from_file_location("t", os.path.join(here, "2026-12-13_0318_tw_snake_sat.py"))
t = iu.module_from_spec(sp); sp.loader.exec_module(t)
D = json.load(open(sys.argv[1]))
k, m = 4, 6; L = 20 * k + m + 10; c0 = (L - m) // 2
W = t.window(k, L, c0, m)
name = {v: (f"K{v[1][0]}_{v[1][1]-c0}" if v[0] == 'K' else f"Y{v[1][0]}{v[1][1]}_{v[2]}") for v in W}
W = nx.relabel_nodes(W, name)
assert sorted(W.nodes()) == D["W_nodes"] and sorted(sorted(e) for e in W.edges()) == D["W_edges"]
print(f"(1) W_{{4,6}} rebuilt: |V|={W.number_of_nodes()} |E|={W.number_of_edges()}  matches JSON")
B = {h: set(s) for h, s in D["branch_sets"].items()}
H = nx.Graph(); H.add_nodes_from(B); H.add_edges_from(map(tuple, D["H_edges"]))
assert set(H.nodes()) == set(B)
for h, s in B.items(): assert s and s <= set(W) and nx.is_connected(W.subgraph(s)), h
for a, b in itertools.combinations(B, 2): assert not (B[a] & B[b])
for a, b in H.edges(): assert any(W.has_edge(x, y) for x in B[a] for y in B[b]), (a, b)
print(f"(2) minor model OK: H has {H.number_of_nodes()} vertices, {H.number_of_edges()} edges; "
      f"branch-set sizes {sorted(len(s) for s in B.values())}; W-vertices used {sum(map(len, B.values()))}")
idx = {h: i for i, h in enumerate(sorted(H))}
inp = f"{H.number_of_nodes()} {H.number_of_edges()}\n" + "".join(f"{idx[a]} {idx[b]}\n" for a, b in H.edges())
for w in (11, 12):
    r = subprocess.run([os.path.join(here, "tw_dp"), str(w)], input=inp, capture_output=True, text=True)
    print(f"(3) tw_dp w={w}: {r.stdout.strip()}")
print("degrees of H:", sorted(d for _, d in H.degree()))
