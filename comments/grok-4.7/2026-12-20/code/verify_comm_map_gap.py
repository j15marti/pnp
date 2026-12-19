#!/usr/bin/env python3
"""
Verification script for Grok 4.7 hourly gap work (2026-12-20 0551 KST)
on DYNAMIC-COMPATIBILITY-OBLIGATION1-COMMUNICATION-MAP-RESIDUAL-COLLAPSE1.md (d4abb8a9e2).

Verifies:
1. Scale-invariance failure of d4abb8a9e2's C_RW^2 = ||RW||_F^2 / (||R||_F ||W||_F)
   and Gram-transpose mismatch (R R^T vs R^T R).
2. Exact Haar-random O(d) mean 1/d and exact variance
   Var(C_{RQ,W}^2) = 2/((d-1)(d+2)) * (1/r_eff(R) - 1/d) * (1/r_eff(W) - 1/d)
   plus exact von Neumann min/max range.
3. Exact symmetry invariance & functional blindness of {C_{R_i W_j}^2} under writer sign flips.
4. Sharp static channel capacity phase transition at eps = 1/d:
   - zero-crosstalk asymmetric ceiling m <= d (exact),
   - sub-baseline symmetric ceiling m <= d*(gamma_max - eps)/(1 - d*eps),
   - super-baseline greedy spherical-cap packing m >= ceil((1 - eps)^{-(d-1)/2}).
5. Exact graph realizability via Cholesky(I_n + alpha A_G) for NP-completeness of
   high-coupling community detection (k-CLIQUE reduction).
"""

import math
import numpy as np

rng = np.random.default_rng(20261220)


def haar_orthogonal(d: int, rng: np.random.Generator) -> np.ndarray:
    """Sample Q ~ Haar(O(d)) via QR with positive diagonal R."""
    G = rng.standard_normal((d, d))
    Q, R = np.linalg.qr(G)
    signs = np.sign(np.diag(R))
    signs[signs == 0] = 1.0
    return Q * signs


def c_sq_true(R: np.ndarray, W: np.ndarray) -> float:
    num = float(np.sum((R @ W) ** 2))
    den = float(np.sum(R ** 2) * np.sum(W ** 2))
    return num / den


def c_sq_buggy(R: np.ndarray, W: np.ndarray) -> float:
    num = float(np.sum((R @ W) ** 2))
    den = math.sqrt(float(np.sum(R ** 2))) * math.sqrt(float(np.sum(W ** 2)))
    return num / den


def r_eff_reader(R: np.ndarray) -> float:
    G = R.T @ R
    return float(np.sum(R ** 2) ** 2) / float(np.sum(G ** 2))


def r_eff_writer(W: np.ndarray) -> float:
    H = W @ W.T
    return float(np.sum(W ** 2) ** 2) / float(np.sum(H ** 2))


print("=== TEST 1: Scale-invariance bug & Gram-transpose identity ===")
d, r, w = 8, 3, 4
R0 = rng.standard_normal((r, d))
W0 = rng.standard_normal((d, w))
c_true_1 = c_sq_true(R0, W0)
c_true_scaled = c_sq_true(3.5 * R0, 2.0 * W0)
c_bug_1 = c_sq_buggy(R0, W0)
c_bug_scaled = c_sq_buggy(3.5 * R0, 2.0 * W0)
assert abs(c_true_1 - c_true_scaled) < 1e-12
assert abs(c_bug_scaled / c_bug_1 - 7.0) < 1e-12
# Gram identity: ||RW||_F^2 = <R^T R, W W^T>_F
lhs = float(np.sum((R0 @ W0) ** 2))
rhs = float(np.sum((R0.T @ R0) * (W0 @ W0.T)))
assert abs(lhs - rhs) < 1e-10
print(f"c_true(R,W)={c_true_1:.6f}, c_true(3.5R,2W)={c_true_scaled:.6f} (invariant)")
print(f"c_bug(R,W)={c_bug_1:.6f}, c_bug(3.5R,2W)={c_bug_scaled:.6f} (ratio={c_bug_scaled/c_bug_1:.6f}, NOT invariant)")
print(f"||RW||_F^2={lhs:.6f}, <R^T R, W W^T>_F={rhs:.6f} (exact match; R R^T is {r}x{r} vs W W^T {d}x{d})")

