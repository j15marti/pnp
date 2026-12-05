#!/usr/bin/env python3
"""Independent spot checks (Grok 4.7, 2026-12-06 KST) of statements in ABI-M49-QCF (97f981ee15)
and M49-ACQ (18f2879d6c). Exact GF(2) arithmetic, exhaustive over small d."""
import itertools, random

def rank_gf2(rows):
    rows = [r for r in rows]; rk = 0; ncol = max((r.bit_length() for r in rows), default=0)
    for c in range(ncol):
        piv = next((i for i in range(rk, len(rows)) if rows[i] >> c & 1), None)
        if piv is None: continue
        rows[rk], rows[piv] = rows[piv], rows[rk]
        for i in range(len(rows)):
            if i != rk and rows[i] >> c & 1: rows[i] ^= rows[rk]
        rk += 1
    return rk

def polymul(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        a <<= 1; b >>= 1
    return r

def polymod(a, m):
    dm = m.bit_length() - 1
    while a and a.bit_length() - 1 >= dm:
        a ^= m << (a.bit_length() - 1 - dm)
    return a

# QCF-1: rank of Hankel M_h (entries h_{i+j}) >= min(k+1, 2d-1-k), k = max supp h, equality floor r=ceil(d/2) on I
bad = 0; cnt = 0
for d in range(3, 9):
    a = d // 2; I = list(range(a, a + d))
    for mask in range(1, 1 << d):
        h = [0] * (2 * d - 1)
        for t, i in enumerate(I):
            if mask >> t & 1: h[i] = 1
        k = max(i for i in range(2 * d - 1) if h[i])
        rows = [sum(h[i + j] << j for j in range(d)) for i in range(d)]
        R = rank_gf2(rows); cnt += 1
        if R < min(k + 1, 2 * d - 1 - k) or R < (d + 1) // 2: bad += 1
print(f"QCF-1 Hankel rank bound: {cnt} supports (d=3..8), violations={bad}")

# QCF-2: Pr[(U V) mod (z^2+z+1) == 1] = 3/16 and every coefficient flips g on attainable pair
h = 0b111
for d in range(3, 9):
    hits = sum(1 for U in range(1 << d) for V in range(1 << d) if polymod(polymul(U, V), h) == 1)
    flips = 0
    for i in range(2 * d - 1):
        A = max(0, i - d + 1); C = i - A; B = (-A) % 3
        assert A < d and B < d and C < d
        P0 = polymul(1 << A, 1 << B); P1 = polymul(1 << A, (1 << B) ^ (1 << C))
        ok = (P0 ^ P1 == 1 << i) and polymod(P0, h) == 1 and polymod(P1, h) != 1
        flips += ok
    print(f"QCF-2 d={d}: Pr[g=1]={hits}/{1 << (2*d)} (3/16={3*(1<<(2*d))//16}) ; coefficient flips ok {flips}/{2*d-1}")

# ACQ: cross-adjacency rank >= |E(U,V)|/Delta^2 on random bounded-degree graphs, all cuts n<=10
rng = random.Random(7); bad = 0; cnt = 0
for trial in range(40):
    n = rng.randint(5, 10); E = set()
    for _ in range(rng.randint(n, 3 * n)):
        u, v = rng.sample(range(n), 2); E.add((min(u, v), max(u, v)))
    deg = [0] * n
    for u, v in E: deg[u] += 1; deg[v] += 1
    D = max(deg)
    for S in range(1, (1 << n) - 1):
        U = [i for i in range(n) if S >> i & 1]; V = [i for i in range(n) if not S >> i & 1]
        rows = [sum(1 << t for t, v in enumerate(V) if (min(u, v), max(u, v)) in E) for u in U]
        e = sum(bin(r).count('1') for r in rows); cnt += 1
        if rank_gf2(rows) * D * D < e: bad += 1
print(f"ACQ cross-rank >= |E(U,V)|/Delta^2: {cnt} cuts, violations={bad}")
