#!/usr/bin/env python3
"""
Verification script for Grok 4.7 hourly work (2026-12-20 0850+ KST):
Charged Post-Co-Location Proof Complexity, LBO3SAT Tseitin Expanders,
and Nondeterministic Single-Tape Proof-Verification Crossing Bounds.
"""
import itertools
import math
from collections import Counter

# ---------------------------------------------------------------------------
# 1. Explicit connected 3-regular graphs
# ---------------------------------------------------------------------------

def make_K4():
    edges = [(0,1),(0,2),(0,3),(1,2),(1,3),(2,3)]
    return 4, edges

def make_K33():
    edges = [(u, 3+v) for u in range(3) for v in range(3)]
    return 6, edges

def make_prism4():
    # Cube graph Q_3 (8 vertices, 3-regular)
    edges = []
    for u in range(8):
        for bit in (1, 2, 4):
            v = u ^ bit
            if u < v:
                edges.append((u, v))
    return 8, edges

def make_petersen():
    # 10 vertices: outer 5-cycle 0..4, inner star 5..9
    edges = []
    for i in range(5):
        edges.append((i, (i + 1) % 5))
        edges.append((i, i + 5))
        edges.append((5 + i, 5 + (i + 2) % 5))
    edges = sorted(tuple(sorted(e)) for e in edges)
    return 10, edges

def make_heawood():
    # 14 vertices, Levi graph of Fano plane (girth 6, 3-regular)
    # Bipartite: 0..6 and 7..13; i connected to 7 + ((i+d)%7) for d in {0,1,3}
    edges = []
    for i in range(7):
        for d in (0, 1, 3):
            edges.append((i, 7 + (i + d) % 7))
    return 14, sorted(edges)

def make_mobius_kantor():
    # Generalized Petersen GP(8,3), 16 vertices, 3-regular
    edges = []
    for i in range(8):
        edges.append((i, (i + 1) % 8))
        edges.append((i, i + 8))
        edges.append((8 + i, 8 + (i + 3) % 8))
    edges = sorted(tuple(sorted(e)) for e in edges)
    return 16, edges

def make_pappus():
    # 18 vertices, 3-regular, LCF [5,7,-7,7,-7,-5]^3
    n = 18
    lcf = [5, 7, -7, 7, -7, -5] * 3
    edge_set = set()
    for i in range(n):
        edge_set.add(tuple(sorted((i, (i + 1) % n))))
        edge_set.add(tuple(sorted((i, (i + lcf[i]) % n))))
    return n, sorted(edge_set)

def make_dodecahedron():
    # 20 vertices, 3-regular, LCF [10,7,4,-4,-7,10,-4,7,-7,4]^2
    n = 20
    lcf = [10, 7, 4, -4, -7, 10, -4, 7, -7, 4] * 2
    edge_set = set()
    for i in range(n):
        edge_set.add(tuple(sorted((i, (i + 1) % n))))
        edge_set.add(tuple(sorted((i, (i + lcf[i]) % n))))
    return n, sorted(edge_set)

def verify_3_regular_connected(n, edges):
    adj = [set() for _ in range(n)]
    for u, v in edges:
        assert 0 <= u < v < n
        adj[u].add(v)
        adj[v].add(u)
    assert all(len(adj[u]) == 3 for u in range(n)), "Not 3-regular!"
    assert len(edges) == 3 * n // 2
    # BFS connectivity
    seen = {0}
    q = [0]
    while q:
        u = q.pop()
        for v in adj[u]:
            if v not in seen:
                seen.add(v)
                q.append(v)
    assert len(seen) == n, "Not connected!"
    return adj

# ---------------------------------------------------------------------------
# 2. Tseitin(G, f) LBO3SAT encoding & exact occurrence check
# ---------------------------------------------------------------------------

