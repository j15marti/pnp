#!/usr/bin/env python3
"""
Verification script for Grok 4.7 hourly gap work (2026-12-19 15:52 KST):
Review of cf7ea6c9b0 (EB4-FREE-GANN-RESIDUAL-TRANSPORT132.md) and
exact theorems on:
  1. Linear Krylov dynamical-closure horizon k* = d - r + 1 and nonlinear
     2-layer ReLU looped channel-dominance non-closure (Theorem 1).
  2. Exact 1-in-3 SAT = 2-SAT AND F2-GE equivalence, Fano PG(2,2) trap,
     and 15-variable Cremona-Richmond GQ(2,2) + 6-clause fixed-point trap
     simultaneously defeating 2-SAT, F2-GE, Q-GE, and LP relaxation (Theorem 2).
  3. Exact opposing-write 2-layer ReLU channel-dominance Equality (EQ_m)
     gadget verifying the L * B >= m cross-cut transport lower bound (Theorem 3).
"""

import itertools
from fractions import Fraction
import numpy as np


def verify_theorem_1():
    print("=== Theorem 1: Linear Krylov Closure Horizon & Nonlinear ReLU Non-Closure ===")

    # Part (a): Linear looped system h_{t+1} = (I + A) h_t, read R h_t in R^r
    def krylov_horizon(A, R):
        d = A.shape[0]
        O_rows = [R]
        prev_rank = np.linalg.matrix_rank(R)
        for k in range(1, d + 2):
            next_block = R @ np.linalg.matrix_power(A, k)
            O_next = np.vstack(O_rows + [next_block])
            new_rank = np.linalg.matrix_rank(O_next)
            if new_rank == prev_rank:
                return k
            O_rows.append(next_block)
            prev_rank = new_rank
        return d + 1

    # Verify tightness k* = d - r + 1 across a grid of (d, r)
    cases = [(4, 1), (4, 2), (6, 1), (6, 2), (6, 3), (8, 3), (12, 3), (16, 4)]
    for d, r in cases:
        m = d - r + 1
        A = np.zeros((d, d), dtype=float)
        for i in range(m - 1):
            A[r - 1 + i, r + i] = 1.0
        R = np.zeros((r, d), dtype=float)
        for i in range(r):
            R[i, i] = 1.0
        k_star = krylov_horizon(A, R)
        assert k_star == d - r + 1, f"Expected {d-r+1}, got {k_star}"
    print(f"[PASS] Linear Krylov closure horizon k* = d - r + 1 tight on all {len(cases)} (d,r) pairs.")

    # Part (b): Nonlinear 2-layer ReLU looped residual block
    # Width d = L + 2, rank r = 2 read observing channels (0, 1)
    for L in [2, 4, 6, 10]:
        d = L + 2
        W_in = np.zeros((L, d), dtype=float)
        for k in range(L):
            W_in[k, 2 + k] = 1.0
        W_out = np.zeros((d, L), dtype=float)
        W_out[1, 0] = 15.0  # rival channel 1 gets +15 * ReLU(h[2])
        for k in range(L):
            W_out[2 + k, k] = -1.0
            if k + 1 < L:
                W_out[2 + k, k + 1] = 1.0
        R_obs = np.zeros((2, d), dtype=float)
        R_obs[0, 0] = 1.0
        R_obs[1, 1] = 1.0

        def rollout(h0, steps):
            traj = [h0.copy()]
            deltas = []
            h = h0.copy()
            for _ in range(steps):
                delta = W_out @ np.maximum(W_in @ h, 0.0)
                deltas.append(delta.copy())
                h = h + delta
                traj.append(h.copy())
            return traj, deltas

        h0_a = np.zeros(d, dtype=float)
        h0_a[0] = 10.0
        h0_b = np.zeros(d, dtype=float)
        h0_b[0] = 10.0
        h0_b[d - 1] = 1.0

        tr_a, del_a = rollout(h0_a, L)
        tr_b, del_b = rollout(h0_b, L)

        for t in range(L):
            assert np.allclose(R_obs @ tr_a[t], R_obs @ tr_b[t])
            assert int(np.argmax(np.abs(tr_a[t]))) == 0
            assert int(np.argmax(np.abs(tr_b[t]))) == 0
        for t in range(L - 1):
            assert np.allclose(R_obs @ del_a[t], 0.0)
            assert np.allclose(R_obs @ del_b[t], 0.0)
        assert int(np.argmax(np.abs(tr_a[L]))) == 0
        assert int(np.argmax(np.abs(tr_b[L]))) == 1
    print("[PASS] Nonlinear 2-layer ReLU looped residual block: identical reads for t=0..L-1 and winner flip at t=L verified for L in {2,4,6,10}.")


