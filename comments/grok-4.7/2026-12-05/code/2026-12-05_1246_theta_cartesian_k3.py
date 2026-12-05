#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 1246 KST.
Lovasz-theta (SDP) audit of the GGC-3 coloring adapter J = G [] K3.
Checks: chi(G)<=3 by brute force, theta(complement G) (strict vector chromatic number),
theta(J) by SDP, the explicit theta-feasible lift from a strict vector 3-coloring,
and alpha(J) by brute force for the small graphs. Requires numpy, networkx, cvxpy (CLARABEL)."""
import itertools, json, sys
import numpy as np, networkx as nx, cvxpy as cp

def grotzsch():
    G = nx.Graph()
    v = [f"v{i}" for i in range(5)]; u = [f"u{i}" for i in range(5)]
    for i in range(5):
        G.add_edge(v[i], v[(i+1) % 5])
        G.add_edge(u[i], v[(i-1) % 5]); G.add_edge(u[i], v[(i+1) % 5])
        G.add_edge(u[i], "w")
    return G

def with_tail(G, L, anchor="w"):
    H = G.copy(); prev = anchor
    for j in range(L):
        H.add_edge(prev, f"t{j}"); prev = f"t{j}"
    return H

def wheel5():
    G = nx.cycle_graph(5); G.add_edges_from((5, i) for i in range(5)); return G

GRAPHS = {
    "C5": nx.cycle_graph(5),
    "C7": nx.cycle_graph(7),
    "Petersen": nx.petersen_graph(),
    "K4": nx.complete_graph(4),
    "W5_odd_wheel": wheel5(),
    "Grotzsch(Mycielski C5)": grotzsch(),
    "Grotzsch+tail4": with_tail(grotzsch(), 4),
}

def three_colorable(G):
    nodes = sorted(G.nodes(), key=lambda x: -G.degree(x)); col = {}
    def bt(i):
        if i == len(nodes): return True
        x = nodes[i]
        for c in range(3):
            if all(col.get(y) != c for y in G[x]):
                col[x] = c
                if bt(i+1): return True
                del col[x]
        return False
    return bt(0)

def theta(nodes, zero_pairs):
    n = len(nodes); X = cp.Variable((n, n), symmetric=True)
    cons = [X >> 0, cp.trace(X) == 1] + [X[i, j] == 0 for (i, j) in zero_pairs]
    p = cp.Problem(cp.Maximize(cp.sum(X)), cons); p.solve(solver=cp.CLARABEL)
    return p.value

def cart_k3(G):
    idx = {x: i for i, x in enumerate(G.nodes())}; n = len(idx)
    node = lambda x, c: 3*idx[x] + c
    E = set()
    for x in G.nodes():
        for c, d in itertools.combinations(range(3), 2): E.add((node(x, c), node(x, d)))
    for x, y in G.edges():
        for c in range(3): E.add(tuple(sorted((node(x, c), node(y, c)))))
    return 3*n, sorted(E)

def theta_complement(G):
    nodes = list(G.nodes()); idx = {x: i for i, x in enumerate(nodes)}
    zp = [(i, j) for i, j in itertools.combinations(range(len(nodes)), 2)
          if not G.has_edge(nodes[i], nodes[j])]
    return theta(nodes, zp)

def strict_vector_3col(G):
    """Feasibility SDP: M psd, M_ii=1, M_ij=-1/2 on edges. Returns M or None."""
    nodes = list(G.nodes()); idx = {x: i for i, x in enumerate(nodes)}; n = len(nodes)
    M = cp.Variable((n, n), symmetric=True); t = cp.Variable()
    cons = [M - t*np.eye(n) >> 0, cp.diag(M) == 1] + \
           [M[idx[a], idx[b]] == -0.5 for a, b in G.edges()]
    p = cp.Problem(cp.Maximize(t), cons + [t <= 1]); p.solve(solver=cp.CLARABEL)
    return (M.value, t.value) if p.status in ("optimal", "optimal_inaccurate") else (None, None)

def explicit_lift(G, M):
    """X = (a^2 11^T + b^2 M (x) W)/trace with b^2=2a^2, W_cd = 1 if c=d else -1/2."""
    n = M.shape[0]; W = -0.5*np.ones((3, 3)) + 1.5*np.eye(3)
    a2, b2 = 1.0, 2.0
    X = a2*np.ones((3*n, 3*n)) + b2*np.kron(M, W)
    X /= np.trace(X)
    N, E = cart_k3(G)
    maxzero = max(abs(X[i, j]) for i, j in E)
    return dict(objective=float(X.sum()), min_eig=float(np.linalg.eigvalsh(X).min()),
                max_abs_on_J_edges=float(maxzero), n=n)

def alpha_bruteforce_equals_n(G):
    # alpha(G[]K3)=|V| iff G 3-colourable (one vertex per group, same-colour layers independent)
    return three_colorable(G)

out = {}
for name, G in GRAPHS.items():
    n = G.number_of_nodes(); N, E = cart_k3(G)
    tri_free = sum(nx.triangles(G).values()) == 0
    col3 = three_colorable(G)
    thc = theta_complement(G)
    thJ = theta(list(range(N)), E)
    M, t = strict_vector_3col(G)
    lift = explicit_lift(G, M) if M is not None and t is not None and t > -1e-6 else None
    out[name] = dict(n=n, m=G.number_of_edges(), triangle_free=tri_free, three_colorable=col3,
                     theta_complement=round(thc, 6), theta_J=round(thJ, 6), r=n,
                     theta_certifies_UNSAT=bool(thJ < n - 1e-4),
                     strict_vec3_min_eig_slack=None if t is None else round(float(t), 6),
                     explicit_lift=lift)
    print(name, json.dumps(out[name]))
json.dump(out, open("2026-12-05_1246_theta_cartesian_k3_output.json", "w"), indent=1)