def build_tseitin_3cnf(n, edges, charges):
    """
    Variables are 1..m corresponding to edges[0..m-1].
    Each vertex v with incident edges e1, e2, e3 and charge f(v) in {0,1}
    produces 4 clauses of width 3 encoding x_{e1} XOR x_{e2} XOR x_{e3} = f(v).
    """
    assert len(charges) == n
    inc = [[] for _ in range(n)]
    for idx, (u, v) in enumerate(edges, start=1):
        inc[u].append(idx)
        inc[v].append(idx)
    clauses = []
    for v in range(n):
        e1, e2, e3 = inc[v]
        fv = charges[v]
        # Forbid all assignments (b1,b2,b3) with b1^b2^b3 != fv
        for b1, b2, b3 in itertools.product((0, 1), repeat=3):
            if (b1 ^ b2 ^ b3) != fv:
                # Clause falsified by (b1,b2,b3): literal is +e if b==0 else -e
                c = tuple((e if b == 0 else -e) for e, b in ((e1, b1), (e2, b2), (e3, b3)))
                clauses.append(c)
    return len(edges), clauses

def check_lbo3sat(num_vars, clauses):
    pos = Counter()
    neg = Counter()
    for c in clauses:
        assert len(c) == 3, f"Clause width != 3: {c}"
        assert len({abs(l) for l in c}) == 3, f"Duplicate var in clause: {c}"
        for l in c:
            if l > 0:
                pos[l] += 1
            else:
                neg[-l] += 1
    for v in range(1, num_vars + 1):
        assert pos[v] == 4 and neg[v] == 4, f"Var {v}: pos={pos[v]}, neg={neg[v]}"
    return True

# ---------------------------------------------------------------------------
# 3. Exact Cheeger constant h(G) and balanced boundary e(G)
# ---------------------------------------------------------------------------

