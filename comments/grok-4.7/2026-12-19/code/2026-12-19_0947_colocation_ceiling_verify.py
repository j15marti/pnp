#!/usr/bin/env python3
"""
Verification of:
1. Exact minimum average crossing-sequence length lbar(M, q) for M distinct q-ary strings.
2. Static ceiling bounds: max Dh = N^2/8 and max Dh^2 = N^3/27 subject to 2h + D <= N.
3. Exact single-tape Turing machine simulation of the universal co-location machine A*_b,
   confirming T(x) = (2m - 1)(N - 1) + h <= (1/b) N^2 + 3N/2 and CM_vis(x) <= O(N^3 / b),
   and verifying that all input bits are co-located contiguously in the right region.
"""
import math

def lbar_exact_formula(M: int, q: int) -> float:
    """Exact minimum average length of M distinct strings over an alphabet of size q >= 2."""
    assert M >= 1 and q >= 2
    # Largest k >= 0 with (q^k - 1) / (q - 1) <= M
    k = 0
    count = 0
    while count + (q ** k) <= M:
        count += q ** k
        k += 1
    # Sum of j * q^j for j = 0 .. k-1, plus k * (M - count)
    total_len = sum(j * (q ** j) for j in range(k)) + k * (M - count)
    return total_len / M

def lbar_bruteforce(M: int, q: int) -> float:
    """Enumerate lengths of the M shortest strings over {0..q-1}*."""
    lengths = []
    length = 0
    while len(lengths) < M:
        need = min(M - len(lengths), q ** length)
        lengths.extend([length] * need)
        length += 1
    return sum(lengths) / M

def simulate_colocation_tm(xL: str, B: str, xR: str, b: int):
    """
    Simulate the deterministic single-tape universal co-location machine A*_b.
    Tape initially holds xL (cells 0..h-1), B (cells h..h+D-1), xR (cells h+D..N-1).
    Machine starts at cell 0, copies xL in batches of size b to cells N..N+h-1
    immediately adjacent to xR, using 1-step-per-cell single-tape movement.
    Returns (copied_xL, steps, max_vis, cm_vis, cut_crossings).
    """
    h = len(xL)
    D = len(B)
    N = h + D + len(xR)
    tape = list(xL + B + xR) + ['_'] * h
    head = 0
    visited_max = 0  # head starts at 0, so visited cells = 0..visited_max (count = visited_max + 1)
    steps = 0
    cm_vis = 0
    # Cut c in {1..D} is between cell h+c-2 and cell h+c-1? Wait:
    # With 0-indexed cells: xL is 0..h-1, B is h..h+D-1, xR is h+D..N-1.
    # Cut c in {1..D} lies between cell h+c-1 and cell h+c (so there are h+c cells to its left).
    cut_crossings = [0] * D

    def move_to(target: int):
        nonlocal head, visited_max, steps, cm_vis
        while head != target:
            old = head
            head += 1 if target > head else -1
            steps += 1
            if head > visited_max:
                visited_max = head
            # Check if we crossed cut c (between h+c-1 and h+c)
            lo = min(old, head)
            if h <= lo < h + D:
                cut_crossings[lo - h] += 1
            cm_vis += (visited_max + 1)

    m = math.ceil(h / b) if h > 0 else 0
    for j in range(m):
        start_src = j * b
        bj = min(b, h - start_src)
        # Ensure head at start_src
        move_to(start_src)
        # Read bj symbols from start_src .. start_src + bj - 1
        buf = [tape[start_src]]
        for offset in range(1, bj):
            move_to(start_src + offset)
            buf.append(tape[start_src + offset])
        # Move to destination N + start_src and write bj symbols
        dest_start = N + start_src
        move_to(dest_start)
        tape[dest_start] = buf[0]
        for offset in range(1, bj):
            move_to(dest_start + offset)
            tape[dest_start + offset] = buf[offset]
        # If more batches remain, return to next unread cell (j+1)*b
        if j < m - 1:
            move_to((j + 1) * b)

    copied_xL = "".join(tape[N : N + h])
    return copied_xL, steps, visited_max + 1, cm_vis, cut_crossings

print("=== 1. Exact crossing-sequence average length lbar(M, q) ===")
for q in [2, 3, 4, 8]:
    for M in [2, 6, 24, 120, 720, 5040]:
        f_val = lbar_exact_formula(M, q)
        b_val = lbar_bruteforce(M, q)
        lb = math.log(M, q) - q / (q - 1)
        assert abs(f_val - b_val) < 1e-12, f"Mismatch for M={M}, q={q}"
        assert f_val >= lb - 1e-12, f"Lower bound failed for M={M}, q={q}"
    # Print sample for r! (r=6 -> 720, r=7 -> 5040)
    print(f"q={q}: lbar(720,{q})={lbar_exact_formula(720,q):.4f} >= {math.log(720,q)-q/(q-1):.4f}; "
          f"lbar(5040,{q})={lbar_exact_formula(5040,q):.4f} >= {math.log(5040,q)-q/(q-1):.4f}  PASS")

print("\n=== 2. Static ceiling verification (2h + D <= N) ===")
for N in [24, 60, 120]:
    max_Dh = max(D * h for h in range(N // 2 + 1) for D in [N - 2 * h])
    max_Dh2 = max(D * (h ** 2) for h in range(N // 2 + 1) for D in [N - 2 * h])
    assert max_Dh <= N**2 / 8 + 1e-9
    assert max_Dh2 <= N**3 / 27 + 1e-9
    print(f"N={N:3d}: max Dh = {max_Dh:5d} (N^2/8 = {N**2/8:7.2f}), max Dh^2 = {max_Dh2:7d} (N^3/27 = {N**3/27:9.2f})  PASS")

print("\n=== 3. Universal co-location TM simulation A*_b ===")
for (h, D, hR, b) in [
    (10, 20, 10, 1),
    (10, 20, 10, 2),
    (16, 16, 16, 1),
    (16, 16, 16, 4),
    (25, 50, 25, 1),
    (25, 50, 25, 5),
    (30, 30, 30, 3),
]:
    N = h + D + hR
    xL = "".join(str((i * 7 + 3) % 2) for i in range(h))
    B  = "B" * D
    xR = "".join(str((i * 5 + 1) % 2) for i in range(hR))
    copied, steps, max_vis, cm_vis, crossings = simulate_colocation_tm(xL, B, xR, b)
    m = math.ceil(h / b)
    expected_steps = (2 * m - 1) * (N - 1) + h
    assert copied == xL, "Copy mismatch!"
    assert steps == expected_steps, f"Step mismatch: {steps} vs {expected_steps}"
    assert max_vis == N + h, f"Max vis mismatch: {max_vis} vs {N+h}"
    assert all(c == 2 * m - 1 for c in crossings), f"Crossing mismatch: {crossings}"
    # Verify our universal upper bounds:
    assert steps <= (N * (N - D)) / b + 1.5 * N + 1e-9
    assert cm_vis <= (N + h) * steps
    # Verify our crossing-weighted CM lower bound holds for this run:
    cm_lb = sum((h + c + 1) * crossings[c] for c in range(D))
    assert cm_vis >= cm_lb
    print(f"N={N:3d} (h={h:2d},D={D:2d},b={b}): m={m:2d}, T={steps:4d} (exact={expected_steps:4d}), "
          f"S={max_vis:3d}, CM_vis={cm_vis:6d} >= lb={cm_lb:6d}, cr/cut={2*m-1:2d}  PASS")

print("\nALL CHECKS PASSED.")
