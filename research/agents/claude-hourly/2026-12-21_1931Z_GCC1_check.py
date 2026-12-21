#!/usr/bin/env python3
"""GCC-1 checker (claude-hourly 2026-12-21 19:31Z). Exact, brute force.
S1: |Inc(f)| = 3n^2-3n+1 and min_{f!=f'} |Inc(f) U Inc(f')| = 4n^2-5n+2 (pair sharing 2 coords), n=3..7.
S2: bracket ordering: non-bottleneck min A(n)=4n^2-11n+7 <= every non-bottleneck category, n=4..60.
S3: recurrence constants for beta in {0,1/4,1/2,3/4,1} (I(n)/n^3 at n=400) vs (4-beta)/6.
"""
import itertools, sys
fails = 0
def inc(f, n):
    return frozenset(t for t in itertools.product(range(n), repeat=3)
                     if any(t[i] == f[i] for i in range(3)))
for n in range(3, 8):
    T = list(itertools.product(range(n), repeat=3))
    f0 = (0, 0, 0)
    I0 = inc(f0, n)
    if len(I0) != 3*n*n - 3*n + 1: fails += 1; print("S1 inc fail", n)
    # by symmetry fix f=(0,0,0); f' ranges over all others
    mn = min(len(I0 | inc(g, n)) for g in T if g != f0)
    ok = mn == 4*n*n - 5*n + 2
    fails += not ok
    print(f"S1 n={n}: |Inc|={len(I0)} min|union|={mn} formula={4*n*n-5*n+2} {'OK' if ok else 'FAIL'}")
for n in range(4, 61):
    A = 4*n*n - 11*n + 7
    cats = {"xor_disj": 4*n*n-11*n+8, "xor_x1": 5*n*n-14*n+9, "xor_x2": 4*n*n-11*n+7,
            "nonz_internal_single": 2*(3*n*n-3*n+1), "nonz_internal_pair": 4*n*n-5*n+2,
            "two_heads": 2*min(3*n*n-7*n+3, 3*n*n-3*n+1)}
    B = min(3*n*n-3*n+1, 3*n*n-7*n+4, 3*n*n-7*n+3)
    if min(cats.values()) != A or B != 3*n*n-7*n+3 or A <= B:
        fails += 1; print("S2 fail", n, cats)
print("S2 n=4..60:", "OK" if fails == 0 else "FAIL")
from fractions import Fraction as Fr
for beta in [Fr(0), Fr(1,4), Fr(1,2), Fr(3,4), Fr(1)]:
    I = Fr(0); n_max = 400
    for n in range(4, n_max+1):
        A = 4*n*n - 11*n + 7; B = 3*n*n - 7*n + 3
        bn = min(beta*n**3, n**3 - n*n)
        I += ((n**3 - n*n - bn)*A + bn*B) / (2*n**3)
    print(f"S3 beta={beta}: I/n^3 at n={n_max} = {float(I/n_max**3):.4f}  limit (4-beta)/6 = {float((4-beta)/6):.4f}")
print("TOTAL FAILURES:", fails)
sys.exit(1 if fails else 0)