def exact_boundaries(n, edges):
    r"""
    Compute exact Cheeger constant h(G) = min_{1 <= |S| <= n/2} |E(S, V\S)| / |S|
    and exact Urquhart/BSW balanced cut boundary
      e(G) = min_{n/3 < |S| <= 2n/3} |E(S, V\S)|.
    Note: by complement symmetry |E(S, V\S)| = |E(V\S, S)|, so we only need
    to enumerate subsets S of size 1 <= |S| <= n//2.
    """
    # Precompute bitmask adjacency
    adj_mask = [0] * n
    for u, v in edges:
        adj_mask[u] |= (1 << v)
        adj_mask[v] |= (1 << u)

    lo_bal = n // 3 + 1  # strictly > n/3
    hi_bal = n // 2      # by symmetry covers (n/3, 2n/3]

    min_cheeger = float("inf")
    min_e = float("inf")
    min_e_size = None

    # Use integer DP / bitmask loop up to n <= 20
    # Wait: for n=20, sum_{k=1}^{10} C(20,k) = 616,665 subsets (fast in Python!)
    for k in range(1, n // 2 + 1):
        best_cut_k = float("inf")
        for comb in itertools.combinations(range(n), k):
            mask = 0
            for u in comb:
                mask |= (1 << u)
            # Cut edges = sum_{u in S} popcount(adj_mask[u] & ~mask)
            comp = ((1 << n) - 1) ^ mask
            cut = 0
            for u in comb:
                cut += (adj_mask[u] & comp).bit_count()
            if cut < best_cut_k:
                best_cut_k = cut
        ratio = best_cut_k / k
        if ratio < min_cheeger:
            min_cheeger = ratio
        if lo_bal <= k <= hi_bal:
            if best_cut_k < min_e:
                min_e = best_cut_k
                min_e_size = k
    return min_cheeger, min_e, min_e_size

# ---------------------------------------------------------------------------
# 4. Exact DPLL (Tree-like Resolution) node counter & F_2-GE solver
# ---------------------------------------------------------------------------

def dpll_count_nodes(num_vars, clauses):
    """
    Exact DPLL with unit propagation (no clause learning => tree-like Resolution).
    Returns (is_sat, total_tree_nodes, leaf_conflicts).
    Every leaf conflict corresponds to an axiom falsification; the number of
    internal + leaf nodes in the resulting tree-like Resolution refutation is
    at least 2*leaf_conflicts - 1.
    """
    nodes = 0
    leaves = 0

    def solve(cl_list, assign):
        nonlocal nodes, leaves
        nodes += 1
        # Unit propagation
        changed = True
        local_assign = dict(assign)
        while changed:
            changed = False
            new_cl = []
            for c in cl_list:
                sat = False
                unassigned = []
                for l in c:
                    v = abs(l)
                    if v in local_assign:
                        val = local_assign[v]
                        if (l > 0 and val == 1) or (l < 0 and val == 0):
                            sat = True
                            break
                    else:
                        unassigned.append(l)
                if sat:
                    continue
                if not unassigned:
                    leaves += 1
                    return False
                if len(unassigned) == 1:
                    u = unassigned[0]
                    local_assign[abs(u)] = 1 if u > 0 else 0
                    changed = True
                else:
                    new_cl.append(tuple(unassigned))
            cl_list = new_cl
        if not cl_list:
            return True
        # Branch on smallest-clause most-frequent variable
        min_len = min(len(c) for c in cl_list)
        freq = Counter()
        for c in cl_list:
            if len(c) == min_len:
                for l in c:
                    freq[abs(l)] += 1
        var = freq.most_common(1)[0][0]
        for val in (0, 1):
            a2 = dict(local_assign)
            a2[var] = val
            if solve(cl_list, a2):
                return True
        return False

    sat = solve(clauses, {})
    return sat, nodes, leaves

def gf2_solve_tseitin(n, edges, charges):
    """
    Exact F_2 Gaussian elimination on the n x (m+1) augmented parity matrix.
    Returns (is_sat, rank, row_ops).
    """
    m = len(edges)
    rows = []
    inc = [[] for _ in range(n)]
    for idx, (u, v) in enumerate(edges):
        inc[u].append(idx)
        inc[v].append(idx)
    for v in range(n):
        mask = 0
        for e in inc[v]:
            mask |= (1 << e)
        if charges[v]:
            mask |= (1 << m)
        rows.append(mask)

    row_ops = 0
    r = 0
    for col in range(m):
        piv = None
        for i in range(r, n):
            if (rows[i] >> col) & 1:
                piv = i
                break
        if piv is None:
            continue
        rows[r], rows[piv] = rows[piv], rows[r]
        for i in range(n):
            if i != r and ((rows[i] >> col) & 1):
                rows[i] ^= rows[r]
                row_ops += 1
        r += 1

    # Check inconsistency: 0 = 1 row
    for i in range(r, n):
        if (rows[i] >> m) & 1:
            return False, r, row_ops
    return True, r, row_ops

# ---------------------------------------------------------------------------
# 5. Nondeterministic single-tape crossing-sequence bound verification
# ---------------------------------------------------------------------------

def verify_nondet_crossing_bound():
    print("=== Nondeterministic Single-Tape Crossing-Sequence Bound Check ===")
    for q in (2, 4, 8, 16):
        logq = math.log2(q)
        for k in (16, 32, 64):
            # Exact count of crossing sequences of length <= L over q states:
            # N(q, L) = sum_{i=0}^L q^i = (q^(L+1) - 1) / (q - 1)
            L_max = int((k - 2) // logq)
            # Check strict inequality: for L = L_max - 1, N(q, L) <= 2^{k-1}
            if L_max >= 1:
                L = L_max - 1
                num_cs = (q**(L + 1) - 1) // (q - 1)
                assert num_cs <= 2**(k - 1), f"Failed for q={q}, k={k}, L={L}"
                # Average crossing length over all 2^k inputs u in {0,1}^k:
                # At least 2^k - num_cs >= 2^{k-1} inputs have length >= L + 1 = L_max
                avg_lb = ((2**k - num_cs) * (L + 1)) / (2**k)
                assert avg_lb >= 0.5 * L_max
    print("PASS: Exact crossing-sequence counting inequality verified for all (q, k) in {2,4,8,16} x {16,32,64}.")

# ---------------------------------------------------------------------------
# Main verification
# ---------------------------------------------------------------------------

def main():
    graphs = [
        ("K_4", make_K4()),
        ("K_{3,3}", make_K33()),
        ("Cube Q_3", make_prism4()),
        ("Petersen P_{10}", make_petersen()),
        ("Heawood H_{14}", make_heawood()),
        ("Mobius-Kantor G_{16}", make_mobius_kantor()),
        ("Pappus G_{18}", make_pappus()),
        ("Dodecahedron G_{20}", make_dodecahedron()),
    ]

    print("=== LBO3SAT Tseitin(G, f) Exact Verification ===")
    print(f"{'Graph':<20} {'n':>3} {'m':>3} {'4n':>3} {'h(G)':>6} {'e(G)':>4} {'2^(e-3)':>8} {'BSW_LB':>8} {'GF2_ops':>7} {'DPLL_leaves':>11}")
    for name, (n, edges) in graphs:
        verify_3_regular_connected(n, edges)
        m = len(edges)
        # Odd charge: f(0)=1, rest 0
        charges_odd = [1] + [0] * (n - 1)
        num_vars, clauses = build_tseitin_3cnf(n, edges, charges_odd)
        assert check_lbo3sat(num_vars, clauses)
        assert len(clauses) == 4 * n

        # Even charge: all 0 -> SAT
        charges_even = [0] * n
        sat_even, rank_even, _ = gf2_solve_tseitin(n, edges, charges_even)
        assert sat_even and rank_even == n - 1

        # Odd charge -> UNSAT via F_2 GE
        sat_odd, rank_odd, gf2_ops = gf2_solve_tseitin(n, edges, charges_odd)
        assert not sat_odd and rank_odd == n - 1

        # Exhaustive solution count check on small graphs (m <= 12)
        if m <= 12:
            _, clauses_even = build_tseitin_3cnf(n, edges, charges_even)
            sol_even = 0
            sol_odd = 0
            for bits in itertools.product((0, 1), repeat=m):
                ok_e = all(any((bits[abs(l)-1] == 1 if l > 0 else bits[abs(l)-1] == 0) for l in c) for c in clauses_even)
                ok_o = all(any((bits[abs(l)-1] == 1 if l > 0 else bits[abs(l)-1] == 0) for l in c) for c in clauses)
                if ok_e: sol_even += 1
                if ok_o: sol_odd += 1
            assert sol_even == 2**(m - n + 1), f"{name}: expected {2**(m-n+1)}, got {sol_even}"
            assert sol_odd == 0

        h_G, e_G, _ = exact_boundaries(n, edges)
        assert e_G >= math.ceil(h_G * n / 3.0) - 1e-9

        tree_lb = 2 ** max(0, e_G - 3)
        d = max(1, e_G - 3)
        bsw_exp = ((d - 1) ** 2 // 4) / (2 * m)
        bsw_lb = math.exp(bsw_exp)

        # Run exact DPLL on graphs up to n=14 (fast)
        if n <= 16:
            sat_dpll, dpll_nodes, dpll_leaves = dpll_count_nodes(num_vars, clauses)
            assert not sat_dpll
            # Number of clauses in tree-like Resolution refutation >= 2*dpll_leaves - 1 >= dpll_leaves
            # Wait: check exact bound S_T >= 2^{e(G)-3}
            tree_res_size_lb = 2 * dpll_leaves - 1
            assert tree_res_size_lb >= tree_lb, f"{name}: {tree_res_size_lb} < {tree_lb}"
            dpll_str = f"{dpll_leaves} (T>={tree_res_size_lb})"
        else:
            dpll_str = "(skipped, exp)"

        print(f"{name:<20} {n:>3} {m:>3} {4*n:>3} {h_G:>6.3f} {e_G:>4} {tree_lb:>8} {bsw_lb:>8.3f} {gf2_ops:>7} {dpll_str:>11}")

    verify_nondet_crossing_bound()
    print("\n=== Non-Asymptotic BSW Lower Bound on 3-Regular Expanders ===")
    for label, h in [("Ramanujan (3-2sqrt(2))/2", (3 - 2 * math.sqrt(2)) / 2), ("Bollobas random 3-reg (h=0.18)", 0.18), ("High-girth (h=0.25)", 0.25)]:
        for n in (500, 2000, 10000):
            m = 3 * n // 2
            e_lb = math.ceil(h * n / 3.0)
            d = max(1, e_lb - 3)
            log2_bsw = (((d - 1) ** 2) // 4) / (2 * m * math.log(2))
            print(f"  {label:<32} n={n:>5}, e(G)>={e_lb:>4}, log2(S_Res)>={log2_bsw:>8.2f}, log2(S_T)>={max(0,e_lb-3):>4}")
    print("\nALL CHECKS PASSED.")

if __name__ == "__main__":
    main()
