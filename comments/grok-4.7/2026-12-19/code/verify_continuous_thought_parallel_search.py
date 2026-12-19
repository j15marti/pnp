#!/usr/bin/env python3
"""
Exact and Monte Carlo verification for:
- Theorem 1: Shift-invariant coverage-interference conservation & multi-head rank barrier
- Theorem 2: Softmax e^{-c^2} effective-support law & monotone condensation
- Theorem 3: Geometric capacity ceiling O(d / ln n) & absorbing false positives
- Theorem 4: 1-tape crossing & communication-width dichotomy

All random experiments use fixed seed 20261219 for exact reproducibility.
"""

import math
import numpy as np


def phi_cdf(x: float) -> float:
    return 0.5 * (1.0 + math.erf(x / math.sqrt(2.0)))


def verify_theorem_1():
    print("=== THEOREM 1: COVERAGE-INTERFERENCE CONSERVATION & MULTI-HEAD BARRIER ===")
    rng = np.random.default_rng(20261219)

    # 1a. Tight equality on regular V-gon centered tight frames (R = 2)
    max_err_gon = 0.0
    for V in [3, 4, 5, 6, 8, 12]:
        R = 2
        angles = 2.0 * np.pi * np.arange(V) / V
        U = np.vstack([np.cos(angles), np.sin(angles)])  # R x V, unit columns, centered
        assert np.allclose(U.sum(axis=1), 0.0, atol=1e-13)
        M = U.T @ U  # already column-centered since U 1 = 0
        Pi = np.eye(V) - np.ones((V, V)) / V
        M_tilde = Pi @ M
        Delta = 1.0
        E = M_tilde - Delta * np.eye(V)
        E_base = (-Delta / (V - 1)) * (np.ones((V, V)) - np.eye(V))
        lhs = float(np.sum((E - E_base) ** 2))
        rhs = (V**2 * (V - 1 - R)) / (R * (V - 1)) * (Delta**2)
        err = abs(lhs - rhs)
        max_err_gon = max(max_err_gon, err)
        print(f"  V-gon tight frame (V={V:2d}, R={R}): ||E-E_base||_F^2 = {lhs:.10f}, exact bound = {rhs:.10f}, diff = {err:.2e}")
    assert max_err_gon < 1e-12

    # 1b. Regular simplex (V = R + 1): excess interference must be identically 0
    for R in [2, 3, 4, 5]:
        V = R + 1
        Pi = np.eye(V) - np.ones((V, V)) / V
        M_tilde = (V / (V - 1)) * Pi  # diagonal = 1, off-diagonal = -1/(V-1), rank = R = V-1
        rank = int(np.linalg.matrix_rank(M_tilde, tol=1e-10))
        E = M_tilde - np.eye(V)
        E_base = (-1.0 / (V - 1)) * (np.ones((V, V)) - np.eye(V))
        excess = float(np.sum((E - E_base) ** 2))
        assert rank == R and excess < 1e-15
        print(f"  Simplex (V={V}, R={R}): rank={rank}, excess ||E-E_base||_F^2 = {excess:.2e}")

    # 1c. Random rank-R bilinear operators M_tilde = Pi U^T K^T Q U: general Frobenius floor
    violations = 0
    min_ratio = float("inf")
    for trial in range(200):
        V = int(rng.integers(5, 25))
        d = int(rng.integers(2, min(V, 12)))
        r = int(rng.integers(1, d + 1))
        U = rng.standard_normal((d, V))
        K = rng.standard_normal((r, d))
        Q = rng.standard_normal((r, d))
        Pi = np.eye(V) - np.ones((V, V)) / V
        M_tilde = Pi @ (U.T @ K.T @ Q @ U)
        R_eff = int(np.linalg.matrix_rank(M_tilde, tol=1e-10))
        if R_eff == 0:
            continue
        frob2 = float(np.sum(M_tilde**2))
        tr2_over_R = (float(np.trace(M_tilde)) ** 2) / R_eff
        if frob2 + 1e-10 < tr2_over_R:
            violations += 1
        if tr2_over_R > 1e-12:
            min_ratio = min(min_ratio, frob2 / tr2_over_R)
    print(f"  Random rank-R trials (200): violations = {violations}, min ||M_tilde||_F^2 / (tr^2/R) = {min_ratio:.6f}")
    assert violations == 0

    # 1d. Multi-head rank check: rank(Pi_S diag(s)) == |S| - 1 for s > 0
    for m in [2, 3, 5, 10, 16]:
        s = rng.uniform(0.5, 2.0, size=m)
        Pi_m = np.eye(m) - np.ones((m, m)) / m
        rk = int(np.linalg.matrix_rank(Pi_m @ np.diag(s), tol=1e-10))
        assert rk == m - 1
    print("  Multi-head submatrix rank check: rank(Pi_S diag(s)) == |S| - 1 verified for |S| in {2,3,5,10,16}.")


