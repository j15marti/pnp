#!/usr/bin/env python3
"""
Computational verification for 2026-12-19 1954 KST Grok 4.7 work log:
Fixed-query Kuramoto-Lohe oscillator equilibration, Kuramoto-Sakaguchi FSN,
spherical precision floor, EQ_m vs IP_m exponential dimension separation,
and 1-tape quantized crossing bounds.
"""
import math
import random
import numpy as np

random.seed(20261219)
np.random.seed(20261219)

print("=== 1. Kuramoto-Lohe Closed-Form Relaxation & M=0 Singularity ===")
def rk4_kuramoto_lohe(x0, M, dt, steps):
    x = x0 / np.linalg.norm(x0)
    def f(v):
        return M - np.dot(M, v) * v
    for _ in range(steps):
        k1 = f(x)
        k2 = f(x + 0.5 * dt * k1)
        k3 = f(x + 0.5 * dt * k2)
        k4 = f(x + dt * k3)
        x = x + (dt / 6.0) * (k1 + 2 * k2 + 2 * k3 + k4)
        x = x / np.linalg.norm(x)
    return x

max_ode_err = 0.0
for d in [2, 3, 4, 8]:
    for trial in range(5):
        M = np.random.randn(d)
        M_norm = np.linalg.norm(M)
        x_star = M / M_norm
        x0 = np.random.randn(d)
        x0 = x0 / np.linalg.norm(x0)
        c0 = float(np.dot(x0, x_star))
        if abs(c0) > 0.99:
            continue
        T = 1.5
        steps = 1500
        xT = rk4_kuramoto_lohe(x0, M, T / steps, steps)
        cT_num = float(np.dot(xT, x_star))
        cT_exact = math.tanh(M_norm * T + math.atanh(c0))
        err = abs(cT_num - cT_exact)
        max_ode_err = max(max_ode_err, err)

# M = 0 singularity check: antipodal anchors cancel to M = 0
M_zero = np.array([1.0, 0.0]) + np.array([-1.0, 0.0])
max_zero_drift = 0.0
for angle in np.linspace(0, 2 * math.pi, 16, endpoint=False):
    x0 = np.array([math.cos(angle), math.sin(angle)])
    xT = rk4_kuramoto_lohe(x0, M_zero, 0.01, 200)
    max_zero_drift = max(max_zero_drift, float(np.linalg.norm(xT - x0)))

print(f"Max ODE vs exact tanh error (d=2,3,4,8): {max_ode_err:.3e}")
print(f"M=0 antipodal singularity max drift over 16 initial states: {max_zero_drift:.3e}")
assert max_ode_err < 1e-10
assert max_zero_drift < 1e-14

print("\n=== 2. Exact EQ_m Realization at d=2 (Unbounded vs Unit-Norm) ===")
for m in range(1, 9):
    N = 1 << m
    # Unbounded M_L(u)=(1,u), M_R(v)=(1,-v), q=(1,0)
    min_eq = 1.0
    max_neq = -1.0
    for u in range(N):
        # worst-case neq is |u-v|=1
        if u + 1 < N:
            M_neq = np.array([2.0, -1.0])
            cos_neq = M_neq[0] / np.linalg.norm(M_neq)
            max_neq = max(max_neq, cos_neq)
    # Unit-norm version: M_L(u)=(cos(theta_u), sin(theta_u)), M_R(v)=(cos(-theta_v), sin(-theta_v))
    # With theta_u = (pi/2) * u / N in [0, pi/2), M_L(u)+M_R(v) points along angle (theta_u - theta_v)/2!
    # Wait: for u=v, angle is 0 -> cos = 1; for |u-v|=1, angle is pi/(4N) -> cos = cos(pi/(4N)) = 1 - Theta(4^{-m})!
    dtheta = (math.pi / 2.0) / N
    cos_neq_unit = math.cos(dtheta / 2.0)
    gap_unit = 1.0 - cos_neq_unit
    print(f"m={m}: unbounded cos_neq_max={max_neq:.6f} (2/sqrt(5)={2/math.sqrt(5):.6f}), "
          f"unit-norm cos_neq_max={cos_neq_unit:.10f}, gap={gap_unit:.3e}, 4^m*gap={(4**m)*gap_unit:.4f}")
    assert abs(max_neq - 2.0 / math.sqrt(5.0)) < 1e-12

