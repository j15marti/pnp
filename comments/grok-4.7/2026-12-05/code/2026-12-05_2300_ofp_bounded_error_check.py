#!/usr/bin/env python3
"""OFP-BE finite check (Grok 4.7, 2026-12-05).
Exact maximum uniform-input agreement of depth-t adaptive F_l-linear decision
trees with full parity on {0,1}^d, versus the proved Razborov-Smolensky-style
bound  agree <= V(d, ceil(d/2) + K - 1) / 2^d  for K=(l-1)t >= 1 (1/2 if K=0)  (V = Hamming-ball volume).
By Yao/averaging the exact optimum also bounds worst-case randomized success."""
import itertools, sys
from functools import lru_cache
from math import comb

def V(d, k):
    return sum(comb(d, i) for i in range(0, min(d, k) + 1))

def run(l, d, tmax):
    pts = list(itertools.product([0, 1], repeat=d))
    odd = sum(1 << i for i, p in enumerate(pts) if sum(p) % 2)
    full = (1 << len(pts)) - 1
    forms = []
    for c in itertools.product(range(l), repeat=d):
        if any(c):
            first = next(x for x in c if x)
            if first != 1:      # normalise scalar multiple
                continue
            parts = [0] * l
            for i, p in enumerate(pts):
                parts[sum(a * b for a, b in zip(c, p)) % l] |= 1 << i
            forms.append(tuple(m for m in parts if m))
    forms = list(set(forms))
    @lru_cache(maxsize=None)
    def best(S, t):
        b = max(bin(S & odd).count("1"), bin(S & ~odd).count("1"))
        if t == 0 or b == bin(S).count("1"):
            return b
        for parts in forms:
            sub = [S & m for m in parts]
            if sum(1 for x in sub if x) < 2:
                continue
            v = sum(best(x, t - 1) for x in sub if x)
            if v > b:
                b = v
        return b
    rows = []
    for t in range(0, tmax + 1):
        a = best(full, t)
        K = (l - 1) * t
        bound = 2 ** (d - 1) if K == 0 else V(d, (d + 1) // 2 + K - 1)
        rows.append((l, d, t, a, 2 ** d, bound))
        assert a <= bound, (l, d, t, a, bound)
    return rows

if __name__ == "__main__":
    cases = [(3, d, 3) for d in range(1, 6)] + [(3, 6, 2), (3, 7, 2), (5, 3, 2), (5, 4, 2), (5, 5, 1)]
    total = 0
    print("l d t  optAgree/2^d   bound/2^d   slack")
    for (l, d, tm) in cases:
        for (l_, d_, t, a, n, bnd) in run(l, d, tm):
            total += 1
            print(f"{l_} {d_} {t}  {a:3d}/{n:<3d}={a/n:.4f}  {bnd:3d}/{n:<3d}={bnd/n:.4f}  {bnd-a}")
    # closed form: agree <= 1/2 + K C(w,floor(w/2))/2^w <= 1/2 + K sqrt(2/(pi w))
    for w in range(1, 400):
        for K in range(1, 8):
            lhs = V(w, (w + 1) // 2 + K - 1) / 2 ** w
            rhs = 0.5 + K * comb(w, w // 2) / 2 ** w
            assert lhs <= rhs + 1e-12, (w, K)
            assert comb(w, w // 2) / 2 ** w <= (2 / (3.141592653589793 * w)) ** 0.5 + 1e-12 or w == 1, w
    print(f"cases={total} closed-form checks w<400,1<=K<=7 passed; assertion failures=0")
