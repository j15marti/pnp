#!/usr/bin/env python3
"""FHD-BIP-1 checker (Grok 4.7, 2026-12-05 10:01 KST).
Exact weighted energy on comparison forests where every local pair graph H_v is
bipartite (or has a small odd cycle transversal) via the FHD-3 message DP with the
local ternary minimisation solved by an s-t min cut of a submodular pseudo-Boolean
energy (flip one bipartition side).  Compared against exhaustive numerical brute force
and against FHD-3's 3^Delta local enumeration.  Seeded, deterministic."""
import random, itertools, networkx as nx
INF = float('inf'); BIG = 10**9
L, E, R = 0, 1, 2

def violated(cl, lab):  # cl=(v,b,c,sgn,w); lab: neighbour->label relative to v
    _, b, c, s, _ = cl
    if s == '+': return lab[b] != L and lab[c] != L   # v>b or v>c fails
    return lab[b] != R and lab[c] != R                # v<b or v<c fails

def local_enum(nbrs, fixed, unary, cls):
    free = [u for u in nbrs if u not in fixed]; best = INF
    for t in itertools.product((L, E, R), repeat=len(free)):
        lab = dict(fixed); lab.update(zip(free, t))
        val = sum(unary[u][lab[u]] for u in free)
        if val >= INF: continue
        val += sum(cl[4] for cl in cls if violated(cl, lab))
        best = min(best, val)
    return best

def bipartition(free, cls, fixed):
    H = nx.Graph(); H.add_nodes_from(free)
    for (_, b, c, _, _) in cls:
        if b != c and b not in fixed and c not in fixed: H.add_edge(b, c)
    return H

def mincut_local(free, fixed, unary, cls, side):
    """side[u]=0 unflipped, 1 flipped. Variables p_u=[lab!=L], q_u=[lab==R];
    flipped u uses p'=1-p, q'=1-q. Returns exact min of local energy (asserts submodular)."""
    const = 0.0; lin = {}; pair = {}
    def add_lin(x, c): lin[x] = lin.get(x, 0) + c
    def add_pair(x, y, A, B, C, D):  # theta(00)=A,(01)=B,(10)=C,(11)=D
        nonlocal const
        assert B + C >= A + D - 1e-9, 'not submodular'
        const += A; add_lin(x, C - A); add_lin(y, D - C)
        k = B + C - A - D
        if k: pair[(x, y)] = pair.get((x, y), 0) + k   # k*(1-x)*y
    def lab_of(u, pv, qv):  # pv,qv are the (possibly flipped) variable values
        p, q = (pv, qv) if side[u] == 0 else (1 - pv, 1 - qv)
        if q and not p: return None
        return R if q else (E if p else L)
    def cost(u, pv, qv):
        l = lab_of(u, pv, qv)
        if l is None: return 4 * BIG
        return min(unary[u][l], BIG)
    for u in free:
        add_pair(('p', u), ('q', u), cost(u, 0, 0), cost(u, 0, 1), cost(u, 1, 0), cost(u, 1, 1))
    for cl in cls:
        _, b, c, s, w = cl
        alts = [b, c]
        # evaluate the clause as a function of free alternatives
        fr = sorted({x for x in alts if x not in fixed}, key=str)
        if not fr:
            if violated(cl, fixed): const += w
            continue
        var = 'p' if s == '+' else 'q'
        def viol_given(assign):  # assign: free u -> label
            lab = dict(fixed); lab.update(assign); return violated(cl, lab)
        if len(fr) == 1:
            u = fr[0]
            # clause depends on u only through its relevant original bit (p for '+', q for '-')
            vals = [0, 0]
            for bit in (0, 1):
                o = bit ^ side[u]
                reps = [l for l in (L, E, R) if ((int(l != L) if var == 'p' else int(l == R)) == o)]
                vs = {viol_given({u: l}) for l in reps}
                assert len(vs) == 1
                vals[bit] = vs.pop() * w
            add_lin((var, u), vals[1] - vals[0]); const += vals[0]
        else:
            b, c = fr
            th = {}
            for bb in (0, 1):
                for cc in (0, 1):
                    # violated iff both relevant original bits are "bad"
                    ob = bb ^ side[b]; oc = cc ^ side[c]
                    bad = (lambda o: o == 1) if var == 'p' else (lambda o: o == 0)
                    th[(bb, cc)] = w if (bad(ob) and bad(oc)) else 0
            add_pair((var, b), (var, c), th[(0, 0)], th[(0, 1)], th[(1, 0)], th[(1, 1)])
    G = nx.DiGraph(); G.add_node('s'); G.add_node('t')
    for x, c in lin.items():
        if c > 0: G.add_edge('s', x, capacity=c)
        elif c < 0: const += c; G.add_edge(x, 't', capacity=-c)
    for (x, y), k in pair.items():
        if G.has_edge(x, y): G[x][y]['capacity'] += k
        else: G.add_edge(x, y, capacity=k)
    cut, (S, T) = nx.minimum_cut(G, 's', 't')
    val = const + cut
    # decode and re-evaluate
    lab = dict(fixed); tot = 0
    for u in free:
        pv = int(('p', u) in T); qv = int(('q', u) in T)
        l = lab_of(u, pv, qv)
        if l is None: return INF if val >= BIG / 2 else (_ for _ in ()).throw(AssertionError('bad decode'))
        lab[u] = l; tot += unary[u][l]
    if tot >= INF or val >= BIG / 2: return INF
    tot += sum(cl[4] for cl in cls if violated(cl, lab))
    assert abs(tot - val) < 1e-6, (tot, val)
    return val

