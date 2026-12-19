#!/usr/bin/env python3
"""
Exact verification for Grok 4.7 hourly work (2026-12-19 1854 KST):
1. Theorem 1: Graph-mixture encoding of map equality on S_m (TV, collision prob, entropy).
2. Theorem 2: Balanced-subset mixture encoding of Uniform vs eps-Far-From-Uniform:
   - Exact TV identity TV(p_{x,y}^{(alpha)}, U_M) = (1 - alpha) * |S_x cap S_y| / M.
   - Exact rectangle-covering deterministic communication lower bound vs asymptotic bound.
   - Exact public-coin randomized protocol soundness (1 - eps)^t < 1/3.
"""
import itertools
import math
from fractions import Fraction

def binary_entropy(p: float) -> float:
    if p <= 0.0 or p >= 1.0:
        return 0.0
    return -p * math.log2(p) - (1.0 - p) * math.log2(1.0 - p)

print("=== PART 1: Graph-mixture encoding on S_m (Theorem 1) ===")
for m in [3, 4, 5]:
    perms = list(itertools.permutations(range(m)))
    id_perm = tuple(range(m))
    seen_d = set()
    alpha = Fraction(1, 5)
    for pi in perms:
        d = sum(1 for i in range(m) if pi[i] != id_perm[i])
        # Build p_{id, pi} on m^2 elements
        p = {}
        for i in range(m):
            p[(i, id_perm[i])] = p.get((i, id_perm[i]), Fraction(0)) + Fraction(1, 2 * m)
            p[(i, pi[i])] = p.get((i, pi[i]), Fraction(0)) + Fraction(1, 2 * m)
        assert sum(p.values()) == 1

        # Exact TV to U_{m^2}
        u = Fraction(1, m * m)
        tv_u = sum(abs(p.get((i, j), Fraction(0)) - u) for i in range(m) for j in range(m)) / 2
        expected_tv_u = Fraction(1) - Fraction(m + d, m * m)
        assert tv_u == expected_tv_u, f"m={m}, d={d}: {tv_u} != {expected_tv_u}"

        # Smooth full-support mixture p^{(alpha)} = (1-alpha)*p + alpha*U_{m^2}
        tv_u_alpha = sum(
            abs((1 - alpha) * p.get((i, j), Fraction(0)) + alpha * u - u)
            for i in range(m) for j in range(m)
        ) / 2
        assert tv_u_alpha == (1 - alpha) * expected_tv_u

        # Exact TV between p_{id,id}^{(alpha)} and p_{id,pi}^{(alpha)}
        p0 = {(i, id_perm[i]): Fraction(1, m) for i in range(m)}
        tv_diff = sum(
            abs((1 - alpha) * (p0.get((i, j), Fraction(0)) - p.get((i, j), Fraction(0))))
            for i in range(m) for j in range(m)
        ) / 2
        expected_tv_diff = (1 - alpha) * Fraction(d, 2 * m)
        assert tv_diff == expected_tv_diff, f"m={m}, d={d}: {tv_diff} != {expected_tv_diff}"

        # Exact collision probability
        coll = sum(v * v for v in p.values())
        expected_coll = Fraction(1, m) - Fraction(d, 2 * m * m)
        assert coll == expected_coll

        # Exact Shannon entropy
        ent = -sum(float(v) * math.log2(float(v)) for v in p.values() if v > 0)
        expected_ent = math.log2(m) + d / m
        assert abs(ent - expected_ent) < 1e-12
        seen_d.add(d)
    print(f"m={m}: verified all {len(perms)} permutations across Hamming distances d={sorted(seen_d)}")

print("\n=== PART 2: Balanced-subset mixture TV identity (Theorem 2a) ===")
for M in [8, 10]:
    k = M // 2
    alpha = Fraction(1, 4)
    u = Fraction(1, M)
    subsets = list(itertools.combinations(range(M), k))
    # Exhaustive check for M=8 (70x70 = 4900 pairs); fix S_x = {0..k-1} by symmetry for M=10
    sx_list = subsets if M == 8 else [subsets[0]]
    checked = 0
    for sx in sx_list:
        sx_set = set(sx)
        for sy in subsets:
            sy_set = set(sy)
            r = len(sx_set & sy_set)
            tv = Fraction(0)
            for i in range(M):
                px = Fraction(1, k) if i in sx_set else Fraction(0)
                py = Fraction(1, k) if i in sy_set else Fraction(0)
                pxy = (px + py) / 2
                pxy_a = (1 - alpha) * pxy + alpha * u
                tv += abs(pxy_a - u)
            tv /= 2
            assert tv == (1 - alpha) * Fraction(r, M)
            checked += 1
    print(f"M={M}: verified exact TV = (1-alpha)*r/M on {checked} pairs")

print("\n=== PART 3: Exact rectangle-covering deterministic CC lower bound (Theorem 2b) ===")
for eps_num, eps_den in [(1, 8), (1, 10), (1, 16)]:
    eps = eps_num / eps_den
    c_asymp = 1.0 - binary_entropy(2.0 * eps)
    print(f"\neps = {eps_num}/{eps_den} (2*eps = {2*eps:.4f}, 1 - H2(2*eps) = {c_asymp:.6f}):")
    print(f"{'M':>6} {'C_max_exp':>12} {'exact_D_lb':>12} {'asymp_lb':>12} {'rand_t':>8} {'rand_err':>10}")
    for M in [16, 32, 64, 128, 256]:
        k = M // 2
        j_max = math.ceil(eps * M) - 1
        c_max = sum(math.comb(k, j) ** 2 for j in range(j_max + 1))
        total_diag = math.comb(M, k)
        # Number of rectangles L >= ceil(total_diag / c_max)
        L_min = (total_diag + c_max - 1) // c_max
        d_lb = math.ceil(math.log2(L_min)) if L_min > 1 else 0
        asymp_lb = c_asymp * M - math.log2(M + 1)
        t_rand = math.ceil(math.log(3.0) / (-math.log(1.0 - eps)))
        rand_err = (1.0 - eps) ** t_rand
        assert rand_err < 1.0 / 3.0
        print(f"{M:>6} {math.log2(c_max):>12.3f} {d_lb:>12d} {asymp_lb:>12.3f} {t_rand:>8d} {rand_err:>10.6f}")

print("\nALL CHECKS PASSED.")
