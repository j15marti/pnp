"""Randomized check of the pair-weight parity theorem on strict 2P2N-3SAT formulas.
For random strict formulas (configuration model with rejection), verify
 P1: every vertex has even degree in the odd-codegree graph O,
 P2: |O| even and W even,
 P3: W == 2*#{odd pairs with C<0} (mod 4),
 P4: W != 2.
Also builds planted low-W formulas (disjoint unions of W=0 blocks) and
applies random sign flips that keep strictness, to exercise small W."""
import random, itertools, sys
from collections import defaultdict
def rand_strict(n, rng):
    m = 4*n//3
    while True:
        slots = [(v, s) for v in range(n) for s in (1, 1, -1, -1)]
        rng.shuffle(slots)
        cls = [tuple(slots[3*i:3*i+3]) for i in range(m)]
        if any(len({v for v, _ in c}) < 3 for c in cls):
            continue
        keys = [tuple(sorted(c)) for c in cls]
        if len(set(keys)) < m:
            continue
        return keys
def stats(F, n):
    C = defaultdict(int); K = defaultdict(int)
    for c in F:
        for (a, sa), (b, sb) in itertools.combinations(c, 2):
            p = (min(a, b), max(a, b)); C[p] += sa*sb; K[p] += 1
    W = sum(abs(x) for x in C.values())
    O = [p for p in K if K[p] % 2]
    deg = defaultdict(int)
    for a, b in O: deg[a] += 1; deg[b] += 1
    oddneg = sum(1 for p in O if C[p] < 0)
    return W, O, deg, oddneg
def check(F, n, viol):
    W, O, deg, oddneg = stats(F, n)
    if any(d % 2 for d in deg.values()): viol['P1'] += 1
    if len(O) % 2 or W % 2: viol['P2'] += 1
    if (W - 2*oddneg) % 4: viol['P3'] += 1
    if W == 2: viol['P4'] += 1
    return W
if __name__ == '__main__':
    rng = random.Random(20261130)
    viol = defaultdict(int); tot = 0; minW = {}
    for n in [9, 12, 15, 30, 60, 120, 300]:
        reps = 3000 if n <= 60 else 300
        ws = []
        for _ in range(reps):
            F = rand_strict(n, rng); ws.append(check(F, n, viol)); tot += 1
        minW[n] = min(ws)
    # low-W controls: disjoint doubled cycles D_k (W=0) with one random 'sign switch'
    # (swap the signs of v in two clauses where v has opposite signs) -> stays strict
    lowtot = 0; lowhist = defaultdict(int)
    for k in range(2, 12):
        for _ in range(400):
            F = []
            for i in range(k):
                x, y, z, z2 = 3*i, 3*i+1, 3*i+2, 3*((i+1) % k)+2
                # T_i: clauses differ on x,y; z fixed +; T'_i: z_{i+1} fixed -, p flipped
                F += [((x, 1), (y, 1), (z, 1)), ((x, -1), (y, -1), (z, 1))]
                F += [((x, 1), (y, -1), (z2, -1)), ((x, -1), (y, 1), (z2, -1))]
            n = 3*k
            for _s in range(rng.randint(0, 3)):
                v = rng.randrange(n)
                occ = [(ci, j) for ci, c in enumerate(F) for j, (u, s) in enumerate(c) if u == v]
                (c1, j1), (c2, j2) = rng.sample(occ, 2)
                if F[c1][j1][1] == F[c2][j2][1]: continue
                G = [list(c) for c in F]
                G[c1][j1] = (v, -G[c1][j1][1]); G[c2][j2] = (v, -G[c2][j2][1])
                G = [tuple(sorted(c)) for c in G]
                if len(set(G)) == len(G): F = G
            F = [tuple(sorted(c)) for c in F]
            assert len(set(F)) == len(F)
            W = check(F, n, viol); lowtot += 1; lowhist[W] += 1
    print('random strict formulas checked:', tot, 'min W by n:', minW)
    print('low-W doubled-cycle controls checked:', lowtot, 'W histogram:', dict(sorted(lowhist.items())))
    print('violations:', dict(viol) if viol else 'none')