def verify_theorem_2():
    print("\n=== Theorem 2: 2-SAT + GE Equivalence & Cremona-Richmond Fixed-Point Trap ===")

    # Part (a): Exact equivalence on all 8 assignments
    for x, y, z in itertools.product([0, 1], repeat=3):
        lhs = (x + y + z == 1)
        rhs = (not (x and y)) and (not (y and z)) and (not (z and x)) and ((x ^ y ^ z) == 1)
        assert lhs == rhs
    print("[PASS] 1-in-3 SAT <=> 2-SAT AND F2-XOR verified exhaustively on all 8 assignments.")

    # Part (b1): Fano plane PG(2,2) (n=7, m=7)
    fano_lines = [
        (0, 1, 2), (0, 3, 4), (0, 5, 6),
        (1, 3, 5), (1, 4, 6), (2, 3, 6), (2, 4, 5),
    ]
    fano_2sat_sols, fano_f2_sols, fano_joint = [], [], []
    for mask in range(1 << 7):
        v = [(mask >> i) & 1 for i in range(7)]
        ok2 = all(sum(v[c] for c in line) <= 1 for line in fano_lines)
        okf2 = all((sum(v[c] for c in line) % 2) == 1 for line in fano_lines)
        if ok2:
            fano_2sat_sols.append(v)
        if okf2:
            fano_f2_sols.append(v)
        if ok2 and okf2:
            fano_joint.append(v)
    assert len(fano_2sat_sols) == 8 and len(fano_f2_sols) == 8 and len(fano_joint) == 0
    for i in range(7):
        for j in range(i + 1, 7):
            assert set((s[i], s[j]) for s in fano_f2_sols) == {(0, 0), (0, 1), (1, 0), (1, 1)}
            assert set((s[i], s[j]) for s in fano_2sat_sols) == {(0, 0), (0, 1), (1, 0)}
    print("[PASS] Fano PG(2,2): |2-SAT|=8, |F2-GE|=8 (2-wise uniform), |Joint|=0.")

    # Part (b2): Cremona-Richmond GQ(2,2) + 6 negative 2-SAT clauses (n=15)
    pairs6 = [(i, j) for i in range(6) for j in range(i + 1, 6)]
    p6idx = {p: idx for idx, p in enumerate(pairs6)}
    gq22 = []

    def gen_matchings(rem, cur):
        if not rem:
            gq22.append(tuple(sorted(p6idx[e] for e in cur)))
            return
        a = rem[0]
        for idx in range(1, len(rem)):
            b = rem[idx]
            gen_matchings(rem[1:idx] + rem[idx + 1:], cur + [(a, b)])

    gen_matchings([0, 1, 2, 3, 4, 5], [])
    assert len(gq22) == 15

    extra_2sat = []
    for v in range(6):
        e1 = tuple(sorted((v, (v + 1) % 6)))
        e2 = tuple(sorted((v, (v + 2) % 6)))
        extra_2sat.append(tuple(sorted((p6idx[e1], p6idx[e2]))))

    all_2sat = sorted(set(
        [tuple(sorted(p)) for a, b, c in gq22 for p in [(a, b), (b, c), (a, c)]] + extra_2sat
    ))
    assert len(all_2sat) == 51

    n = 15
    M = np.zeros((15, 15), dtype=int)
    for r, e in enumerate(gq22):
        for c in e:
            M[r, c] = 1

    gq_bool_sols = 0
    f2_sols = []
    joint_f2 = 0
    joint_q = 0
    for mask in range(1 << n):
        v = np.array([(mask >> i) & 1 for i in range(n)], dtype=int)
        ok_2sat = all(not (v[a] == 1 and v[b] == 1) for a, b in all_2sat)
        Mv = M @ v
        ok_f2 = bool(np.all(Mv % 2 == 1))
        ok_q = bool(np.all(Mv == 1))
        if ok_q:
            gq_bool_sols += 1
        if ok_f2:
            f2_sols.append(tuple(v.tolist()))
        if ok_2sat and ok_f2:
            joint_f2 += 1
        if ok_2sat and ok_q:
            joint_q += 1

    assert gq_bool_sols == 6
    assert len(f2_sols) == 32
    assert joint_f2 == 0 and joint_q == 0

    # 2-SAT: 0 and all 15 unit vectors satisfy all 51 negative clauses
    for i in range(n):
        assert all(not ((a == i) and (b == i)) for a, b in all_2sat)

    # F2-GE: strictly 2-wise uniform
    for i in range(n):
        for j in range(i + 1, n):
            assert set((s[i], s[j]) for s in f2_sols) == {(0, 0), (0, 1), (1, 0), (1, 1)}

    # Q-GE: exact RREF over Q
    Mq = [[Fraction(int(M[r, c])) for c in range(n)] for r in range(15)]
    piv_q = []
    r_q = 0
    for col in range(n):
        piv = next((r for r in range(r_q, 15) if Mq[r][col] != 0), None)
        if piv is None:
            continue
        Mq[r_q], Mq[piv] = Mq[piv], Mq[r_q]
        pv = Mq[r_q][col]
        Mq[r_q] = [x / pv for x in Mq[r_q]]
        for r in range(15):
            if r != r_q and Mq[r][col] != 0:
                fac = Mq[r][col]
                Mq[r] = [Mq[r][c] - fac * Mq[r_q][c] for c in range(n)]
        piv_q.append(col)
        r_q += 1
    free_q = [c for c in range(n) if c not in piv_q]
    assert r_q == 10 and len(free_q) == 5

    # Exact rational kernel basis
    Kq = np.zeros((5, 15), dtype=float)
    for idx, fc in enumerate(free_q):
        Kq[idx, fc] = 1.0
        for r_idx, pc in enumerate(piv_q):
            Kq[idx, pc] = float(-Mq[r_idx][fc])
    assert np.allclose(M @ Kq.T, 0.0)
    for i in range(n):
        for j in range(i + 1, n):
            assert np.linalg.matrix_rank(Kq[:, [i, j]]) == 2

    # LP relaxation at x = (1/3, ..., 1/3)
    x_lp = [Fraction(1, 3)] * n
    assert all(sum(x_lp[c] for c in triple) == 1 for triple in gq22)
    assert all(x_lp[a] + x_lp[b] == Fraction(2, 3) <= 1 for a, b in all_2sat)
    print("[PASS] Cremona-Richmond GQ(2,2) + 6-clause trap (n=15, 15 eqs, 51 2-SAT clauses):")
    print("       |Joint (2-SAT+F2)|=0, |Joint (2-SAT+Q)|=0, |F2|=32 (2-wise uniform),")
    print("       rank_Q=10 (dim ker=5, all pairs rank 2), LP strictly feasible at x=(1/3)^15.")