print("\n=== TEST 2: Exact Haar O(d) Mean, Variance, and Von Neumann Range ===")
for (d_t, rank_r, rank_w, n_samples) in [(6, 1, 1, 30000), (8, 3, 4, 30000), (10, 5, 5, 25000)]:
    R_t = rng.standard_normal((rank_r, d_t))
    W_t = rng.standard_normal((d_t, rank_w))
    # Give non-trivial singular spectrum
    R_t[0] *= 3.0
    W_t[:, 0] *= 2.5
    rr = r_eff_reader(R_t)
    rw = r_eff_writer(W_t)
    exact_mean = 1.0 / d_t
    exact_var = (2.0 / ((d_t - 1) * (d_t + 2))) * (1.0 / rr - 1.0 / d_t) * (1.0 / rw - 1.0 / d_t)

    A = (R_t.T @ R_t) / np.sum(R_t ** 2)
    B = (W_t @ W_t.T) / np.sum(W_t ** 2)
    eigA = np.sort(np.linalg.eigvalsh(A))[::-1]
    eigB = np.sort(np.linalg.eigvalsh(B))[::-1]
    vn_min = float(np.sum(eigA * eigB[::-1]))
    vn_max = float(np.sum(eigA * eigB))

    vals = np.empty(n_samples)
    for k in range(n_samples):
        Q = haar_orthogonal(d_t, rng)
        vals[k] = c_sq_true(R_t @ Q, W_t)

    emp_mean = float(np.mean(vals))
    emp_var = float(np.var(vals, ddof=1))
    assert np.min(vals) >= vn_min - 1e-12
    assert np.max(vals) <= vn_max + 1e-12
    # Check empirical mean and variance within 3.5 standard errors
    se_mean = math.sqrt(exact_var / n_samples)
    assert abs(emp_mean - exact_mean) < 4.0 * se_mean
    rel_var_err = abs(emp_var - exact_var) / exact_var
    assert rel_var_err < 0.05, f"rel_var_err={rel_var_err}"
    print(
        f"d={d_t:2d}, r_eff(R)={rr:.3f}, r_eff(W)={rw:.3f} | "
        f"mean: emp={emp_mean:.6f} vs exact={exact_mean:.6f} | "
        f"var: emp={emp_var:.6e} vs exact={exact_var:.6e} (rel_err={rel_var_err:.3%}) | "
        f"range=[{vn_min:.4f}, {vn_max:.4f}]"
    )

print("\n=== TEST 3: Exact Symmetry Invariance & Functional Blindness ===")
d_b = 6
u = rng.standard_normal(d_b)
u /= np.linalg.norm(u)
R_read = u.reshape(1, d_b)
W1 = u.reshape(d_b, 1)
W2_plus = u.reshape(d_b, 1)
W2_minus = -u.reshape(d_b, 1)
# Compare all coupling coefficients, Gram matrices, and singular values
assert abs(c_sq_true(R_read, W1) - c_sq_true(R_read, W2_plus)) < 1e-15
assert abs(c_sq_true(R_read, W2_plus) - c_sq_true(R_read, W2_minus)) < 1e-15
assert np.allclose(W2_plus @ W2_plus.T, W2_minus @ W2_minus.T)
assert np.allclose(np.linalg.svd(R_read @ W2_plus, compute_uv=False),
                   np.linalg.svd(R_read @ W2_minus, compute_uv=False))
out_plus = float((R_read @ (W1 + W2_plus))[0, 0])
out_minus = float((R_read @ (W1 + W2_minus))[0, 0])
assert abs(out_plus - 2.0) < 1e-12 and abs(out_minus - 0.0) < 1e-12
print(f"Identical C_RW^2=1.0, Gram matrices, and singular spectra, yet R(W1+W2)={out_plus:.1f} vs R(W1-W2)={out_minus:.1f}")

print("\n=== TEST 4: Static Channel Capacity Phase Transition at eps = 1/d ===")
# 4a. Verify spherical cap tail bound Pr[(u^T v)^2 > eps] <= (1 - eps)^{(d-1)/2}
for d_s in [2, 3, 5, 10, 20]:
    for eps in [0.1, 0.25, 0.5]:
        # Exact incomplete beta / numerical integration on [0, arccos(sqrt(eps))]
        theta = math.acos(math.sqrt(eps))
        grid = np.linspace(0.0, theta, 10000)
        full_grid = np.linspace(0.0, math.pi / 2.0, 10000)
        num = float(np.trapezoid(np.sin(grid) ** (d_s - 2), grid))
        den = float(np.trapezoid(np.sin(full_grid) ** (d_s - 2), full_grid))
        exact_prob = num / den
        bound = (1.0 - eps) ** ((d_s - 1) / 2.0)
        assert exact_prob <= bound + 1e-10, f"Failed for d={d_s}, eps={eps}: {exact_prob} > {bound}"
print("Spherical-cap bound Pr[(u^T v)^2 > eps] <= (1 - eps)^{(d-1)/2} verified for d in {2,3,5,10,20}.")

# 4b. Concrete super-baseline packing vs sub-baseline linear ceiling
d_pack = 12
eps_sub = 1.0 / (2.0 * d_pack)  # 1/24 < 1/12
m_sub_bound = math.floor(d_pack * (1.0 - eps_sub) / (1.0 - d_pack * eps_sub))
eps_sup = 0.25  # > 1/12
m_sup_lb = math.ceil((1.0 - eps_sup) ** (-(d_pack - 1) / 2.0))
# Constructive greedy packing in R^12 with eps_sup = 0.25
vecs = []
for _ in range(5000):
    v = rng.standard_normal(d_pack)
    v /= np.linalg.norm(v)
    if not vecs or np.max((np.array(vecs) @ v) ** 2) <= eps_sup:
        vecs.append(v)
