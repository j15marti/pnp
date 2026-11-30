#!/usr/bin/env python3
"""Targeted search: strict balanced formulas with W=0 whose odd-XOR system is INCONSISTENT
(equivalently, by Theorem 1, UNSAT). Annealing on W with the hard constraint 'XOR system inconsistent'."""
import random, sys, json
from pair_weight_xp import random_strict_balanced, is_strict, W_of, xor_rows, gf2_solve, connected, stats, bits

def inconsistent(cls, n): return gf2_solve(xor_rows(cls), n) is None

def search(n, rng, steps=60000):
    # start: random strict formula with inconsistent XOR system
    for _ in range(500):
        cls = random_strict_balanced(n, rng)
        if cls and inconsistent(cls, n): break
    else: return None, None
    cur = W_of(cls); best = cur; T = 2.0
    for it in range(steps):
        new = [list(c) for c in cls]
        if rng.random() < 0.5:
            c1, c2 = rng.randrange(len(new)), rng.randrange(len(new))
            if c1 == c2: continue
            i, j = rng.randrange(3), rng.randrange(3)
            new[c1][i], new[c2][j] = new[c2][j], new[c1][i]
        else:
            v = rng.randrange(n)
            pos = [(c, i) for c in range(len(new)) for i in range(3) if new[c][i] == (v, 1)]
            neg = [(c, i) for c in range(len(new)) for i in range(3) if new[c][i] == (v, -1)]
            (c1, i1), (c2, i2) = rng.choice(pos), rng.choice(neg)
            new[c1][i1], new[c2][i2] = (v, -1), (v, 1)
        if not is_strict(new, n) or not inconsistent(new, n): continue
        w = W_of(new)
        if w <= cur or rng.random() < 2.718 ** (-(w - cur) / T):
            cls, cur = new, w
        best = min(best, cur)
        T = max(0.05, T * 0.9998)
        if cur == 0: return cls, 0
    return None, best

rng = random.Random(int(sys.argv[1]) if len(sys.argv) > 1 else 7)
res = {}
for n in (6, 9, 12, 15, 18, 21, 24):
    bests = []
    for t in range(6):
        cls, b = search(n, rng)
        if cls is not None:
            ex = {'n': n, 'clauses': [[(v+1)*s for v, s in c] for c in cls], 'connected': connected(cls, n)}
            if n <= 18:
                ex['minE_brute'] = min(stats(cls, bits(x, n))[0] for x in range(1 << n))
            res.setdefault('found', []).append(ex); bests.append(0)
            break
        bests.append(b)
    res[str(n)] = bests
    print(n, bests, flush=True)
json.dump(res, open('search_unsat_w0_results.json', 'w'), indent=1)
