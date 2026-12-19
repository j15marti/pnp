#!/usr/bin/env python3
"""
Verification of:
  1. Exact upper bound lbar(M, q) < log_q(M) + 1 for all M >= 1, q >= 2
     (and necessity of +1 via M=2, q=10).
  2. Exact closed forms for cut-span sums:
       S1(N) = sum_{c=1}^{N-1} min(c, N-c) = floor(N^2 / 4)
       W2(N) = sum_{c=1}^{N-1} min(c, N-c)^2 = N(N^2+2)/12 (even) or N(N^2-1)/12 (odd)
       S_vis(N) = sum_{c=1}^{N-1} c * min(c, N-c) = (N/2) * floor(N^2 / 4)
  3. Universal cut-distinguishability ceiling B_cut(L, N; q) on concrete languages
     (PALINDROMES, EQUALITY, and random Boolean functions) for small N,
     verifying exact row/column-distinctness counts and monochromatic rectangle
     upper bounds against the closed-form ceiling.
"""

import math
import random


def lbar(M: int, q: int) -> float:
    """Exact minimum average length of M distinct q-ary strings (including empty string)."""
    assert M >= 1 and q >= 2
    rem = M
    total_len = 0
    length = 0
    count_at_len = 1  # q^0 = 1
    while rem > 0:
        take = min(rem, count_at_len)
        total_len += take * length
        rem -= take
        length += 1
        count_at_len *= q
    return total_len / M


def verify_lbar_upper_bound():
    print("=== 1. Exact upper bound lbar(M, q) < log_q(M) + 1 ===")
    worst_gap = -1e9
    worst_pair = None
    for q in [2, 3, 4, 5, 8, 10, 16]:
        for M in [1, 2, 3, 4, 5, 7, 10, 16, 64, 256, 720, 1024, 5040, 65536]:
            val = lbar(M, q)
            bound = math.log(M, q) + 1.0
            assert val < bound, f"Failed for M={M}, q={q}: {val} >= {bound}"
            gap = val - math.log(M, q)
            if gap > worst_gap:
                worst_gap = gap
                worst_pair = (M, q, val, math.log(M, q))
    M0, q0, v0, l0 = worst_pair
    print(f"Checked 98 (M, q) pairs: ALL satisfy lbar(M, q) < log_q(M) + 1.  PASS")
    print(f"Tightest excess over log_q(M): M={M0}, q={q0}, lbar={v0:.4f}, log_q(M)={l0:.4f}, excess={v0 - l0:+.4f}")
    # Also verify M=2, q=10 where lbar(M, q) > log_q(M)
    v_ex = lbar(2, 10)
    l_ex = math.log(2, 10)
    assert v_ex > l_ex
    print(f"Necessity of +1 term: M=2, q=10 gives lbar={v_ex:.4f} > log_10(2)={l_ex:.4f}.  PASS")


def verify_cut_sum_identities():
    print("\n=== 2. Exact closed forms for cut-span sums (N = 2..200) ===")
    for N in range(2, 201):
        s1 = sum(min(c, N - c) for c in range(1, N))
        s1_exact = (N * N) // 4
        assert s1 == s1_exact, f"S1 mismatch at N={N}: {s1} != {s1_exact}"

        w2 = sum(min(c, N - c) ** 2 for c in range(1, N))
        w2_exact = (N * (N * N + 2)) // 12 if N % 2 == 0 else (N * (N * N - 1)) // 12
        assert w2 == w2_exact, f"W2 mismatch at N={N}: {w2} != {w2_exact}"

        s_vis = sum(c * min(c, N - c) for c in range(1, N))
        # Exact identity: 2 * S_vis = N * floor(N^2 / 4)
        assert 2 * s_vis == N * s1_exact, f"S_vis mismatch at N={N}: {2*s_vis} != {N*s1_exact}"

    for N in [8, 9, 10, 16, 17, 100, 101]:
        s1 = (N * N) // 4
        w2 = (N * (N * N + 2)) // 12 if N % 2 == 0 else (N * (N * N - 1)) // 12
        s_vis = (N * s1) // 2
        print(f"N={N:3d}: S1={s1:4d}, W2={w2:6d}, S_vis={s_vis:6d}  PASS")
    print("All N = 2..200 exact identities verified.  PASS")


def row_col_min_index(truth_table, N: int, c: int) -> tuple[int, int, int]:
    """
    For a Boolean function on {0,1}^N represented as a bitmask/list of length 2^N,
    compute at cut c:
      - num_distinct_rows of M_{L,N,c} (size 2^c x 2^{N-c})
      - num_distinct_cols of M_{L,N,c}
      - trivial monochromatic rectangle cover upper bound chi_ub = 2 * min(2^c, 2^{N-c})
    """
    n_left = 1 << c
    n_right = 1 << (N - c)
    rows = set()
    for u in range(n_left):
        base = u << (N - c)
        row_bits = 0
        for v in range(n_right):
            if truth_table[base | v]:
                row_bits |= (1 << v)
        rows.add(row_bits)

    cols = set()
    for v in range(n_right):
        col_bits = 0
        for u in range(n_left):
            if truth_table[(u << (N - c)) | v]:
                col_bits |= (1 << u)
        cols.add(col_bits)

    chi_ub = 2 * min(n_left, n_right)
    return len(rows), len(cols), chi_ub


def verify_concrete_languages():
    print("\n=== 3. Universal Cut-Distinguishability Ceiling on Concrete Languages (|Sigma|=2) ===")
    rng = random.Random(20261219)
    for N in [6, 8, 10]:
        total = 1 << N
        # PALINDROMES
        pal = [1 if format(x, f"0{N}b") == format(x, f"0{N}b")[::-1] else 0 for x in range(total)]
        # EQUALITY (first half == second half, N even)
        half = N // 2
        mask = (1 << half) - 1
        eq = [1 if (x >> half) == (x & mask) else 0 for x in range(total)]
        # Random Boolean function (maximally incompressible)
        rand_f = [rng.randint(0, 1) for _ in range(total)]

        for q in [2, 4]:
            ceil_time = (math.log(2, q)) * ((N * N) // 4) + (1.0 + math.log(2, q)) * (N - 1)
            results = {}
            for name, tt in [("PAL", pal), ("EQ", eq), ("RAND", rand_f)]:
                b_fool_ub = 0.0
                b_rect_ub = 0.0
                for c in range(1, N):
                    r_rows, r_cols, chi_ub = row_col_min_index(tt, N, c)
                    # Fooling set size <= min(r_rows, r_cols) <= 2^{min(c, N-c)}
                    r_min = min(r_rows, r_cols)
                    assert r_min <= (1 << min(c, N - c))
                    b_fool_ub += lbar(r_min, q)
                    # Monochromatic rectangle partition number <= min(2*r_rows, 2*r_cols) <= chi_ub
                    rect_bound = min(2 * r_rows, 2 * r_cols, chi_ub)
                    b_rect_ub += lbar(rect_bound, q)
                assert b_fool_ub <= b_rect_ub < ceil_time
                results[name] = (b_fool_ub, b_rect_ub)
            print(
                f"N={N:2d}, q={q}: ceiling={ceil_time:6.2f} | "
                f"PAL=({results['PAL'][0]:5.2f},{results['PAL'][1]:5.2f}) "
                f"EQ=({results['EQ'][0]:5.2f},{results['EQ'][1]:5.2f}) "
                f"RAND=({results['RAND'][0]:5.2f},{results['RAND'][1]:5.2f})  PASS"
            )


if __name__ == "__main__":
    verify_lbar_upper_bound()
    verify_cut_sum_identities()
    verify_concrete_languages()
