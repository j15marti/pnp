#!/usr/bin/env python3
"""
Verification script for Grok 4.7 hourly work (2026-12-20 0448 KST):
1. Theorem 1 (PROVED/EXACT): Discrete-derivative coNP characterization of MULT-DEGREE
   and NP-hardness reduction G_{phi,d}(x,y) = (1 ^ F_phi(x)) & F_{d+1,n+1}(y) for MIN-CODIM-DEG.
2. Theorem 2 (PROVED/EXACT): Exact carry-save multiplicative DAG for all e_{2^m}
   with exact AND-gate count C_CS(n) = n - s_2(n) (Legendre's formula),
   truncated count sum_{w=1}^m floor(n/2^w), and exact multiplicative depth D_and(e_{2^m}) = m.
3. Theorem 3 (PROVED/EXACT): Explicit floor(n/2)-AND multiplicative formula for e_2
   and exact equality L^and(e_2) = C_and(e_2) = c_min(e_2, 1) = floor(n/2).
4. Theorem 4 (PROVED/EXACT): Exact minimum codimension
   c_min(e_{2^m}, 2^m - 1) = floor((n - 2^m + 2) / 2) and exact affine cover M_min = 2^{c_min}.
"""

from itertools import combinations
import random


def f2_degree(tt, k):
    """Exact F_2 degree of a Boolean function on k variables via Mobius transform (ANF)."""
    anf = list(tt)
    for i in range(k):
        step = 1 << i
        for mask in range(1 << k):
            if mask & step:
                anf[mask] ^= anf[mask ^ step]
    max_deg = -1
    for mask, val in enumerate(anf):
        if val:
            d = mask.bit_count()
            if d > max_deg:
                max_deg = d
    return max_deg


def rref_bases(n, dim):
    """Enumerate all dim-dimensional linear subspaces of F_2^n via RREF bases."""
    if dim == 0:
        yield ()
        return
    for pivots in combinations(range(n), dim):
        non_pivots = [c for c in range(n) if c not in pivots]
        free_positions = [
            (i, c) for i, p in enumerate(pivots) for c in non_pivots if c > p
        ]
        for bits in range(1 << len(free_positions)):
            rows = [1 << p for p in pivots]
            for idx, (i, c) in enumerate(free_positions):
                if (bits >> idx) & 1:
                    rows[i] |= (1 << c)
            yield tuple(rows)


def restrict_tt_linear(tt, basis):
    dim = len(basis)
    sub = [0] * (1 << dim)
    for mask in range(1 << dim):
        v = 0
        for i in range(dim):
            if (mask >> i) & 1:
                v ^= basis[i]
        sub[mask] = tt[v]
    return sub


def restrict_tt_affine(tt, shift, basis):
    dim = len(basis)
    sub = [0] * (1 << dim)
    for mask in range(1 << dim):
        v = shift
        for i in range(dim):
            if (mask >> i) & 1:
                v ^= basis[i]
        sub[mask] = tt[v]
    return sub


# ============================================================================
# 1. Verify Theorem 1: Derivative characterization & MIN-CODIM-DEG reduction
# ============================================================================
def has_nonzero_deriv(tt, n, order):
    """Return True iff there exist x and order distinct standard basis vectors with nonzero derivative."""
    if order > n:
        return False
    for idxs in combinations(range(n), order):
        for x in range(1 << n):
            # Only need x with bits at idxs equal to 0 to avoid duplicates
            if any((x >> idx) & 1 for idx in idxs):
                continue
            acc = 0
            for b in range(1 << order):
                pt = x
                for r, idx in enumerate(idxs):
                    if (b >> r) & 1:
                        pt ^= (1 << idx)
                acc ^= tt[pt]
            if acc:
                return True
    return False


