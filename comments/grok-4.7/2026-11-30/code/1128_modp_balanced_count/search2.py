#!/usr/bin/env python3
"""Bitmask version of the strict-balanced gadget search (see search.py).
Exterior assignment fixed, private assignments enumerated as bit positions of a 2^q-bit integer."""
import random, itertools, json, sys
from collections import Counter

def gen(q, ext, rng):
    slots = [(i, s) for i in range(q) for s in (1, 1, -1, -1)] + list(ext)
    for _ in range(500):
        rng.shuffle(slots)
        cls = [tuple(slots[3*j:3*j+3]) for j in range(len(slots)//3)]
        if all(len({l[0] for l in c}) == 3 for c in cls):
            keys = [tuple(sorted(c, key=str)) for c in cls]
            if len(set(keys)) == len(keys):
                return cls
    return None

def masks(q):
    N = 1 << q; full = (1 << N) - 1; M = []
    for i in range(q):
        m = 0
        for a in range(N):
            if (a >> i) & 1: m |= 1 << a
        M.append(m)
    return M, full

def sig(cls, q, ev, M, full):
    out = {}
    for ea in itertools.product((0, 1), repeat=len(ev)):
        env = dict(zip(ev, ea)); acc = full
        for c in cls:
            cm = 0
            for (x, s) in c:
                if isinstance(x, str):
                    if (env[x] == 1) == (s == 1): cm = full; break
                else:
                    cm |= M[x] if s == 1 else (full ^ M[x])
            acc &= cm
            if not acc: break
        out[ea] = bin(acc).count('1')
    return out

def classify(kind, s):
    tags = []
    if kind == 'absorb':
        a, b = s[(0,)], s[(1,)]
        if a == b and a > 0: tags.append('exact')
        for p in (2, 3, 5):
            if (a - b) % p == 0 and a % p: tags.append(f'mod{p}')
    else:
        z, o, bad = s[(0, 0)], s[(1, 1)], s[(1, 0)]
        if bad == 0 and z == o > 0: tags.append('exact')
        for p in (2, 3, 5):
            if bad % p == 0 and (z - o) % p == 0 and z % p: tags.append(f'mod{p}')
    return tags

if __name__ == '__main__':
    kind, q, trials, seed = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    rng = random.Random(seed); M, full = masks(q)
    ext, ev = ([('u', 1)], ['u']) if kind == 'absorb' else ([('u', -1), ('v', 1)], ['u', 'v'])
    found = {}; stats = Counter(); n = 0
    for t in range(trials):
        cls = gen(q, ext, rng)
        if cls is None: continue
        n += 1
        s = sig(cls, q, ev, M, full)
        for tag in classify(kind, s):
            stats[tag] += 1
            if tag not in found:
                found[tag] = {'trial': t, 'clauses': [[[str(x), sg] for x, sg in c] for c in cls],
                              'sig': {''.join(map(str, k)): v for k, v in s.items()}}
                print(kind, q, tag, found[tag]['sig'], flush=True)
    json.dump({'kind': kind, 'q': q, 'seed': seed, 'valid_samples': n, 'tag_counts': stats, 'first': found},
              open(f'{kind}_q{q}_s{seed}.json', 'w'), indent=1)
    print('valid', n, dict(stats))
