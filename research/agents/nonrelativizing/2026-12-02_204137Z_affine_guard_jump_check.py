#!/usr/bin/env python3
"""Finite regression for affine guard jumps and two-map shift-register simulation.
Uses exhaustive guard enumeration, NOT a hypothetical polynomial-time SAT solver.
"""
from itertools import product
from random import Random


def apply(rows, x):
    return sum(((r & x).bit_count() & 1) << i for i, r in enumerate(rows))


def compose(a, b):
    return tuple(__import__('functools').reduce(int.__xor__,
                 (b[j] for j in range(len(b)) if (r >> j) & 1), 0)
                 for r in a)


def powers(rows, H):
    out = [rows]
    for _ in range(1, max(1, H.bit_length())):
        out.append(compose(out[-1], out[-1]))
    return out


def jump(P, x, t):
    for i in range(t.bit_length()):
        if (t >> i) & 1:
            x = apply(P[i], x)
    return x


def first_exit(P, x, H, guard):
    mode = guard(x)
    # Exhaustive finite stand-in for the existential SAT query.
    def query(j):
        return any(guard(jump(P, x, t)) != mode for t in range(1, j + 1))
    if not query(H):
        return H, jump(P, x, H)
    lo, hi = 1, H
    while lo < hi:
        mid = (lo + hi) // 2
        if query(mid): hi = mid
        else: lo = mid + 1
    return lo, jump(P, x, lo)


def encode_affine(w, a, b):
    return tuple(r | (((b >> i) & 1) << w) for i, r in enumerate(a)) + (1 << w,)


def test_jumps():
    checks = 0
    for w in (1, 2):
        for a in product(range(1 << w), repeat=w):
            for b in range(1 << w):
                rows = encode_affine(w, a, b)
                for start in range(1 << w):
                    x = start | (1 << w)
                    P = powers(rows, 8)
                    trace = [x]
                    for _ in range(8): trace.append(apply(rows, trace[-1]))
                    for t, y in enumerate(trace):
                        assert jump(P, x, t) == y
                        checks += 1
                    for tab in range(1 << (1 << w)):
                        def guard(z): return (tab >> (z & ((1 << w) - 1))) & 1
                        for H in (0, 1, 3, 8):
                            t = next((t for t in range(1, H+1) if guard(trace[t]) != guard(x)), H)
                            assert first_exit(P, x, H, guard) == (t, trace[t])
                            checks += 1
    return checks


def wrapper(w, F, x, rounds):
    # [discardable old block, current block], each represented LSB-first.
    tape = [0] * w + [(x >> i) & 1 for i in range(w)]
    clock = [1] + [0] * (w-1)
    switches = 0
    previous_mode = None
    for _ in range(rounds):
        expected = F[x]
        for j in range(w):
            assert clock.index(1) == j and sum(clock) == 1
            old = sum(tape[w-j+i] << i for i in range(w))
            assert old == x
            mode = (F[old] >> j) & 1
            switches += previous_mode is not None and mode != previous_mode
            previous_mode = mode
            # Both maps have the same linear part; mode changes one constant bit.
            tape = tape[1:] + [mode]
            clock = clock[-1:] + clock[:-1]
        x = sum(tape[w+i] << i for i in range(w))
        assert x == expected
    return rounds, switches


def test_wrappers():
    count = rounds = 0
    for w in (1, 2):
        for F in product(range(1 << w), repeat=1 << w):
            for x in range(1 << w):
                r, _ = wrapper(w, F, x, 9)
                count += 1; rounds += r
    rng = Random(328)
    for w in range(3, 9):
        for _ in range(100):
            F = [rng.randrange(1 << w) for _ in range(1 << w)]
            r, _ = wrapper(w, F, rng.randrange(1 << w), 20)
            count += 1; rounds += r
    # Even w, alternating bit pattern and identity update -> change every step.
    for w in (2, 4, 8):
        x = sum((i % 2) << i for i in range(w))
        r, switches = wrapper(w, list(range(1 << w)), x, 64)
        assert switches == w*r-1
    return count, rounds


if __name__ == '__main__':
    print('Power and first-exit comparisons:', test_jumps())
    print('Wrapper instances, simulated rounds:', test_wrappers())
    print('Three dense-switch controls passed; zero discrepancies.')