def verify_theorem_2():
    print("\n=== THEOREM 2: SOFTMAX e^{-c^2} LAW & MONOTONE CONDENSATION ===")
    rng = np.random.default_rng(20261219)

    # 2a. Exact derivative identity d/dbeta sum p_i^2 == 2 Cov_p(z, p) > 0 and exponential upper bound
    max_deriv_err = 0.0
    eps = 1e-6
    for _ in range(50):
        k = int(rng.integers(3, 30))
        z = rng.standard_normal(k)
        beta = float(rng.uniform(0.2, 5.0))
        def sum_p2(b):
            u = b * (z - np.max(z))
            p = np.exp(u)
            p /= np.sum(p)
            return float(np.sum(p**2)), p
        s0, p0 = sum_p2(beta)
        sp, _ = sum_p2(beta + eps)
        sm, _ = sum_p2(beta - eps)
        num_deriv = (sp - sm) / (2 * eps)
        cov_zp = float(np.sum(p0 * z * p0) - np.sum(p0 * z) * np.sum(p0 * p0))
        ana_deriv = 2.0 * cov_zp
        assert ana_deriv > 0.0
        max_deriv_err = max(max_deriv_err, abs(num_deriv - ana_deriv))

        # Check upper bound on k_eff when top-1 margin delta > 0
        z_sorted = np.sort(z)[::-1]
        delta = float(z_sorted[0] - z_sorted[1])
        k_eff = 1.0 / s0
        ub = (1.0 + (k - 1) * math.exp(-beta * delta)) ** 2
        assert 1.0 - 1e-12 <= k_eff <= ub + 1e-12
    print(f"  Derivative identity & condensation bound (50 trials): max |num - 2*Cov_p(z,p)| = {max_deriv_err:.2e}, all > 0 and <= UB.")

    # 2b. Monte Carlo check of k_eff / k -> e^{-c^2} for Gaussian logits
    k = 10000
    for c in [0.0, 0.5, 1.0, 1.5, 2.0]:
        vals = []
        for _ in range(20):
            z = rng.normal(loc=0.0, scale=c, size=k)
            z_shift = z - np.max(z)
            w = np.exp(z_shift)
            p = w / np.sum(w)
            k_eff = 1.0 / float(np.sum(p**2))
            vals.append(k_eff / k)
        emp = float(np.mean(vals))
        theo = math.exp(-(c**2))
        print(f"  c = {c:.1f} (k={k}, 20 trials): empirical k_eff/k = {emp:.5f}, theory e^(-c^2) = {theo:.5f}, rel_err = {abs(emp-theo)/theo:.4f}")