def oct_min(H):
    nodes = list(H.nodes())
    for t in range(len(nodes) + 1):
        for Sset in itertools.combinations(nodes, t):
            if nx.is_bipartite(H.subgraph(set(nodes) - set(Sset))): return list(Sset)

def local_mincut(nbrs, fixed, unary, cls, stats):
    free = [u for u in nbrs if u not in fixed]
    H = bipartition(free, cls, fixed)
    O = oct_min(H); stats['oct'] = max(stats['oct'], len(O)); best = INF
    for t in itertools.product((L, E, R), repeat=len(O)):
        if any(unary[u][l] >= INF for u, l in zip(O, t)): continue
        fx = dict(fixed); fx.update(zip(O, t)); rest = [u for u in free if u not in O]
        H2 = H.subgraph(rest); col = nx.bipartite.color(H2) if rest else {}
        side = {u: col.get(u, 0) for u in rest}
        v = mincut_local(rest, fx, unary, cls, side)
        if v < INF: v += sum(unary[u][l] for u, l in zip(O, t))
        best = min(best, v); stats['cuts'] += 1
    return best

def energy_dp(n, edges, clauses, X, local, stats):
    adj = {v: set() for v in range(n)}
    for a, b in edges: adj[a].add(b); adj[b].add(a)
    piv = {v: [cl for cl in clauses if cl[0] == v] for v in range(n)}
    seen = set(); total = 0
    for root in range(n):
        if root in seen: continue
        order, par, st = [], {root: None}, [root]; seen.add(root)
        while st:
            v = st.pop(); order.append(v)
            for u in adj[v]:
                if u not in seen: seen.add(u); par[u] = v; st.append(u)
        F = {}
        for v in reversed(order):
            ch = [u for u in adj[v] if par.get(u) == v]
            msg = {}
            for u in ch:
                pre = [INF] * (X + 2); suf = [INF] * (X + 2)
                for a in range(1, X + 1): pre[a] = min(pre[a - 1], F[u][(a - 1, +1)] if a > 1 else INF)
                for a in range(X, 0, -1): suf[a] = min(suf[a + 1], F[u][(a + 1, -1)] if a < X else INF)
                msg[u] = {a: [pre[a], F[u][(a, 0)], suf[a]] for a in range(1, X + 1)}
            rs = (-1, 0, 1) if par[v] is not None else (None,)
            F[v] = {}
            for a in range(1, X + 1):
                unary = {u: msg[u][a] for u in ch}
                for r in rs:
                    fixed = {} if r is None else {par[v]: {-1: L, 0: E, 1: R}[r]}
                    F[v][(a, r)] = local(list(adj[v]), fixed, unary, piv[v], stats) if r is not None or True else 0
        total += min(F[root][(a, None)] for a in range(1, X + 1))
    return total

