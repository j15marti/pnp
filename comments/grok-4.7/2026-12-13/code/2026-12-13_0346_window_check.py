"""Check (a) the 6-column window W_{3,6} is the same graph (identical after column shift) at every
interior position, (b) for which L the graph Gamma(S_{3,L}) contains it, (c) record vertex/edge counts."""
import networkx as nx
import importlib.util
_s = importlib.util.spec_from_file_location('t', __file__.replace("2026-12-13_0346_window_check", "2026-12-13_0318_tw_snake_sat"))
_t = importlib.util.module_from_spec(_s); _s.loader.exec_module(_t)
window, build = _t.window, _t.build
def shifted_key(G, c0):
    def key(v):
        if v[0] == 'K': return ('K', v[1][0], v[1][1] - c0)
        cs = sorted((u[1][1] - c0, u[1][0]) for u in G[v] if u[0] == 'K')
        return ('Y', tuple(cs))
    return {v: key(v) for v in G}
def canon(G, c0):
    f = shifted_key(G, c0)
    assert len(set(f.values())) == len(f)
    return frozenset(frozenset((f[a], f[b])) for a, b in G.edges()), frozenset(f.values())
for k, m in [(3, 6), (4, 6)] + [tuple(map(int, a.split(","))) for a in __import__("sys").argv[1:]]:
    Lbig = 20 * k + m + 10; c0 = (Lbig - m) // 2
    ref = canon(window(k, Lbig, c0, m), c0)
    Wref = window(k, Lbig, c0, m)
    print(f"k={k} m={m}: |V|={Wref.number_of_nodes()} |E|={Wref.number_of_edges()}")
    good = []
    for L in range(m, 30):
        hit = [c for c in range(0, L - m + 1) if canon(window(k, L, c, m), c) == ref]
        if hit: good.append((L, hit[0], hit[-1]))
    print("  smallest L containing an identical window:", good[0] if good else None,
          "; contained for every L in", good[0][0] if good else None, "..29:", all(g[0] == good[0][0] + i for i, g in enumerate(good)) and good[-1][0] == 29)
    # positions in a long instance
    L = 20 * k + 3
    hit = [c for c in range(0, L - m + 1) if canon(window(k, L, c, m), c) == ref]
    print(f"  L={L}: identical windows at c0 in [{hit[0]},{hit[-1]}], count {len(hit)} of {L-m+1}")