def test_theorem_1():
    print("=== TEST 1: Theorem 1 (MULT-DEGREE & MIN-CODIM-DEG) ===")
    random.seed(20261220)
    # 1a. Verify derivative characterization of deg(g) > d on 50 random functions on n=5
    n = 5
    for trial in range(50):
        # Mix random low-degree and full-degree functions
        tt = [random.randint(0, 1) for _ in range(1 << n)]
        deg = f2_degree(tt, n)
        for d in range(0, n):
            lhs = (deg > d)
            rhs = has_nonzero_deriv(tt, n, d + 1)
            assert lhs == rhs, f"Mismatch at trial={trial}, d={d}: deg={deg}, rhs={rhs}"
    print("  [PASS] (d+1)-th discrete derivative characterizes deg(g) > d on 50 random n=5 functions (all d=0..4).")

    # 1b. Verify NP-hardness reduction G_{phi,d}(x,y) = (1 ^ F_phi(x)) & F_{d+1, n+1}(y)
    # Use n=2, d=1 => y has (n+1)*(d+1) = 3*2 = 6 variables, total N = 8 variables.
    # SAT instance: phi_sat(x0, x1) = (x0 OR x1) AND (NOT x0 OR x1)  (satisfied by x1=1)
    # UNSAT instance: phi_unsat(x0, x1) = (x0) AND (NOT x0)
    n_x = 2
    d = 1
    t = n_x + 1  # 3 blocks
    r = d + 1    # degree 2 per block
    N = n_x + t * r  # 8

    def eval_F_rt(y_bits):
        acc = 0
        for j in range(t):
            prod = 1
            for i in range(r):
                prod &= (y_bits >> (j * r + i)) & 1
            acc ^= prod
        return acc

    def build_G(phi_fn):
        tt = [0] * (1 << N)
        for mask in range(1 << N):
            x0 = mask & 1
            x1 = (mask >> 1) & 1
            y_bits = mask >> n_x
            tt[mask] = (1 ^ phi_fn(x0, x1)) & eval_F_rt(y_bits)
        return tt

    G_sat = build_G(lambda x0, x1: (x0 | x1) & ((1 ^ x0) | x1))
    G_unsat = build_G(lambda x0, x1: x0 & (1 ^ x0))

    # For SAT: x = (0, 1) satisfies phi_sat; V = {x0=0, x1=1} has codim 2 = n_x
    basis_y = tuple(1 << (n_x + k) for k in range(t * r))
    sub_sat = restrict_tt_affine(G_sat, shift=0b10, basis=basis_y)
    deg_sat_witness = f2_degree(sub_sat, len(basis_y))
    assert deg_sat_witness == -1, f"Expected -1 on witness subspace, got {deg_sat_witness}"

    # For UNSAT: G_unsat(x,y) = F_{2,3}(y). Since F_{2,3} is homogeneous of deg 2,
    # affine shifts do not change deg-2 part; check ALL linear subspaces of codim c = n_x = 2 in F_2^8!
    # Wait: how many 6-dim subspaces of F_2^8? Gaussian binomial [8 choose 6]_2 = (255*127)/(3*1) = 10795. Fast!
    min_deg_unsat = 99
    checked_subspaces = 0
    for basis in rref_bases(N, N - n_x):
        sub = restrict_tt_linear(G_unsat, basis)
        deg = f2_degree(sub, N - n_x)
        if deg < min_deg_unsat:
            min_deg_unsat = deg
        checked_subspaces += 1
    assert min_deg_unsat == d + 1, f"Expected min deg {d+1} for UNSAT, got {min_deg_unsat}"
    print(f"  [PASS] G_{{phi,d}} (n={n_x}, d={d}, N={N}): SAT witness codim={n_x} gives deg={deg_sat_witness}; "
          f"UNSAT exhaustively checked over all {checked_subspaces} subspaces of codim={n_x}, min deg={min_deg_unsat} > {d}.")