def brute(n, clauses, X):
    best = INF
    for val in itertools.product(range(1, X + 1), repeat=n):
        e = 0
        for (v, b, c, s, w) in clauses:
            ok = (val[v] > val[b] or val[v] > val[c]) if s == '+' else (val[v] < val[b] or val[v] < val[c])
            if not ok: e += w
        best = min(best, e)
    return best

def rand_instance(rng, n, bip_only):
    edges = [(v, rng.randrange(v)) for v in range(1, n) if rng.random() < 0.9]
    adj = {v: set() for v in range(n)}
    for a, b in edges: adj[a].add(b); adj[b].add(a)
    clauses = []
    for v in range(n):
        nb = sorted(adj[v])
        if not nb: continue
        cand = [(b, c) for b in nb for c in nb if b <= c]
        rng.shuffle(cand)
        for (b, c) in cand[:rng.randrange(0, 2 * len(nb) + 2)]:
            clauses.append((v, b, c, rng.choice('+-'), rng.randrange(1, 18)))
    if bip_only:  # drop clauses until every H_v (ignoring parent issues) is bipartite
        keep = []
        for cl in clauses:
            H = nx.Graph()
            for (v, b, c, _, _) in keep + [cl]:
                if v == cl[0] and b != c: H.add_edge(b, c)
            if nx.is_bipartite(H): keep.append(cl)
        clauses = keep
    # ensure every comparison-graph edge is used by some clause or leave it (harmless)
    return edges, clauses

def main():
    rng = random.Random(20261205)
    stats = {'oct': 0, 'cuts': 0}; inst = 0; brute_calls = 0; dummy = {'oct': 0, 'cuts': 0}
    for trial in range(1500):
        n = rng.randrange(2, 9); X = rng.randrange(1, 5 if n <= 6 else 4)
        edges, clauses = rand_instance(rng, n, bip_only=(trial % 2 == 0))
        e1 = energy_dp(n, edges, clauses, X, local_mincut, stats)
        e2 = energy_dp(n, edges, clauses, X, lambda nb, fx, un, cl, st: local_enum(nb, fx, un, cl), dummy)
        e3 = brute(n, clauses, X); brute_calls += X ** n
        assert e1 == e2 == e3, (trial, e1, e2, e3, edges, clauses, X)
        inst += 1
    # FHD-2 star controls: J bipartite -> OCT 0, energy = |E| - MaxCut = 0 at x>=3
    star = 0; staroct = 0
    for r in range(80):
        k = rng.randrange(2, 7); J = [(i, j) for i in range(1, k + 1) for j in range(i + 1, k + 1) if rng.random() < 0.6]
        cls = []
        for (i, j) in J: cls += [(0, i, j, '+', 1), (0, i, j, '-', 1)]
        X = 3; st = {'oct': 0, 'cuts': 0}
        e1 = energy_dp(k + 1, [(0, i) for i in range(1, k + 1)], cls, X, local_mincut, st)
        e3 = brute(k + 1, cls, X)
        Jg = nx.Graph(); Jg.add_nodes_from(range(1, k + 1)); Jg.add_edges_from(J)
        mc = max(sum((a in S) != (b in S) for a, b in J) for t in range(k + 1) for S in map(set, itertools.combinations(range(1, k + 1), t)))
        assert e1 == e3 == len(J) - mc
        if nx.is_bipartite(Jg): assert e1 == 0 and st['oct'] == 0
        star += 1; staroct = max(staroct, st['oct'])
    print(f'{inst} random forest instances (half bipartite-local, half general w/ OCT enumeration), '
          f'{brute_calls} brute numerical assignments, {stats["cuts"]} local min-cut solves, max local OCT {stats["oct"]}; '
          f'{star} FHD-2 star controls (energy=|E|-MaxCut, OCT 0 => energy 0, max star OCT {staroct}); zero discrepancies')

if __name__ == '__main__': main()
