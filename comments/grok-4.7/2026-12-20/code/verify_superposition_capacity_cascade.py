#!/usr/bin/env python3
"""
Verification of Geometric Capacity Ceiling and Absorbing False-Positive Cascade
for Single-Vector Continuous-Thought Parallel BFS (j15marti/pnp, 2026-12-20 KST).
"""
import math
import numpy as np
from scipy.special import betainc, gammaln


def exact_spherical_tail(d: int, t: float) -> float:
    """Exact P(u_1 >= t) for u ~ Unif(S^{d-1}), t in (0, 1)."""
    return 0.5 * float(betainc(0.5 * (d - 1), 0.5, 1.0 - t * t))


def tail_lower_bound(d: int, t: float) -> float:
    """Proved non-asymptotic lower bound for all d >= 3, t in (0, 1)."""
    return math.sqrt((d - 2) / (2.0 * math.pi)) * t * ((1.0 - t * t) ** (0.5 * (d - 1))) / ((d - 2) * t * t + 1.0)


def tail_upper_bound(d: int, t: float) -> float:
    """Proved non-asymptotic upper bound for all d >= 3, t in (0, 1)."""
    return ((1.0 - t * t) ** (0.5 * (d - 1))) / (math.sqrt(2.0 * math.pi * (d - 1)) * t)


def subgaussian_upper_bound(d: int, t: float) -> float:
    """Proved unconditional bound exp(-(d-1) t^2 / 2) for all d >= 3, t in [0, 1]."""
    return math.exp(-0.5 * (d - 1) * t * t)


def verify_tail_bounds():
    d_grid = [3, 4, 5, 8, 16, 32, 64, 128, 256, 512, 1024]
    t_grid = np.linspace(0.005, 0.95, 190)
    checked = 0
    max_ratio_ub_lb = 0.0
    for d in d_grid:
        log_cd = gammaln(0.5 * d) - 0.5 * math.log(math.pi) - gammaln(0.5 * (d - 1))
        cd = math.exp(log_cd)
        cd_lb = math.sqrt((d - 2) / (2.0 * math.pi))
        cd_ub = math.sqrt((d - 1) / (2.0 * math.pi))
        assert cd_lb <= cd * (1 + 1e-12) and cd <= cd_ub * (1 + 1e-12), f"c_d failed at d={d}"
        for t in t_grid:
            p = exact_spherical_tail(d, float(t))
            lb = tail_lower_bound(d, float(t))
            ub = tail_upper_bound(d, float(t))
            sg = subgaussian_upper_bound(d, float(t))
            assert lb <= p * (1.0 + 1e-12) + 1e-300, f"LB failed d={d}, t={t}: {lb} > {p}"
            assert p <= ub * (1.0 + 1e-12) + 1e-300, f"UB failed d={d}, t={t}: {p} > {ub}"
            assert p <= sg * (1.0 + 1e-12) + 1e-300, f"SG failed d={d}, t={t}: {p} > {sg}"
            if t >= 1.0 / math.sqrt(d - 2) and lb > 1e-250:
                ratio = ub / lb
                if ratio > max_ratio_ub_lb:
                    max_ratio_ub_lb = ratio
            checked += 1
    print(f"[1] Spherical-cap tail bounds: {checked} (d,t) grid points checked, 0 violations; max UB/LB for t>=1/sqrt(d-2) = {max_ratio_ub_lb:.4f} (theoretical <= 2*sqrt((d-1)/(d-2)))")


def verify_norm_moments(rng: np.random.Generator):
    d, k, trials = 128, 12, 20000
    U = rng.standard_normal((trials, k, d))
    U /= np.linalg.norm(U, axis=2, keepdims=True)
    h = U.sum(axis=1)
    R2 = np.sum(h * h, axis=1)
    emp_mean = float(np.mean(R2))
    emp_var = float(np.var(R2, ddof=1))
    th_mean = float(k)
    th_var = 2.0 * k * (k - 1) / d
    print(f"[2] Norm-squared moments (d={d}, k={k}, trials={trials}): emp E[R^2]={emp_mean:.4f} (exact {th_mean:.4f}), emp Var(R^2)={emp_var:.4f} (exact {th_var:.4f})")