def verify_theorem_3():
    print("\n=== Theorem 3: Opposing-Write ReLU Channel-Dominance EQ_m Gadget ===")
    for m in range(1, 7):
        d = 2 * m + 2
        W_in = np.zeros((2 * m, d), dtype=float)
        for i in range(m):
            W_in[2 * i, 2 + i] = 1.0
            W_in[2 * i, 2 + m + i] = -1.0
            W_in[2 * i + 1, 2 + i] = -1.0
            W_in[2 * i + 1, 2 + m + i] = 1.0
        W_out = np.zeros((d, 2 * m), dtype=float)
        W_out[1, :] = 2.0

        for x_mask in range(1 << m):
            for y_mask in range(1 << m):
                h0 = np.zeros(d, dtype=float)
                h0[0] = 1.0
                for i in range(m):
                    h0[2 + i] = float((x_mask >> i) & 1)
                    h0[2 + m + i] = float((y_mask >> i) & 1)
                h1 = h0 + W_out @ np.maximum(W_in @ h0, 0.0)
                win = int(np.argmax(np.abs(h1)))
                expected = 0 if (x_mask == y_mask) else 1
                assert win == expected, (m, x_mask, y_mask, win, expected)
    print("[PASS] Opposing-write ReLU channel-dominance EQ_m gadget verified exhaustively for m=1..6 (all 2^(2m) pairs).")


if __name__ == "__main__":
    verify_theorem_1()
    verify_theorem_2()
    verify_theorem_3()
    print("\nALL VERIFICATIONS PASSED.")
