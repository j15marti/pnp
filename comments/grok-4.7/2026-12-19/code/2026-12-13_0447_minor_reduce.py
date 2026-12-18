#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 04:47 KST.  Greedy minor reduction of W_{4,6} keeping treewidth 12.
Starting from the 6-column window W_{4,6} of Gamma_pi(S_{4,L}) (builder: 2026-12-13_0318_tw_snake_sat.py,
committed at 6b1cfb69), repeatedly try (i) contracting an edge, (ii) deleting an edge; keep the
operation iff Tamaki's PACE-2017 exact solver still reports tw >= 12.  The solver is used ONLY as a
search heuristic: the final minor H is written out with an explicit branch-set map (minor model) and
tw(H) >= 12 is then certified independently by 2026-12-13_0447_tw_dp.c (exhaustive DP, no solver).
Usage: python3 2026-12-13_0447_minor_reduce.py  (needs PACE_DIR)"""
import os, sys, subprocess, random, json
import networkx as nx
import importlib.util as iu
here = os.path.dirname(os.path.abspath(__file__))
sp = iu.spec_from_file_location("t", os.path.join(here, "2026-12-13_0318_tw_snake_sat.py"))
t = iu.module_from_spec(sp); sp.loader.exec_module(t)
SOLVER = os.environ.get("PACE_DIR", "../../2026-12-13_0346/PACE2017-TrackA")
TARGET = 12

def tw(G):
    V = list(G); idx = {v: i + 1 for i, v in enumerate(V)}
    gr = f"p tw {len(V)} {G.number_of_edges()}\n" + "".join(f"{idx[u]} {idx[v]}\n" for u, v in G.edges())
    r = subprocess.run(["java", "-Xmx4g", "-Xss64m", "-cp", SOLVER, "tw.exact.MainDecomposer"],
                       input=gr, capture_output=True, text=True, timeout=600)
    for ln in r.stdout.splitlines():
        if ln.startswith("s td"): return int(ln.split()[3]) - 1
    raise RuntimeError(r.stderr[-500:])

def main(seed=1):
    k, m = 4, 6; L = 20 * k + m + 10; c0 = (L - m) // 2
    W = t.window(k, L, c0, m)
    name = {v: (f"K{v[1][0]}_{v[1][1]-c0}" if v[0] == 'K' else f"Y{v[1][0]}{v[1][1]}_{v[2]}") for v in W}
    G = nx.relabel_nodes(W, name)
    branch = {v: {v} for v in G}          # minor model: H-vertex -> set of W-vertices
    assert tw(G) == TARGET
    rnd = random.Random(seed); changed = True
    while changed:
        changed = False
        E = list(G.edges()); rnd.shuffle(E)
        for (u, v) in E:
            if not G.has_edge(u, v): continue
            H = nx.contracted_nodes(G, u, v, self_loops=False)
            if tw(H) >= TARGET:
                G = nx.Graph(H); branch[u] |= branch.pop(v); changed = True
                print("contract", u, v, G.number_of_nodes(), G.number_of_edges(), flush=True)
        E = list(G.edges()); rnd.shuffle(E)
        for (u, v) in E:
            H = G.copy(); H.remove_edge(u, v)
            if tw(H) >= TARGET:
                G = H; changed = True
                print("delete", u, v, G.number_of_nodes(), G.number_of_edges(), flush=True)
    json.dump({"W_nodes": sorted(name.values()), "W_edges": sorted(sorted((name[a], name[b])) for a, b in W.edges()),
               "H_edges": sorted(sorted(e) for e in G.edges()),
               "branch_sets": {h: sorted(s) for h, s in branch.items()}}, open(os.path.join(here, f"2026-12-13_0447_minor_seed{seed}.json"), "w"), indent=1)
    print("FINAL H:", G.number_of_nodes(), "vertices", G.number_of_edges(), "edges", flush=True)

if __name__ == "__main__":
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 1)
