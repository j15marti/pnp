#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 08:51 KST.  Boundary width of RT01/compile.js STRICT-EB4-v1 instances.

Edge-CNF of an EB4 network G: one Boolean variable per edge; each vertex contributes clauses on its
4 incident edges (E4: equality up to signs, B4: exactly two true).  Its primal graph is the line graph
L(G).  For an edge order, the boundary at cut i (preprints.org 202612.0693, Prop. 1) is
B_i = {assigned edges that share a vertex with an unassigned edge};  b(order) = max_i |B_i|.

Outputs per instance:
  b_file  : b of the compile.js file order of edges
  b_best  : min b over edge orders induced by vertex orders (BFS, reverse Cuthill-McKee, and
            clause-layout orders: identity / I(F')-greedy / explicit interleave) -> upper bound on b*
  pwub    : vertex separation of the best vertex order (= width of a path decomposition, upper bound on pw(G))
  mmwG    : minor-min-width lower bound on tw(G)          -> b* >= (mmwG-1)/2   (Theorem 1)
  twI_lb  : max(minor-min-width, spectral bound on k-cores) lower bound on tw(I(F'))
            -> b* >= (tw(I(F'))-1)/2 by Theorems 1-2;  twI_ub: networkx min-fill-in upper bound
Checks (assertions): Theorem-1 path decomposition built from every order is valid with width <= 2b+1;
Theorem-2 branch sets are disjoint, connected and realise every incidence of I(F') plus the hub f.
"""
import json, random, subprocess, sys, os
from collections import defaultdict, deque
import networkx as nx

HERE = os.path.dirname(os.path.abspath(__file__))

def compile_many(insts):
    r = subprocess.run(["node", os.path.join(HERE, "2026-12-12_0851_compile_driver.js")],
                       input=json.dumps(insts), capture_output=True, text=True, check=True)
    return json.loads(r.stdout)

def dimacs(nv, cls):
    return {"nvars": nv, "dimacs": f"p cnf {nv} {len(cls)}\n" + "".join(" ".join(map(str, c)) + " 0\n" for c in cls)}

def rand3cnf(n, m, rng):
    cls = []
    for _ in range(m):
        vs = rng.sample(range(1, n + 1), 3)
        cls.append([v if rng.random() < .5 else -v for v in vs])
    return cls

def ineq_cnf(n, u, v):  # 05:45 family: satisfiable iff u != v
    cl = []
    for j in range(n):
        w, d = j + 1, n + j + 1
        l1 = -w if u[j] == "1" else w; l2 = -w if v[j] == "1" else w
        cl += [[-d, l1, l2], [-d, -l1, -l2]]
    cl.append([n + j + 1 for j in range(n)])
    return cl

def chain_cnf(n):
    return [[i, -(i + 1), i + 2] for i in range(1, n - 1)]

def boundary(edges, order):
    """b(order) and the per-cut boundary sizes; edges: list of (u,v); order: list of edge indices."""
    rem = defaultdict(int)
    for u, v in edges:
        rem[u] += 1; rem[v] += 1
    inc = defaultdict(list)
    assigned = [False] * len(edges); isb = [False] * len(edges); cnt = 0; prof = []
    for e in order:
        u, v = edges[e]; assigned[e] = True
        rem[u] -= 1; rem[v] -= 1
        inc[u].append(e); inc[v].append(e)
        if rem[u] > 0 or rem[v] > 0:
            isb[e] = True; cnt += 1
        for x in (u, v):
            if rem[x] == 0:
                for f in inc[x]:
                    a, b = edges[f]
                    if isb[f] and rem[a] == 0 and rem[b] == 0:
                        isb[f] = False; cnt -= 1
        prof.append(cnt)
    return max(prof[:-1]) if len(prof) > 1 else 0, prof

def thm1_pathdec_check(edges, order, b):
    """Bags X_i = {v : f(v) <= i <= l(v)} (positions of first/last incident edge). Check validity, width<=2b+1."""
    pos = {e: i for i, e in enumerate(order)}
    f = {}; l = {}
    for e, (u, v) in enumerate(edges):
        for x in (u, v):
            f[x] = min(f.get(x, 1 << 60), pos[e]); l[x] = max(l.get(x, -1), pos[e])
    # bag sizes via sweep
    delta = defaultdict(int)
    for x in f:
        delta[f[x]] += 1; delta[l[x] + 1] -= 1
    cur = 0; width = -1
    for i in range(len(order)):
        cur += delta[i]; width = max(width, cur - 1)
    # every edge e_i lies in bag i (both endpoints have f<=i<=l) -- true by construction; bags contiguous by definition
    assert width <= 2 * b + 1, (width, b)
    return width

def edge_order_from_vertex_order(edges, vord):
    p = {v: i for i, v in enumerate(vord)}
    return sorted(range(len(edges)), key=lambda e: (max(p[edges[e][0]], p[edges[e][1]]), min(p[edges[e][0]], p[edges[e][1]])))

def vsep(Gx, vord):
    p = {v: i for i, v in enumerate(vord)}
    last = {v: max([p[v]] + [p[w] for w in Gx[v]]) for v in Gx}
    delta = defaultdict(int)
    for v in Gx:
        if last[v] > p[v]:
            delta[p[v]] += 1; delta[last[v]] -= 1
    cur = 0; best = 0
    for i in range(len(vord)):
        cur += delta[i]; best = max(best, cur)
    return best

def greedy_order(Gx, start):
    """Greedy vertex-separation heuristic: repeatedly add the frontier vertex minimising the new frontier size."""
    placed = set(); front = set(); order = []
    unplaced_nb = {v: len(Gx[v]) for v in Gx}
    cand = {start}
    while len(order) < len(Gx):
        if not cand:
            cand = {next(v for v in Gx if v not in placed)}
        def score(v):
            # change in |boundary| = #new neighbours that become frontier members - #frontier vertices closed
            closes = sum(1 for w in Gx[v] if w in front and unplaced_nb[w] == 1)
            stays = 1 if unplaced_nb[v] - sum(1 for w in Gx[v] if w in placed) > 0 else 0
            return (stays - closes, -sum(1 for w in Gx[v] if w in placed))
        v = min(cand, key=score)
        cand.discard(v); placed.add(v); order.append(v)
        for w in Gx[v]:
            unplaced_nb[w] -= 1
            if w not in placed:
                cand.add(w)
        unplaced_nb[v] = sum(1 for w in Gx[v] if w not in placed)
        if unplaced_nb[v] > 0: front.add(v)
        for w in list(front):
            if unplaced_nb[w] == 0: front.discard(w)
    return order

def mmw(Gx):
    """Minor-min-width lower bound on treewidth (Gogate-Dechter)."""
    H = {v: set(Gx[v]) for v in Gx}; lb = 0
    while len(H) > 1:
        v = min(H, key=lambda x: len(H[x]))
        lb = max(lb, len(H[v]))
        if not H[v]:
            del H[v]; continue
        w = min(H[v], key=lambda x: len(H[x]))
        for x in H[v]:
            if x != w:
                H[x].discard(v); H[x].add(w); H[w].add(x)
        H[w].discard(v); del H[v]
    return lb

def port_ids(tern):
    """id of every B-vertex port, reconstructing compile.js's occurrence lists."""
    ids = {}; vid = 0
    for i, (a, b, c) in enumerate(tern):
        L = lambda x: "x" + str(abs(x))
        T = [[L(a), L(b), "z%d" % i], ["z%d" % i, L(c), "f"]]
        for j in range(2):
            for k in range(2):
                for r in range(3): ids[(vid, r)] = T[j][r]
                ids[(vid, 3)] = "w%d_%d" % (i, j)
                vid += 1
    return ids

def thm2_minor_check(net):
    types, owners, tern = net["types"], net["owners"], net["ternary"]
    nB = 4 * len(tern)
    assert all(types[v] == "B" for v in range(nB)) and all(t == "E" for t in types[nB:])
    pid = port_ids(tern)
    def group_of_port(p):
        v, r = divmod(p, 4)
        if v < nB: return pid[(v, r)]
        o = owners[v]; assert o[0] == "carrier"; return o[1]
    def node_of_group(g, clause_of_B=None):
        if g.startswith("x"): return ("var", int(g[1:]))
        if g == "f": return ("hub",)
        if g.startswith("z"): return ("cl", int(g[1:]))
        return ("cl", int(g[1:].split("_")[0]))
    branch = []
    for v, o in enumerate(owners):
        if o[0] == "clause": branch.append(("cl", o[2]))
        elif o[0] == "carrier": branch.append(node_of_group(o[1]))
        else: branch.append(node_of_group(group_of_port(o[1])))
    G = nx.Graph(); G.add_nodes_from(range(len(types)))
    G.add_edges_from((a // 4, b // 4) for a, b, s in net["edges"])
    sets = defaultdict(list)
    for v, bnode in enumerate(branch): sets[bnode].append(v)
    for bnode, vs in sets.items():
        assert nx.is_connected(G.subgraph(vs)), bnode
    M = nx.Graph()
    for a, b in G.edges():
        if branch[a] != branch[b]: M.add_edge(branch[a], branch[b])
    I = nx.Graph()
    for i, c in enumerate(tern):
        for x in c: I.add_edge(("var", abs(x)), ("cl", i))
        I.add_edge(("hub",), ("cl", i))
    for e in I.edges(): assert M.has_edge(*e), e
    Iplain = I.copy(); Iplain.remove_node(("hub",))
    return Iplain


def anchors(net):
    """clause anchors of each vertex: B -> its clause; wire -> clause of its B endpoint (or carrier);
    carrier -> clauses of the B ports it serves."""
    types, owners = net["types"], net["owners"]
    nB = 4 * len(net["ternary"])
    port_vertex = lambda p: p // 4
    anc = [None] * len(types)
    for v in range(nB): anc[v] = {owners[v][2]}
    carr = defaultdict(set)
    for v, o in enumerate(owners):
        if o[0] == "wire":
            a, b = port_vertex(o[1]), port_vertex(o[2])
            if b < nB and a >= nB: carr[a].add(owners[b][2])
            if a < nB and b >= nB: carr[b].add(owners[a][2])
    for v, o in enumerate(owners):
        if o[0] == "carrier": anc[v] = carr[v] if carr[v] else None
    return anc

def clause_layout(net, cpos):
    owners = net["owners"]; nB = 4 * len(net["ternary"])
    anc = anchors(net)
    key = [None] * len(owners)
    for v in range(len(owners)):
        if anc[v]: key[v] = min(cpos[c] for c in anc[v])
    for v, o in enumerate(owners):
        if o[0] == "wire":
            a, b = o[1] // 4, o[2] // 4
            ka = min(cpos[c] for c in anc[a]) if anc[a] else 0
            kb = min(cpos[c] for c in anc[b]) if anc[b] else 0
            key[v] = max(ka, kb)
    for v in range(len(owners)):
        if key[v] is None: key[v] = 0
    return sorted(range(len(owners)), key=lambda v: (key[v], 0 if owners[v][0] != "wire" else 1, v))

def ineq_interleave(nt, n):
    order = []; placed = set()
    for j in range(n):
        order += [2 * j, 2 * j + 1]
        t = min(max(0, j - 1), n - 3)
        if 2 * n + t < nt and t not in placed:
            placed.add(t); order.append(2 * n + t)
    order += [c for c in range(nt) if c not in order]
    return order

def spectral_tw_lb(I):
    """tw(H) >= lambda2*n/(9*Delta+lambda2) - 1 for every subgraph H (proof in the log); maximise over k-cores."""
    import numpy as np, scipy.sparse.linalg as sla
    best = 0
    for k in range(2, 8):
        H = nx.k_core(I, k)
        if H.number_of_nodes() < 20 or not nx.is_connected(H): continue
        L = nx.laplacian_matrix(H).astype(float)
        vals = sla.eigsh(L, k=2, sigma=-1e-3, which="LM", return_eigenvectors=False)
        lam2 = sorted(vals)[1]; n = H.number_of_nodes(); D = max(d for _, d in H.degree())
        best = max(best, int(np.ceil(lam2 * n / (9 * D + lam2) - 1 - 1e-9)))
    return best

def analyse(name, net, n_ineq=None):
    edges = [(a // 4, b // 4) for a, b, s in net["edges"]]
    Gx = defaultdict(set)
    for u, v in edges: Gx[u].add(v); Gx[v].add(u)
    V, m = len(Gx), len(edges)
    bf, _ = boundary(edges, list(range(m))); thm1_pathdec_check(edges, list(range(m)), bf)
    G = nx.Graph(); G.add_edges_from(edges)
    nt = len(net["ternary"])
    I = thm2_minor_check(net)
    vorders = {"bfs": list(nx.bfs_tree(G, 0)), "rcm": list(nx.utils.reverse_cuthill_mckee_ordering(G))}
    vorders["cl-id"] = clause_layout(net, {c: c for c in range(nt)})
    go = greedy_order({v: set(I[v]) for v in I}, ("cl", 0))
    cl = [x[1] for x in go if x[0] == "cl"]
    vorders["cl-greedyI"] = clause_layout(net, {c: i for i, c in enumerate(cl)})
    if n_ineq:
        vorders["cl-interleave"] = clause_layout(net, {c: i for i, c in enumerate(ineq_interleave(nt, n_ineq))})
    best = None; allb = {}
    for k, vo in vorders.items():
        eo = edge_order_from_vertex_order(edges, vo)
        b, _ = boundary(edges, eo); thm1_pathdec_check(edges, eo, b)
        vs = vsep(Gx, vo); allb[k] = b
        assert b <= 4 * (vs + 1), (b, vs)       # Theorem 1 upper-bound direction, checked
        if best is None or b < best[0]: best = (b, vs, k)
    lbG = mmw({v: set(Gx[v]) for v in Gx})
    twI_lb = max(mmw({v: set(I[v]) for v in I}), spectral_tw_lb(I))
    twI_ub = nx.algorithms.approximation.treewidth_min_fill_in(I)[0] if I.number_of_nodes() <= 1500 else -1
    N = 8 * (len(json.dumps({"format": "STRICT-EB4-v1", "types": net["types"], "edges": net["edges"]}, separators=(",", ":"))) + 1)
    return dict(name=name, V=V, E=m, N_bits=N, b_file=bf, b_best=best[0], via=best[2], pwub=best[1],
                mmwG=lbG, twI_lb=twI_lb, b_lb=max(0, -(-(max(lbG, twI_lb) - 1) // 2)), twI_ub=twI_ub, allb=allb)

def main():
    rng = random.Random(20261212)
    jobs = []
    for n in [8, 16, 32, 64, 128, 256]:
        jobs.append(("ineq n=%d u=v" % n, dimacs(2 * n, ineq_cnf(n, "0" * n, "0" * n)), n))
        u = "".join(rng.choice("01") for _ in range(n))
        jobs.append(("ineq n=%d u!=v" % n, dimacs(2 * n, ineq_cnf(n, u, u[:-1] + ("1" if u[-1] == "0" else "0"))), n))
    for n in [16, 64, 256, 1024]:
        jobs.append(("chain n=%d" % n, dimacs(n, chain_cnf(n)), None))
    for n in [20, 40, 80, 160, 320]:
        for s in range(2):
            jobs.append(("rand3 n=%d m=%d s%d" % (n, round(4.26 * n), s), dimacs(n, rand3cnf(n, round(4.26 * n), rng)), None))
    nets = compile_many([j[1] for j in jobs])
    hdr = "%-24s %6s %6s %9s %6s %6s %-13s %5s %4s %6s %6s %6s" % ("instance", "V", "E", "N_bits", "b_file", "b_best", "via", "pwub", "mmwG", "twI_lb", "b_lb", "twI_ub")
    print(hdr)
    rows = []
    for (name, _, nq), net in zip(jobs, nets):
        r = analyse(name, net, nq); rows.append(r)
        print("%-24s %6d %6d %9d %6d %6d %-13s %5d %4d %6d %6d %6d   %s" % (r["name"], r["V"], r["E"], r["N_bits"], r["b_file"], r["b_best"], r["via"], r["pwub"], r["mmwG"], r["twI_lb"], r["b_lb"], r["twI_ub"], json.dumps(r["allb"])))
        sys.stdout.flush()
    print("all Theorem-1 path-decomposition checks, b <= 4(vs+1) checks and Theorem-2 minor checks passed on %d instances" % len(rows))

if __name__ == "__main__":
    main()
