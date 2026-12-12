#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 10:00 KST.  First-moment bound of Theorem 2 (10:00 log).
H = P u Q on [m]: P the path 1-2-...-m, Q the path through [m] in a uniformly random order pi.
U(m,eps) = sum_{s=0}^{ceil(eps m)} C(m,s) 2^{s+1} * 2*sum_{t<=s} C(m-s-1,t) / C(m-s, ceil((m-s)/3))
is an upper bound on Pr[tw(H) < eps m] (proof in the log).  Exact rational arithmetic (Python big ints)."""
from math import comb, log2, ceil
from fractions import Fraction

def U(m, eps):
    S = ceil(eps * m); tot = Fraction(0)
    for s in range(0, S + 1):
        r = m - s
        if r < 3: return Fraction(1)
        L = ceil(r / 3)
        words = 2 * sum(comb(r - 1, t) for t in range(0, s + 1))
        tot += Fraction(comb(m, s) * 2 ** (s + 1) * words, comb(r, L))
    return tot

def h(x): return 0.0 if x <= 0 or x >= 1 else -x * log2(x) - (1 - x) * log2(1 - x)
def rate(e):  # log2 U / m  ->  rate(e) as m -> infinity
    return h(e) + e + (1 - e) * h(min(0.5, e / (1 - e))) - (1 - e) * h(1 / 3)

lo, hi = 1e-6, 0.3
for _ in range(100):
    mid = (lo + hi) / 2
    if rate(mid) < 0: lo = mid
    else: hi = mid
print("asymptotic threshold eps0 (rate(eps)<0 for eps<eps0): %.5f" % lo)
for e in [0.01, 0.02, 0.03, 0.04, 0.05, 0.06, 0.07]:
    print("  eps=%.2f  rate=%.4f" % (e, rate(e)))
print()
print("exact U(m,eps) = upper bound on Pr[tw(P u pi(P)) < eps*m]:")
for e in [0.02, 0.04, 0.05, 0.06]:
    row = []
    for m in [500, 1000, 2000, 4000, 8000]:
        u = U(m, e)
        row.append("m=%d: %s" % (m, "1" if u >= 1 else "2^%.1f" % (log2(u.numerator) - log2(u.denominator))))
    print("  eps=%.2f  " % e + "  ".join(row))
print()
# smallest m (on a grid of step 50) from which U(m,eps) <= 1e-3 for all grid points up to 8000
for e in [0.02, 0.04, 0.05]:
    ok_from = None
    for m in range(100, 8001, 50):
        if U(m, e) <= Fraction(1, 1000):
            if ok_from is None: ok_from = m
        else: ok_from = None
    print("eps=%.2f: U(m,eps) <= 1e-3 for every m in {%s,...,8000} step 50" % (e, ok_from))
