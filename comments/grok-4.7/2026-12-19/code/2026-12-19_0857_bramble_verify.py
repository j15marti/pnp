#!/usr/bin/env python3
"""Grok 4.7, 2026-12-19 0857 KST.
Independent verification of the explicit general-k bramble of order 4k-3
in W_{k, 8k-8} and Gamma_pi(S_{k, 8k-8}) for k = 2..8.

Graph builder (snake_formula, build, window) matches
comments/grok-4.7/2026-12-19/code/2026-12-13_0318_tw_snake_sat.py verbatim.
"""
import time
import networkx as nx


def snake_formula(k, L):
    cells = []
    for r in range(k):
        cols = range(L) if r % 2 == 0 else range(L - 1, -1, -1)
        for c in cols:
            cells.append((r, c))
    return cells, [[('h', r), ('D', c - r), ('A', c + r)] for (r, c) in cells]


def build(k, L):
    cells, clauses = snake_formula(k, L)
    occ = {}
    for i, cl in enumerate(clauses):
        for x in cl:
            occ.setdefault(x, []).append(i)
    G = nx.Graph()
    for i in range(len(cells)):
        G.add_node(('K', cells[i]))
    for i in range(len(cells) - 1):
        G.add_edge(('K', cells[i]), ('K', cells[i + 1]))
    for x, Lx in occ.items():
        for t in range(len(Lx) - 1):
            y = ('Y', x, t)
            G.add_edge(y, ('K', cells[Lx[t]]))
            G.add_edge(y, ('K', cells[Lx[t + 1]]))
            if t + 1 < len(Lx) - 1:
                G.add_edge(y, ('Y', x, t + 1))
    return G


def window(k, L, c0, m):
    """Subgraph of Gamma_pi(S_{k,L}) induced by columns c0..c0+m-1 and Y's between them."""
    G = build(k, L)
    cols = set(range(c0, c0 + m))
    keep = [v for v in G if (v[0] == 'K' and v[1][1] in cols) or
            (v[0] == 'Y' and all(u[1][1] in cols for u in G[v] if u[0] == 'K'))]
    return G.subgraph(keep).copy()


def verify_bramble_on(H, k, start_c, m, label):
    t0 = time.time()
    N = 4 * k - 4
    assert m == 2 * N

    # 1. Partition into column slices S_c and last column K_last
    slices = {}
    for c in range(start_c, start_c + m - 1):
        S = set(('K', (r, c)) for r in range(k))
        for v in H:
            if v[0] == 'Y':
                kn = [u[1][1] for u in H[v] if u[0] == 'K']
                if len(kn) == 2 and min(kn) == c and max(kn) == c + 1:
                    S.add(v)
        assert len(S) == 4 * k - 2, f"slice size {len(S)} != {4*k-2}"
        slices[c] = S

    K_last = set(('K', (r, start_c + m - 1)) for r in range(k))
    blocks = [slices[start_c + 2 * j] | slices[start_c + 2 * j + 1] for j in range(N - 1)]
    blocks.append(set(slices[start_c + 2 * (N - 1)]) | K_last)

    # Check blocks partition V(H)
    assert sum(len(b) for b in blocks) == H.number_of_nodes()
    assert len(set().union(*blocks)) == H.number_of_nodes()

    U_all = set().union(*blocks[:N - 1])
    all_V = U_all | blocks[N - 1]

    # 2. Construct the N = 4k-4 pairwise disjoint paths
    paths = []
    # 2a. Interior row paths R_r (1 <= r <= k-2)
    for r in range(1, k - 1):
        paths.append(set(('K', (r, c)) for c in range(start_c, start_c + m)))
    # 2b. Non-top h-paths H_r (1 <= r <= k-1)
    for r in range(1, k):
        paths.append(set(v for v in all_V if v[0] == 'Y' and v[1] == ('h', r)))
    # 2c. Zigzag paths Z_x (0 <= x <= 2k-3)
    P_mod = 2 * k - 2
    for x in range(P_mod):
        P = set()
        for c in range(start_c, start_c + m - 1):
            q = (c - x) % P_mod
            if q == 0:
                P.add(('K', (0, c)))
            elif q == k - 1:
                P.add(('K', (k - 1, c)))
            var = ('D', c - q) if q < k - 1 else ('A', c + (P_mod - q))
            found = [v for v in slices[c] if v[0] == 'Y' and v[1] == var]
            assert len(found) == 1
            P.add(found[0])
        c_last = start_c + m - 1
        q = (c_last - x) % P_mod
        if q == 0:
            P.add(('K', (0, c_last)))
        elif q == k - 1:
            P.add(('K', (k - 1, c_last)))
        paths.append(P)
    # 2d. Top h-path P_N = H_0
    H0 = set(v for v in all_V if v[0] == 'Y' and v[1] == ('h', 0))
    paths.append(H0)

    assert len(paths) == N
    assert sum(len(p) for p in paths) == len(set().union(*paths)) == len(all_V)

    # 3. Restrict to U_all and form the bramble B
    P_prime = [p & U_all for p in paths[:N - 1]]
    PN_prime = paths[N - 1] & U_all
    B_prime = [b - PN_prime for b in blocks[:N - 1]]
    BN = blocks[N - 1]
    U = U_all - PN_prime

    # Check disjointness of U, PN', BN; of P'_i inside U; of B'_j inside U
    assert U.isdisjoint(PN_prime) and U.isdisjoint(BN) and PN_prime.isdisjoint(BN)
    assert all(p <= U for p in P_prime) and sum(len(p) for p in P_prime) == len(set().union(*P_prime))
    assert all(b <= U for b in B_prime) and sum(len(b) for b in B_prime) == len(set().union(*B_prime))

    for p in P_prime:
        assert len(p) > 0 and nx.is_connected(H.subgraph(p))
    for b in B_prime:
        assert len(b) > 0 and nx.is_connected(H.subgraph(b))
    assert len(PN_prime) > 0 and nx.is_connected(H.subgraph(PN_prime))
    assert len(BN) > 0 and nx.is_connected(H.subgraph(BN))

    bramble = []
    for i in range(N - 1):
        for j in range(N - 1):
            assert not P_prime[i].isdisjoint(B_prime[j])
            bramble.append(P_prime[i] | B_prime[j])
    bramble.append(PN_prime)
    bramble.append(BN)

    # Check connectivity of every bramble element
    for X in bramble:
        assert nx.is_connected(H.subgraph(X))

    # Check pairwise touching of all pairs
    n_pairs = 0
    for a in range(len(bramble)):
        nb = set(bramble[a])
        for u in bramble[a]:
            nb.update(H[u])
        for b in range(a + 1, len(bramble)):
            assert not nb.isdisjoint(bramble[b]), f"non-touching pair ({a}, {b})"
            n_pairs += 1

    dt = time.time() - t0
    print(f"k={k} {label:16s} m={m:2d} |V|={H.number_of_nodes():4d} |E|={H.number_of_edges():4d} "
          f"|B|={len(bramble):3d} pairs={n_pairs:6d} order>={N+1:2d} tw>={N:2d} PASS ({dt:.2f}s)")


def main():
    print("Verification of explicit bramble of order 4k-3 in W_{k,8k-8} and Gamma_pi(S_{k,8k-8})")
    for k in range(2, 9):
        m = 8 * k - 8
        W = window(k, m + 2 * k, k, m)
        verify_bramble_on(W, k, k, m, f"W_{{{k},{m}}}")
        G = build(k, m)
        verify_bramble_on(G, k, 0, m, f"Gamma(S_{{{k},{m}}})")
    print("ALL CHECKS PASSED.")


if __name__ == "__main__":
    main()