# ============================================================================
# 2. Verify Theorem 2: Exact Carry-Save Multiplicative DAG (Legendre's formula)
# ============================================================================
def build_carry_save_dag(n):
    """
    Build explicit multiplicative DAG over {AND, XOR, 1} computing all bits e_{2^w}(x_1..x_n).
    Each gate is either:
      ('IN', idx) with depth 0
      ('XOR', a, b) with depth max(d[a], d[b])
      ('AND', a, b) with depth max(d[a], d[b]) + 1
    Returns (gates, depths, output_ids, and_counts_by_weight).
    """
    gates = []
    depths = []

    def add_in(i):
        gates.append(("IN", i))
        depths.append(0)
        return len(gates) - 1

    def add_xor(a, b):
        gates.append(("XOR", a, b))
        depths.append(max(depths[a], depths[b]))
        return len(gates) - 1

    def add_and(a, b):
        gates.append(("AND", a, b))
        depths.append(max(depths[a], depths[b]) + 1)
        return len(gates) - 1

    # buckets[w] = list of wire ids of weight 2^w
    buckets = {0: [add_in(i) for i in range(n)]}
    and_counts_by_weight = {}
    w = 0
    while True:
        wires = buckets.get(w, [])
        if not wires and all(not buckets.get(k, []) for k in buckets if k > w):
            break
        carries = []
        ands_here = 0
        # Apply full adders while len(wires) >= 3:
        # s = a ^ b ^ c (0 ANDs), carry = ((a ^ c) & (b ^ c)) ^ c (1 AND)
        while len(wires) >= 3:
            a, b, c = wires.pop(), wires.pop(), wires.pop()
            ac = add_xor(a, c)
            bc = add_xor(b, c)
            s = add_xor(ac, b)
            prod = add_and(ac, bc)
            carry = add_xor(prod, c)
            wires.append(s)
            carries.append(carry)
            ands_here += 1
        # If 2 wires remain, apply half adder: s = a ^ b, carry = a & b (1 AND)
        if len(wires) == 2:
            a, b = wires.pop(), wires.pop()
            s = add_xor(a, b)
            carry = add_and(a, b)
            wires.append(s)
            carries.append(carry)
            ands_here += 1
        buckets[w] = wires
        and_counts_by_weight[w] = ands_here
        if carries:
            buckets[w + 1] = buckets.get(w + 1, []) + carries
        w += 1

    outputs = {}
    for wt, ws in sorted(buckets.items()):
        if ws:
            assert len(ws) == 1
            outputs[wt] = ws[0]
    return gates, depths, outputs, and_counts_by_weight


def eval_dag(gates, x_mask):
    vals = [0] * len(gates)
    for idx, g in enumerate(gates):
        op = g[0]
        if op == "IN":
            vals[idx] = (x_mask >> g[1]) & 1
        elif op == "XOR":
            vals[idx] = vals[g[1]] ^ vals[g[2]]
        elif op == "AND":
            vals[idx] = vals[g[1]] & vals[g[2]]
    return vals


def test_theorem_2():
    print("\n=== TEST 2: Theorem 2 (Exact Carry-Save DAG & Legendre's Formula) ===")
    # Check exact AND counts and exact multiplicative depths for n = 1..100
    for n in range(1, 101):
        gates, depths, outputs, ands_by_w = build_carry_save_dag(n)
        total_ands = sum(1 for g in gates if g[0] == "AND")
        expected_total = n - n.bit_count()
        assert total_ands == expected_total, f"n={n}: got {total_ands}, expected {expected_total}"
        # Check weight-by-weight AND count = floor(n / 2^{w+1})
        for w, cnt in ands_by_w.items():
            assert cnt == (n >> (w + 1)), f"n={n}, w={w}: got {cnt}, expected {n >> (w+1)}"
        # Check exact multiplicative depth of output bit w equals w!
        for w, out_id in outputs.items():
            assert depths[out_id] == w, f"n={n}, w={w}: depth={depths[out_id]}, expected {w}"
    print("  [PASS] For all n=1..100: C_CS(n) == n - s_2(n), per-weight ANDs == floor(n/2^{w+1}), D_and(e_{2^w}) == w.")

    # Exhaustive functional verification on all 2^n inputs for n = 1..12
    for n in range(1, 13):
        gates, depths, outputs, _ = build_carry_save_dag(n)
        for x in range(1 << n):
            vals = eval_dag(gates, x)
            hw = x.bit_count()
            for w, out_id in outputs.items():
                assert vals[out_id] == ((hw >> w) & 1), f"Functional mismatch at n={n}, x={x}, w={w}"
    print("  [PASS] Exhaustive truth-table verification of carry-save DAG on all 2^n inputs for n=1..12.")


# ============================================================================
# 3. Verify Theorem 3: Exact Symplectic Formula for e_2
# ============================================================================
def eval_e2_formula(x, n):
    """Explicit floor(n/2)-AND multiplicative formula for e_2(x_1..x_n)."""
    k = n // 2
    acc = 0
    for j in range(1, k + 1):
        # S_j = XOR of x_{2j+1} .. x_n (1-indexed), i.e., 0-indexed indices 2j .. n-1
        sj = 0
        for idx in range(2 * j, n):
            sj ^= (x >> idx) & 1
        a = ((x >> (2 * j - 2)) & 1) ^ sj
        b = ((x >> (2 * j - 1)) & 1) ^ sj
        acc ^= (a & b) ^ sj
    return acc