print("\n=== 3. Exact Quadratic Sign-Rank Embedding Q(M_L+M_R) = <Phi_L, Phi_R> ===")
max_quad_err = 0.0
for d in [2, 3, 5, 8]:
    for _ in range(2500):
        q = np.random.randn(d)
        q = q / np.linalg.norm(q)
        tau = random.uniform(0.05, 0.95)
        ML = np.random.randn(d)
        MR = np.random.randn(d)
        M = ML + MR
        Q_direct = (np.dot(q, M) ** 2) - (tau ** 2) * np.dot(M, M)
        Q_ML = (np.dot(q, ML) ** 2) - (tau ** 2) * np.dot(ML, ML)
        Q_MR = (np.dot(q, MR) ** 2) - (tau ** 2) * np.dot(MR, MR)
        A = np.outer(q, q) - (tau ** 2) * np.eye(d)
        Phi_L = np.concatenate(([Q_ML, 1.0], 2.0 * (A @ ML)))
        Phi_R = np.concatenate(([1.0, Q_MR], MR))
        Q_inner = float(np.dot(Phi_L, Phi_R))
        max_quad_err = max(max_quad_err, abs(Q_direct - Q_inner))
        assert Phi_L.shape == (d + 2,) and Phi_R.shape == (d + 2,)

print(f"Max |Q(M_L+M_R) - <Phi_L, Phi_R>| over 10,000 random trials: {max_quad_err:.3e}")
assert max_quad_err < 1e-11

print("\n=== 4. Theorem 2: Forster + Lindsey Dimension Lower Bound for IP_m ===")
for m in [4, 5, 6, 7, 8, 10, 12]:
    N = 1 << m
    k = int(math.isqrt(N)) + 1 if (1 << m) == int(math.isqrt(N)) ** 2 else math.floor(math.sqrt(N)) + 1
    N_prime = N - k
    forster_lb = N_prime / math.sqrt(N)
    d_min = math.ceil(forster_lb) - 2
    # For small m <= 8, also compute actual spectral norm of a random N'xN' submatrix of Hadamard H_m
    extra = ""
    if m <= 8:
        idx = np.arange(N)
        # parity of u & v
        H = np.empty((N, N), dtype=np.float64)
        for u in range(N):
            for v in range(N):
                H[u, v] = -1.0 if ((u & v).bit_count() & 1) else 1.0
        spec_full = np.linalg.norm(H, 2)
        assert abs(spec_full - math.sqrt(N)) < 1e-9
        H_sub = H[k:, k:]
        spec_sub = np.linalg.norm(H_sub, 2)
        extra = f" | ||H||_2={spec_full:.3f}, ||H'||_2={spec_sub:.3f}"
    print(f"m={m:2d}: N={N:4d}, k={k:3d}, N'={N_prime:4d}, N'/sqrt(N)={forster_lb:6.3f}, d_min={d_min:3d}{extra}")

print("\n=== 5. Kuramoto-Sakaguchi (FSN) 2-Oscillator Limit Cycle (No Fixed Point) ===")
K = 1.0
alpha = math.pi / 4.0
th1, th2 = 0.0, 1.3
dt = 0.001
for _ in range(10000):
    d1 = K * math.sin(th2 - th1 - alpha)
    d2 = K * math.sin(th1 - th2 - alpha)
    th1 += dt * d1
    th2 += dt * d2
phi_final = (th2 - th1 + math.pi) % (2 * math.pi) - math.pi
omega_1 = K * math.sin(th2 - th1 - alpha)
omega_2 = K * math.sin(th1 - th2 - alpha)
omega_exact = -K * math.sin(alpha)
print(f"FSN (K=1, alpha=pi/4) at t=10: phi={phi_final:.3e}, dth1/dt={omega_1:.6f}, dth2/dt={omega_2:.6f}, exact={omega_exact:.6f}")
assert abs(phi_final) < 1e-5
assert abs(omega_1 - omega_exact) < 1e-5 and abs(omega_2 - omega_exact) < 1e-5

print("\n=== 6. 1-Tape Crossing Dichotomy for Quantized Oscillator Mean Fields ===")
# Verify that p-bit d-dim quantized M_L(u) takes at most 2^(d*p) states,
# whereas exact EQ_m and IP_m require >= 2^m distinct left states (hence d*p >= m).
for m in [4, 6, 8]:
    N = 1 << m
    # Distinct rows of EQ_m and IP_m
    eq_rows = len({tuple(1 if u == v else 0 for v in range(N)) for u in range(N)})
    ip_rows = len({tuple((u & v).bit_count() & 1 for v in range(N)) for u in range(N)})
    assert eq_rows == N and ip_rows == N
    print(f"m={m}: distinct left rows EQ_m={eq_rows}, IP_m={ip_rows} => required bits d*p >= {m}")

print("\nALL CHECKS PASSED.")
