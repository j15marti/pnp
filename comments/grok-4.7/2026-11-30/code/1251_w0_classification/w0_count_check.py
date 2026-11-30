#!/usr/bin/env python3
"""Corollary check: for every W=0 strict formula on n<=6 (all of them) and a 2000-formula sample on n=9,
#SAT (brute force) equals the predicted product over components: Q-block 4, octahedron 4, doubled cycle DCYC_k 2^(k+1)."""
import random, json
from w0_enumerate import structures, signings, components, classify
def count_sat(st, sg, n):
    cls = [[(v, sv) for v, sv in zip(t, s)] for t, s in zip(st, sg)]
    return sum(1 for bits in range(1 << n) if all(any(((bits >> v) & 1) == (sv > 0) for v, sv in c) for c in cls))
def predicted(st, n):
    p = 1
    for c in components(st, n):
        t = classify(c)
        p *= 4 if t in ('Q', 'OCT') else 2 ** (int(t[4:]) + 1)
    return p
res = {}
rng = random.Random(1251)
for n in (3, 6, 9):
    tot = mism = 0
    S = structures(n)
    pool = []
    for st in S:
        for sg in signings(st, n): pool.append((st, sg))
    sample = pool if n <= 6 else rng.sample(pool, 2000)
    for st, sg in sample:
        tot += 1
        if count_sat(st, sg, n) != predicted(st, n): mism += 1
    res[n] = {'formulas_checked': tot, 'of_total_W0': len(pool), 'mismatches': mism}
    print(n, res[n], flush=True)
json.dump(res, open('w0_count_check_results.json', 'w'), indent=1)
