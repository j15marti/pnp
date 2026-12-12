#!/usr/bin/env python3
"""Grok 4.7, 2026-12-13 03:46 KST.  Exact treewidth of interior column windows W_{k,m} of Gamma_pi(S_{k,L})
(snake torus, row-snake order) with Tamaki's PACE-2017 Track-A exact solver (positive-instance-driven DP,
github.com/TCS-Meiji/PACE2017-TrackA), plus an independent check of the returned tree decomposition
(vertex cover, edge cover, running-intersection / connectivity, tree-ness, width).
Graph builder/window: imported from code/2026-12-13_0318_tw_snake_sat.py (committed at 6b1cfb69).
Usage: python3 2026-12-13_0346_tw_pace.py k m [timeout_s]
"""
import sys, time, subprocess, os
import networkx as nx
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util as _iu
_sp = _iu.spec_from_file_location("t0318", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2026-12-13_0318_tw_snake_sat.py"))
_m = _iu.module_from_spec(_sp); _sp.loader.exec_module(_m); window = _m.window  # committed 03:18 builder

SOLVER = os.environ.get("PACE_DIR", "../PACE2017-TrackA")

def to_gr(G):
    V = sorted(G, key=str); idx = {v: i + 1 for i, v in enumerate(V)}
    lines = [f"p tw {len(V)} {G.number_of_edges()}"] + [f"{idx[u]} {idx[v]}" for u, v in G.edges()]
    return "\n".join(lines) + "\n", idx

def check_td(G, idx, td):
    bags, T = {}, nx.Graph(); width = None
    for ln in td.splitlines():
        p = ln.split()
        if not p or p[0] == 'c': continue
        if p[0] == 's': width = int(p[3]) - 1; nb = int(p[2]); T.add_nodes_from(range(1, nb + 1)); continue
        if p[0] == 'b': bags[int(p[1])] = set(map(int, p[2:])); continue
        T.add_edge(int(p[0]), int(p[1]))
    assert nx.is_tree(T), "decomposition is not a tree"
    n = len(idx); assert set().union(*bags.values()) == set(range(1, n + 1)), "vertex not covered"
    for u, v in G.edges():
        assert any(idx[u] in B and idx[v] in B for B in bags.values()), "edge not covered"
    for x in range(1, n + 1):
        assert nx.is_connected(T.subgraph([b for b, B in bags.items() if x in B])), "bags of a vertex disconnected"
    w = max(len(B) for B in bags.values()) - 1; assert w == width
    return w

if __name__ == "__main__":
    k, m = int(sys.argv[1]), int(sys.argv[2]); to = int(sys.argv[3]) if len(sys.argv) > 3 else 1200
    L = 20 * k + m + 10; c0 = (L - m) // 2
    G = window(k, L, c0, m); gr, idx = to_gr(G); t = time.time()
    r = subprocess.run(["java", "-Xmx8g", "-Xss64m", "-cp", SOLVER, "tw.exact.MainDecomposer"],
                       input=gr, capture_output=True, text=True, timeout=to)
    w = check_td(G, idx, r.stdout)
    print(f"k={k} m={m} |V|={G.number_of_nodes()} |E|={G.number_of_edges()} PACE-exact tw={w} "
          f"(TD validated) 4k-4={4*k-4} time={time.time()-t:.1f}s", flush=True)
