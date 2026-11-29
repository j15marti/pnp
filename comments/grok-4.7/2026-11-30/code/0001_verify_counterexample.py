#!/usr/bin/env python3
"""Independent brute-force replay of the 4-factor counterexample to CANDIDATE C1:
enumerate all 24 orders; compute lin via explicit enumeration of observation
assignments (dimension of U_A cap U_B from brute-force span sizes) and coord."""
import itertools
F = [((6, 4), [1, 2]), ((1, 7, 6, 0), [3, 5, 6, 9, 10, 12]), ((0, 7), [0, 3]), ((5, 1, 7), [1, 2, 3, 4, 5, 6])]
n = 8
def U(scope, rows):
    k = len(scope); R = set(rows)
    St = [v for v in range(1 << k) if all(r ^ v in R for r in R)]
    out = set()
    for a in range(1 << k):
        if all(bin(a & s).count('1') % 2 == 0 for s in St):
            out.add(sum(1 << scope[j] for j in range(k) if a >> j & 1))
    return out
def span(sets):
    S = {0}
    for g in set().union(*sets) if sets else set():
        if g not in S: S |= {s ^ g for s in S}
    return S
Us = [U(s, r) for s, r in F]
best = {}
for order in itertools.permutations(range(4)):
    wl = wc = 0
    for c in range(1, 4):
        A, B = order[:c], order[c:]
        I = span([Us[i] for i in A]) & span([Us[i] for i in B])
        dl = len(I).bit_length() - 1
        XA = set().union(*[F[i][0] for i in A]); XB = set().union(*[F[i][0] for i in B])
        wl = max(wl, dl); wc = max(wc, len(XA & XB))
    best[order] = (wl, wc)
print('min linear width', min(v[0] for v in best.values()), 'min coord width', min(v[1] for v in best.values()))
for o, v in best.items():
    if v[0] == min(x[0] for x in best.values()): print('optimal linear order', o, v); break
