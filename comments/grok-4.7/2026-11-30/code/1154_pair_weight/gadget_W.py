#!/usr/bin/env python3
"""Pair coefficients of the BKS enforcer S(l0,l1,l2)=(l0,-p,q),(l1,-q,r),(l2,p,-r),(p,q,r),(-p,-q,-r)
(form quoted in X01-62 / T3 reports). Private pairs (p,q),(q,r),(p,r) get coefficient +1 each regardless of ports,
so every S block contributes >=3 to W unless the same private pair occurs elsewhere (it cannot: privates are private)."""
from itertools import combinations
p, q, r, l0, l1, l2 = 'p', 'q', 'r', 'L0', 'L1', 'L2'
S = [[(l0,1),(p,-1),(q,1)], [(l1,1),(q,-1),(r,1)], [(l2,1),(p,1),(r,-1)], [(p,1),(q,1),(r,1)], [(p,-1),(q,-1),(r,-1)]]
C = {}
for c in S:
    for (a, sa), (b, sb) in combinations(c, 2):
        k = tuple(sorted((a, b))); C[k] = C.get(k, 0) + sa*sb
priv = {k: v for k, v in C.items() if set(k) <= {'p','q','r'}}
print('private pair coefficients:', priv)
assert all(abs(v) == 1 for v in priv.values()) and len(priv) == 3
print('W contribution from private pairs per S block >= 3: OK')