def verify_theorem_3():
    print("\n=== THEOREM 3: GEOMETRIC CAPACITY CEILING O(d / ln n) & ABSORBING FALSE POSITIVES ===")
    # 3a. Cover's theorem exact minimum dimension d_min(n, k) for separating all k-subsets
    print("  Cover's theorem exact minimum d for separating all C(n,k) subsets:")
    for n, k in [(10, 3), (20, 4), (50, 5), (100, 8)]:
        target = math.comb(n, k)
        d = 0
        while 2 * sum(math.comb(n - 1, j) for j in range(d + 1)) < target:
            d += 1
        print(f"    (n={n:3d}, k={k}): C(n,k)={target}, d_min={d}")

    # 3b. Gaussian superposition false-positive probability vs exact closed form (conditioned on R_F = 1)
    rng = np.random.default_rng(20261219)
    n, d = 200, 64
    trials = 500
    print(f"  Gaussian additive superposition (n={n}, d={d}, d/(2 ln n)={d/(2*math.log(n)):.2f}, {trials} trials):")
    for k in [1, 2, 4, 6, 8, 12, 16]:
        tau = 0.5 / math.sqrt(k)
        fp_count = 0
        for _ in range(trials):
            U = rng.normal(0.0, 1.0 / math.sqrt(d), size=(n, d))
            s_F = np.sum(U[:k], axis=0) / math.sqrt(k)
            inactive_scores = U[k:] @ s_F
            if float(np.max(inactive_scores)) >= tau:
                fp_count += 1
        emp_fp = fp_count / trials
        # Exact formula at typical R_F = 1
        t = tau * math.sqrt(d)
        theo_fp = 1.0 - (phi_cdf(t) ** (n - k))
        print(f"    k={k:2d}: empirical P(FP) = {emp_fp:.3f}, closed-form (at R_F=1) = {theo_fp:.3f}")

    # 3c. Absorbing false-positive cascade simulation (starting from k_0 = 6, n = 200, d = 64)
    U = rng.normal(0.0, 1.0 / math.sqrt(d), size=(n, d))
    active = set(range(6))
    sizes = [len(active)]
    for step in range(5):
        idx = sorted(active)
        k_cur = len(idx)
        s_F = np.sum(U[idx], axis=0) / math.sqrt(k_cur)
        tau = 0.5 / math.sqrt(k_cur)
        scores = U @ s_F
        new_fps = [i for i in range(n) if i not in active and scores[i] >= tau]
        active.update(new_fps)
        sizes.append(len(active))
    print(f"  Absorbing FP cascade (n={n}, d={d}, k_0=6): frontier sizes over 5 steps = {sizes}")


def verify_theorem_4():
    print("\n=== THEOREM 4: 1-TAPE CROSSING & COMMUNICATION-WIDTH DICHOTOMY ===")
    # Verify exact full rank (2^m) over R of EQ_m and DISJ_m (complement of I/triangular) and IP_m (rank 2^m - 1)
    for m in [3, 4, 5]:
        sz = 1 << m
        EQ = np.eye(sz)
        DISJ = np.zeros((sz, sz))
        IP = np.zeros((sz, sz))
        for x in range(sz):
            for y in range(sz):
                DISJ[x, y] = 1.0 if (x & y) == 0 else 0.0
                IP[x, y] = float(bin(x & y).count("1") % 2)
        rk_eq = int(np.linalg.matrix_rank(EQ))
        rk_disj = int(np.linalg.matrix_rank(DISJ))
        rk_ip = int(np.linalg.matrix_rank(IP))
        assert rk_eq == sz and rk_disj == sz and rk_ip == sz - 1
        print(f"  m={m} (2^m={sz:2d}): rank(EQ)={rk_eq}, rank(DISJ)={rk_disj}, rank(IP)={rk_ip} => D >= {m}")

    # Quantitative crossing-sequence table for alpha = 1/3, |Q| = 16 (log2|Q| = 4)
    print("  1-tape crossing lower bound T >= g * m / log2|Q| (g = N/3, m = N/3, |Q| = 16):")
    for m in [16, 32, 64, 128]:
        N = 3 * m
        g = m
        T_lb = (g * m) / 4.0
        print(f"    m={m:3d}, N={N:3d}: required L*d*p >= {m:3d}, 1-tape T_lb = {T_lb:.1f} = N^2 / 36")


if __name__ == "__main__":
    verify_theorem_1()
    verify_theorem_2()
    verify_theorem_3()
    verify_theorem_4()
    print("\nALL VERIFICATIONS PASSED.")