def verify_single_step_phase_transition(rng: np.random.Generator):
    print("[3] Single-step exact recovery vs k (n=2048, d=512, tau=0.5, 200 trials each):")
    n, d, tau = 2048, 512, 0.5
    k_crit_tau = (tau * tau * d) / (2.0 * math.log(n))
    k_crit_oracle = d / (2.0 * math.log(n))
    print(f"    K_crit(tau=0.5) = tau^2*d/(2 ln n) = {k_crit_tau:.2f}; oracle ceiling d/(2 ln n) = {k_crit_oracle:.2f}")
    ks = [4, 6, 8, 10, 12, 16, 24, 34, 48, 64]
    trials = 200
    exact_tau_ok = {k: 0 for k in ks}
    oracle_ok = {k: 0 for k in ks}
    fp_sums = {k: 0.0 for k in ks}
    fn_sums = {k: 0.0 for k in ks}
    for _ in range(trials):
        U = rng.standard_normal((n, d))
        U /= np.linalg.norm(U, axis=1, keepdims=True)
        # Prefix sums of U for all k in one matrix draw
        for k in ks:
            h = U[:k].sum(axis=0)
            scores = U @ h
            s_in = scores[:k]
            s_out = scores[k:]
            fn = int(np.sum(s_in < tau))
            fp = int(np.sum(s_out >= tau))
            fp_sums[k] += fp
            fn_sums[k] += fn
            if fn == 0 and fp == 0:
                exact_tau_ok[k] += 1
            if float(np.min(s_in)) > float(np.max(s_out)):
                oracle_ok[k] += 1
    for k in ks:
        ach_fail_ub = min(1.0, (n - k) * math.exp(-tau * tau * d / (2.0 * k)) + k * math.exp(-(1 - tau) ** 2 * d / (2.0 * max(1, k - 1))))
        eta = 0.35
        t_con = math.sqrt((1.0 + eta) / k)
        p_con = exact_spherical_tail(d, t_con) if t_con < 1.0 else 0.0
        oracle_ub = min(1.0, 2.0 / (eta * eta * d) + math.exp(-(n - k) * p_con))
        print(
            f"    k={k:2d} | P_emp(tau=0.5 ok)={exact_tau_ok[k]/trials:5.3f} (ach LB>={1-ach_fail_ub:5.3f}) "
            f"| P_emp(oracle ok)={oracle_ok[k]/trials:5.3f} (conv UB<={oracle_ub:5.3f}) "
            f"| E[FP]={fp_sums[k]/trials:6.2f}, E[FN]={fn_sums[k]/trials:4.2f}"
        )


def verify_absorbing_cascade(rng: np.random.Generator):
    n, d, tau = 2048, 512, 0.5
    k_crit = (tau * tau * d) / (2.0 * math.log(n))
    print(f"[4] Multi-step absorbing false-positive cascade (n={n}, d={d}, tau={tau}, K_crit={k_crit:.2f}, 60 trials each):")
    steps = 6
    trials = 60
    for mode in ["fresh_layers", "weight_tied"]:
        print(f"    Mode: {mode}")
        for k0 in [4, 7, 10, 14, 20]:
            traj = np.zeros((trials, steps + 1), dtype=float)
            clean_all = 0
            exploded_by_4 = 0
            for tr in range(trials):
                if mode == "weight_tied":
                    U_fixed = rng.standard_normal((n, d))
                    U_fixed /= np.linalg.norm(U_fixed, axis=1, keepdims=True)
                    active = np.zeros(n, dtype=bool)
                    active[:k0] = True
                    traj[tr, 0] = k0
                    for t in range(1, steps + 1):
                        h = U_fixed[active].sum(axis=0)
                        scores = U_fixed @ h
                        active = active | (scores >= tau)
                        traj[tr, t] = int(np.sum(active))
                else:
                    # Exact fresh-layer distribution: draw K unit vectors for h_t, then exact Binomial(n-K, p_d(tau/R)) for new FPs
                    K = k0
                    traj[tr, 0] = K
                    for t in range(1, steps + 1):
                        U_act = rng.standard_normal((K, d))
                        U_act /= np.linalg.norm(U_act, axis=1, keepdims=True)
                        R = float(np.linalg.norm(U_act.sum(axis=0)))
                        p_fp = exact_spherical_tail(d, tau / R) if tau < R else 0.0
                        fp = int(rng.binomial(n - K, p_fp))
                        K = K + fp
                        traj[tr, t] = K
                if traj[tr, steps] == k0:
                    clean_all += 1
                if traj[tr, 4] >= 0.25 * n:
                    exploded_by_4 += 1
            med = np.median(traj, axis=0)
            med_str = " -> ".join(f"{int(x)}" for x in med)
            print(f"      k0={k0:2d}: median |A_t| (t=0..6) = [{med_str}] | P(0 FP in 6 steps)={clean_all/trials:.2f} | P(|A_4|>=n/4)={exploded_by_4/trials:.2f}")


def verify_deterministic_ceilings():
    print("[5] Deterministic Welch & Sauer-Shelah capacity comparisons:")
    for n, d in [(1024, 64), (2048, 128), (2048, 512), (4096, 512)]:
        mu_welch = math.sqrt((n - d) / (d * (n - 1)))
        k_welch = 0.5 / mu_welch + 0.5
        k_sph_tau05 = (0.25 * d) / (2.0 * math.log(n))
        k_sph_oracle = d / (2.0 * math.log(n))
        print(
            f"    n={n:4d}, d={d:3d}: Welch k<={k_welch:5.2f} (O(sqrt d)) "
            f"| Sph(tau=0.5) K_crit={k_sph_tau05:5.2f} "
            f"| Sph(oracle) d/(2 ln n)={k_sph_oracle:5.2f} "
            f"| Sauer-Shelah universal k<={d+1}"
        )


def main():
    rng = np.random.default_rng(20261220)
    verify_tail_bounds()
    verify_norm_moments(rng)
    verify_single_step_phase_transition(rng)
    verify_absorbing_cascade(rng)
    verify_deterministic_ceilings()


if __name__ == "__main__":
    main()
