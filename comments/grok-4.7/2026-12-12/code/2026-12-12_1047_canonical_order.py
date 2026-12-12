#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 10:47 KST.  Line-order theorem for RT01/compile.js images (checks for the 10:47 log).

For a proper 3-CNF F (three distinct variables per clause) in file order pi, compile(F^pi) is partitioned into
branch sets  K_i (clause i: 4 B vertices, z_i carrier+wires, w-wires, f-carrier a_i with the wires created from its
ports, wires of degree-1 variables of clause i) and Y_{x,t} (t-th carrier of variable x with the wires created from
its ports).  Lemma 1: every branch set is connected, |K_i|<=71, |Y_{x,t}|<=21, and the quotient graph equals
Gamma_pi:  K_i-K_{i+1};  Y_{x,t}-K(x's t-th clause), Y_{x,t}-K(x's (t+1)-th clause);  Y_{x,t}-Y_{x,t+1}.
Theorem 3 (canonical order): from a path decomposition of I(F) of width p, sorting clauses by (distinct) end bag
gives pi with a path decomposition of Gamma_pi of width <= 7p+7, lifted to compile(F^pi).
This script asserts all of it on compiled instances and reports b of the induced edge order (08:51 code).
For the random input order sigma it reports certified treewidth lower bounds on the minor Gamma_sigma."""
import os, sys, json, random, importlib.util, time
from collections import defaultdict
import networkx as nx
HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("bw", os.path.join(HERE, "2026-12-12_0851_boundary_width.py"))
bw = importlib.util.module_from_spec(spec); spec.loader.exec_module(bw)

def banded(n, m, w, rng):
    """proper 3-CNF: clause j uses 3 distinct variables from the window [s_j, s_j+w-1], s_j nondecreasing."""
    cls = []
    for j in range(m):
        s = 1 + (j * (n - w)) // max(1, m - 1)
        vs = rng.sample(range(s, s + w), 3)
        cls.append([v if rng.random() < .5 else -v for v in vs])
    return cls

def incidence(cls):
    I = nx.Graph()
    for j, c in enumerate(cls):
        I.add_node(("c", j))
        for l in c: I.add_edge(("c", j), ("x", abs(l)))
    return I

def pd_from_order(G, order):
    """path decomposition with bags  {v_i} u {earlier u with a neighbour at position >= i}; width = vs(order)."""
    pos = {v: i for i, v in enumerate(order)}
    last = {v: max([pos[v]] + [pos[u] for u in G[v]]) for v in G}
    s = {v: pos[v] for v in G}; e = {v: last[v] for v in G}
    return s, e, len(order)

def check_pd(G, s, e, T):
    bags = defaultdict(set)
    for v in s:
        assert 0 <= s[v] <= e[v] < T
    for u, v in G.edges():
        assert max(s[u], s[v]) <= min(e[u], e[v]), ("edge not covered", u, v)
    delta = defaultdict(int)
    for v in s: delta[s[v]] += 1; delta[e[v] + 1] -= 1
    cur = 0; mx = 0
    for t in range(T): cur += delta[t]; mx = max(mx, cur)
    return mx - 1  # width

def make_nice_clause_ends(s, e, T, clauses):
    """refine so that distinct clauses have distinct end indices (bags only shrink): index -> (t, k)."""
    ends = defaultdict(list)
    for c in clauses: ends[e[c]].append(c)
    # new index of (t, k): k-th copy of bag t, copies = max(1, #clauses ending at t)
    newpos = {}; cnt = 0
    for t in range(T):
        r = max(1, len(ends[t])); newpos[t] = cnt; cnt += r
    s2 = {v: newpos[s[v]] for v in s}
    e2 = {}
    for v in e:
        t = e[v]; r = max(1, len(ends[t]))
        e2[v] = newpos[t] + r - 1
    for t in range(T):
        for k, c in enumerate(sorted(ends[t])): e2[c] = newpos[t] + k
    return s2, e2, cnt

def branches(net, m):
    owners = net["owners"]; tern = net["ternary"]; nB = 4 * m
    pid = bw.port_ids(tern)
    occ = defaultdict(list)  # variable -> file indices of its clauses (in order)
    for i, c in enumerate(tern):
        for l in c: occ["x%d" % abs(l)].append(i)
    carrier_rank = defaultdict(int); br = [None] * len(owners)
    for v, o in enumerate(owners):
        if o[0] == "clause": br[v] = ("K", o[2])
        elif o[0] == "carrier":
            t = carrier_rank[o[1]]; carrier_rank[o[1]] += 1
            if o[1] == "f": br[v] = ("K", t)
            elif o[1].startswith("z"): br[v] = ("K", int(o[1][1:]))
            else: br[v] = ("Y", o[1], t)
    for v, o in enumerate(owners):
        if o[0] == "wire":
            a = o[1] // 4
            if br[a] is None: raise RuntimeError("wire anchored at wire")
            br[v] = br[a]
    return br, occ

def gamma_def(m, occ):
    G = nx.Graph()
    for i in range(m): G.add_node(("K", i))
    for i in range(m - 1): G.add_edge(("K", i), ("K", i + 1))
    for x, L in occ.items():
        d = len(L)
        for t in range(d - 1):
            G.add_edge(("Y", x, t), ("K", L[t])); G.add_edge(("Y", x, t), ("K", L[t + 1]))
            if t + 1 < d - 1: G.add_edge(("Y", x, t), ("Y", x, t + 1))
    return G

def lemma1_check(net, m):
    br, occ = branches(net, m)
    E = [(a // 4, b // 4) for a, b, s in net["edges"]]
    sets = defaultdict(list)
    for v, b in enumerate(br): sets[b].append(v)
    Gc = nx.Graph(); Gc.add_nodes_from(range(len(br))); Gc.add_edges_from(E)
    for b, vs in sets.items():
        assert nx.is_connected(Gc.subgraph(vs)), ("branch not connected", b)
    Q = nx.Graph(); Q.add_nodes_from(sets)
    for u, v in E:
        if br[u] != br[v]: Q.add_edge(br[u], br[v])
    D = gamma_def(m, occ)
    assert set(Q.nodes()) == set(D.nodes()), "node sets differ"
    qe = {frozenset(e) for e in Q.edges()}; de = {frozenset(e) for e in D.edges()}
    assert qe == de, ("quotient != Gamma", len(qe - de), len(de - qe))
    smax = max(len(v) for b, v in sets.items() if b[0] == "K"); ymax = max([len(v) for b, v in sets.items() if b[0] == "Y"] or [0])
    assert smax <= 71 and ymax <= 21, (smax, ymax)
    return br, occ, D, Gc, E, sets, smax, ymax

def canonical(cls, n):
    I = incidence(cls)
    key = lambda v: (v[1], 0) if v[0] == "x" else (max(abs(l) for l in cls[v[1]]), 1)
    order = sorted(I.nodes(), key=key)
    s, e, T = pd_from_order(I, order)
    p = check_pd(I, s, e, T)
    C = [("c", j) for j in range(len(cls))]
    s, e, T = make_nice_clause_ends(s, e, T, C)
    assert check_pd(I, s, e, T) == p
    assert len({e[c] for c in C}) == len(C)
    pi = sorted(range(len(cls)), key=lambda j: e[("c", j)])  # file index i holds source clause pi[i]
    return I, s, e, T, p, pi

def gamma_pd(cls, pi, s, e, T, occ):
    """the decomposition of the proof of Theorem 3, on Gamma_pi (file indices)."""
    m = len(pi); ce = [e[("c", pi[i])] for i in range(m)]; cs = [s[("c", pi[i])] for i in range(m)]
    assert all(ce[i] < ce[i + 1] for i in range(m - 1))
    S = {}; Ee = {}
    for i in range(m):
        S[("K", i)] = cs[i]; Ee[("K", i)] = ce[i + 1] if i < m - 1 else ce[i]
    for x, L in occ.items():
        for t in range(len(L) - 1):
            S[("Y", x, t)] = ce[L[t]]; Ee[("Y", x, t)] = ce[L[t + 1]]
    return S, Ee

def run(name, cls, n, rng, lb_shuffled=True):
    t0 = time.time(); m = len(cls)
    I, s, e, T, p, pi = canonical(cls, n)
    sigma = list(range(m)); rng.shuffle(sigma)
    nets = bw.compile_many([bw.dimacs(n, [cls[j] for j in pi]), bw.dimacs(n, [cls[j] for j in sigma])])
    out = dict(name=name, n=n, m=m, pw_I_upper=p)
    # canonical order
    br, occ, D, Gc, E, sets, smax, ymax = lemma1_check(nets[0], m)
    S, Ee = gamma_pd(cls, pi, s, e, T, occ)
    wG = check_pd(D, S, Ee, T); assert wG <= 7 * p + 7, (wG, p)
    Sc = {v: S[br[v]] for v in range(len(br))}; Ec = {v: Ee[br[v]] for v in range(len(br))}
    wC = check_pd(Gc, Sc, Ec, T); assert wC + 1 <= 71 * (wG + 1)
    vord = sorted(range(len(br)), key=lambda v: (Sc[v], Ec[v], v))
    vs = bw.vsep({v: list(Gc[v]) for v in Gc}, vord); assert vs <= wC
    eo = bw.edge_order_from_vertex_order(E, vord); b, _ = bw.boundary(E, eo); bw.thm1_pathdec_check(E, eo, b)
    out.update(V=len(br), max_K=smax, max_Y=ymax, width_Gamma_pi=wG, bound_7p7=7 * p + 7, width_compile_pi=wC,
               vs_compile_pi=vs, b_canonical=b, b_bound=4 * (vs + 1))
    # shuffled order: certified lower bounds via the minor Gamma_sigma (and I(F))
    br2, occ2, D2, Gc2, E2, sets2, _, _ = lemma1_check(nets[1], m)
    if lb_shuffled:
        lb = max(bw.mmw({v: set(D2[v]) for v in D2}), bw.spectral_tw_lb(D2))
        out.update(tw_Gamma_sigma_lb=lb, b_sigma_lb=max(0, (lb - 1 + 1) // 2) if lb >= 1 else 0)
        go = bw.greedy_order({v: list(Gc2[v]) for v in Gc2}, 0)
        eo2 = bw.edge_order_from_vertex_order(E2, go); b2, _ = bw.boundary(E2, eo2)
        out.update(b_sigma_greedy_upper=b2)
    out["sec"] = round(time.time() - t0, 1)
    print(json.dumps(out), flush=True)
    return out

if __name__ == "__main__":
    rng = random.Random(20261212)
    PART = sys.argv[1] if len(sys.argv) > 1 else "all"
    if PART in ("all", "a"):
        for n in [64, 256, 1024]:
            run("chain", bw.chain_cnf(n), n, rng)
        run("banded_w6", banded(100, 150, 6, rng), 100, rng)
    if PART in ("all", "b"):
        rng = random.Random(202612121)
        for (n, m, w) in [(200, 300, 6), (200, 300, 12), (400, 600, 8)]:
            run("banded_w%d" % w, banded(n, m, w, rng), n, rng)
    # random 3-CNF control (every order has b* = Theta(n) w.h.p. by 08:51); canonical order still valid
    for n in [60, 120]:
        run("rand3cnf_r4.26", bw.rand3cnf(n, int(4.26 * n), rng), n, rng, lb_shuffled=False)
