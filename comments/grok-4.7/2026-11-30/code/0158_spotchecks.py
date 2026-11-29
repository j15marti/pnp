#!/usr/bin/env python3
"""Independent spot checks (Grok 4.7, 2026-11-30 01:58 KST) of three claims in commits 2220b7a..d35866f."""
import itertools
from fractions import Fraction

# 1. RLB-023 / NC01 interface counterexample
A = lambda x, y, z: (x or y) and ((not y) or (not z))
B = lambda x, y, z: (x == y) and (y == z)
SA = [p for p in itertools.product((0, 1), repeat=3) if A(*p)]
SB = [p for p in itertools.product((0, 1), repeat=3) if B(*p)]
both = [p for p in SA if p in SB]
print('NC01 Sol(A)=', SA, 'Sol(B)=', SB, 'Sol(A&B)=', both)
print('  every coordinate takes both values in Sol(A):', all({p[i] for p in SA} == {0, 1} for i in range(3)),
      'in Sol(B):', all({p[i] for p in SB} == {0, 1} for i in range(3)))
d = [tuple(a ^ b for a, b in zip(p, SA[0])) for p in SA[1:]]
def rank(vs):
    rows = [int(''.join(map(str, v)), 2) for v in vs]; r = 0
    for bit in reversed(range(3)):
        piv = next((x for x in rows if x >> bit & 1), None)
        if piv is None: continue
        rows = [x ^ piv if x >> bit & 1 else x for x in rows if x != piv]; r += 1
    return r
print('  dim aff(Sol(A)) =', rank(d))

# 2. RLB-040: min_t H = (2m-1+delta) - |(m-1)+sum chi_i|; Walsh coefficients
def walsh(f, m):
    co = {}
    for S in itertools.product((0, 1), repeat=m):
        s = Fraction(0)
        for x in itertools.product((0, 1), repeat=m):
            chi = 1
            for i in range(m):
                if S[i] and x[i]: chi = -chi
            s += f(x) * chi
        co[S] = s / 2 ** m
    return co
for m in (3, 4, 5, 6):
    for delta in (0, 1):
        f = lambda x: min((2 * m - 1 + delta) + t * ((m - 1) + sum(1 - 2 * xi for xi in x)) for t in (1, -1))
        co = walsh(f, m)
        nz = sum(1 for v in co.values() if v != 0)
        hi = {abs(v) for S, v in co.items() if sum(S) >= 2}
        print(f'RLB-040 m={m} delta={delta}: nonzero coeffs {nz}/{2**m}; |higher coeffs| = {sorted(hi)} (claim 2^(1-m)={Fraction(2, 2**m)})')

# 3. UCAC RLB-031 dense hub: #{(a,b) in F2^m x F2^m : a.b = 1} = (4^m - 2^m)/2
for m in range(1, 7):
    c = sum(1 for a in range(2 ** m) for b in range(2 ** m) if bin(a & b).count('1') % 2 == 1)
    print(f'RLB-031 hub m={m}: count={c}, (4^m-2^m)/2={(4**m - 2**m)//2}')