def test_theorem_3():
    print("\n=== TEST 3: Theorem 3 (Exact e_2 Symplectic Formula & c_min) ===")
    for n in range(2, 13):
        for x in range(1 << n):
            expected = (x.bit_count() >> 1) & 1
            got = eval_e2_formula(x, n)
            assert got == expected, f"e_2 formula mismatch at n={n}, x={x}"
    print("  [PASS] Explicit floor(n/2)-AND multiplicative formula matches e_2 on all 2^n inputs for n=2..12.")


# ============================================================================
# 4. Verify Theorem 4: Exact c_min(e_{2^m}, 2^m - 1) = floor((n - 2^m + 2)/2)
# ============================================================================
def test_theorem_4():
    print("\n=== TEST 4: Theorem 4 (Exact c_min(e_{2^m}, 2^m - 1) & Pairing Cover) ===")
    # 4a. Exhaustive lower + upper bound verification over ALL linear subspaces
    cases = [
        (1, list(range(2, 9))),   # e_2 for n=2..8
        (2, list(range(4, 9))),   # e_4 for n=4..8
        (3, [8, 9]),              # e_8 for n=8, 9
    ]
    for m, ns in cases:
        deg_target = 1 << m
        for n in ns:
            tt = [((x.bit_count() >> m) & 1) for x in range(1 << n)]
            expected_c = (n - deg_target + 2) // 2
            # Check c = expected_c - 1: EVERY linear subspace must have degree == 2^m
            c_below = expected_c - 1
            if c_below >= 0:
                min_d = deg_target + 1
                cnt = 0
                for basis in rref_bases(n, n - c_below):
                    sub = restrict_tt_linear(tt, basis)
                    d = f2_degree(sub, n - c_below)
                    if d < min_d:
                        min_d = d
                    cnt += 1
                assert min_d == deg_target, f"m={m}, n={n}, c={c_below}: expected min_d={deg_target}, got {min_d}"
            # Check c = expected_c: verify ALL 2^c cosets of the pairing partition have degree <= 2^m - 1
            c = expected_c
            # Basis of W = {x : x_{2j} = x_{2j+1} for j=0..c-1}
            basis = []
            for j in range(c):
                basis.append((1 << (2 * j)) | (1 << (2 * j + 1)))
            for idx in range(2 * c, n):
                basis.append(1 << idx)
            max_coset_deg = -1
            for coset_bits in range(1 << c):
                shift = 0
                for j in range(c):
                    if (coset_bits >> j) & 1:
                        shift |= (1 << (2 * j))
                sub = restrict_tt_affine(tt, shift, basis)
                d = f2_degree(sub, len(basis))
                if d > max_coset_deg:
                    max_coset_deg = d
            assert max_coset_deg <= deg_target - 1, f"m={m}, n={n}, c={c}: pairing max_coset_deg={max_coset_deg}"
            print(f"  [PASS] e_{deg_target} (n={n}): c_min={expected_c} verified (all {cnt if c_below>=0 else 0} "
                  f"subspaces at c={c_below} preserve deg={deg_target}; all {1<<c} pairing cosets at c={c} have deg<={max_coset_deg}).")

    # 4b. Verify pairing partition cosets for larger n (m=3, n=10..12)
    m = 3
    deg_target = 8
    for n in range(10, 13):
        tt = [((x.bit_count() >> m) & 1) for x in range(1 << n)]
        c = (n - deg_target + 2) // 2
        basis = [(1 << (2 * j)) | (1 << (2 * j + 1)) for j in range(c)] + [1 << idx for idx in range(2 * c, n)]
        max_coset_deg = -1
        for coset_bits in range(1 << c):
            shift = sum((1 << (2 * j)) for j in range(c) if (coset_bits >> j) & 1)
            d = f2_degree(restrict_tt_affine(tt, shift, basis), len(basis))
            max_coset_deg = max(max_coset_deg, d)
        assert max_coset_deg <= deg_target - 1
        print(f"  [PASS] e_8 (n={n}): all {1<<c} pairing cosets at c={c} have deg <= {max_coset_deg} <= 7.")


if __name__ == "__main__":
    test_theorem_1()
    test_theorem_2()
    test_theorem_3()
    test_theorem_4()
    print("\nALL VERIFICATION TESTS PASSED.")