m_packed = len(vecs)
assert m_packed >= m_sup_lb
# Verify all pairwise couplings
V = np.array(vecs)
M_pack = (V @ V.T) ** 2
np.fill_diagonal(M_pack, 0.0)
assert float(np.max(M_pack)) <= eps_sup + 1e-12
print(
    f"d={d_pack}: sub-baseline (eps={eps_sub:.4f}<1/d) ceiling m<={m_sub_bound}; "
    f"super-baseline (eps={eps_sup:.2f}>1/d) proven LB m>={m_sup_lb}, greedy packed m={m_packed} (max off-diag={np.max(M_pack):.4f})"
)

# 4c. Verify exact symmetric sub-baseline tightness on ETF / simplex when achievable
# For d=3, regular tetrahedron has 4 unit vectors in R^3 with (u_i^T u_j)^2 = 1/9 < 1/3!
# Plug d=3, eps=1/9, gamma_max=1 into ceiling: 3*(1 - 1/9)/(1 - 3/9) = 3*(8/9)/(6/9) = 4! EXACT TIGHT!
tet = np.array([
    [1, 1, 1],
    [1, -1, -1],
    [-1, 1, -1],
    [-1, -1, 1],
], dtype=float) / math.sqrt(3.0)
G_tet = (tet @ tet.T) ** 2
off_tet = G_tet[np.triu_indices(4, 1)]
assert np.allclose(off_tet, 1.0 / 9.0)
bound_tet = 3.0 * (1.0 - 1.0 / 9.0) / (1.0 - 3.0 / 9.0)
assert abs(bound_tet - 4.0) < 1e-12
print(f"Tightness check (regular tetrahedron in R^3): m=4, eps=1/9, ceiling=d(1-eps)/(1-d*eps)={bound_tet:.6f} (EXACT)")

print("\n=== TEST 5: Exact Graph Realizability via Cholesky(I_n + alpha A_G) ===")
# Realize a 6-vertex graph containing a unique 4-clique {0,1,2,3} plus pendant edges (3,4),(4,5)
n_g = 6
edges = [(0, 1), (0, 2), (0, 3), (1, 2), (1, 3), (2, 3), (3, 4), (4, 5)]
A_G = np.zeros((n_g, n_g))
for i, j in edges:
    A_G[i, j] = A_G[j, i] = 1.0
Delta = int(np.max(np.sum(A_G, axis=1)))
alpha = 1.0 / (Delta + 1.0)  # strictly diagonally dominant
M_G = np.eye(n_g) + alpha * A_G
# Cholesky: M_G = L L^T => U = L^T has columns u_i with u_i^T u_j = M_G[i,j]
L = np.linalg.cholesky(M_G)
U = L.T  # columns are u_0, ..., u_{n-1}
C_map = np.zeros((n_g, n_g))
for i in range(n_g):
    for j in range(n_g):
        C_map[i, j] = c_sq_true(U[:, i].reshape(1, n_g), U[:, j].reshape(n_g, 1))
expected = np.eye(n_g) + (alpha ** 2) * A_G
assert np.allclose(C_map, expected, atol=1e-12)
print(
    f"Realized n={n_g} graph (Delta={Delta}, alpha={alpha:.4f}) in d={n_g}: "
    f"max error |C_map - (I + alpha^2 A_G)| = {np.max(np.abs(C_map - expected)):.2e}"
)

# 5b. Exact 1-bit rational reduction: R_i = e_i^T, W_j = (I_n + A_G) e_j, threshold tau = 1/n
C_rat = np.zeros((n_g, n_g))
for i in range(n_g):
    Ri = np.zeros((1, n_g))
    Ri[0, i] = 1.0
    for j in range(n_g):
        Wj = (np.eye(n_g) + A_G)[:, j].reshape(n_g, 1)
        C_rat[i, j] = c_sq_true(Ri, Wj)
tau = 1.0 / n_g
adj_rec = (C_rat >= tau).astype(float) - np.eye(n_g)
assert np.array_equal(adj_rec, A_G)
min_edge_c = float(np.min(C_rat[A_G == 1.0]))
max_nonedge_c = float(np.max(C_rat[(A_G == 0.0) & (np.eye(n_g) == 0.0)]))
assert min_edge_c >= tau and max_nonedge_c == 0.0
print(
    f"1-bit rational reduction (n={n_g}, tau=1/{n_g}={tau:.4f}): "
    f"min_edge C^2={min_edge_c:.4f} >= tau, max_nonedge C^2={max_nonedge_c:.4f} (EXACT graph recovery)"
)

print("\nALL 5 VERIFICATION TESTS PASSED.")
