"""Finite checker for WSP-1; synthetic exits, not a complexity experiment."""
from random import Random
from math import isqrt
from itertools import accumulate

rng = Random(20261202)

def chi(a, x):
    return 1 - 2*((a & x).bit_count() & 1)

def ceil_sqrt(n):
    r = isqrt(n)
    return r + (r*r != n)

def score_series(m, exits):
    M = 1 << m
    exits = sorted(exits)
    tmax = 8
    exact = [[0]*(tmax+1) for _ in range(M)]
    max_prefix = []
    for a in range(M):
        acc = 0
        pre = 0
        for t,x,y in exits:
            z = y*chi(a,x)
            exact[a][t] += z
            acc += z
            pre = max(pre, abs(acc))
        exact[a] = list(accumulate(exact[a]))
        max_prefix.append(pre)
    assert sum(v*v for v in max_prefix) <= M*(m+1)**2*len(exits)
    return exact

streams = random_mixtures = portfolios = seed_checks = 0
for m in range(2,9):
    M = 1 << m
    for trial in range(25):
        P = rng.randrange(1,7)
        R = 4
        aggregate = [0]*M
        for _ in range(P):
            tapes = []
            for r in range(R):
                tapes.append([(x,rng.choice((-1,1)),tuple(rng.randrange(1,9) for _ in range(3)))
                              for x in range(M) if rng.randrange(4)!=0])
            for k in range(3):
                series = [score_series(m,[(ts[k],x,y) for x,y,ts in tape]) for tape in tapes]
                streams += R
                for a in range(M):
                    vals = [sum(row[a][t] for row in series) for t in range(9)]
                    aggregate[a] = max(aggregate[a], max(abs(v) for v in vals))
                sq = sum(max(abs(sum(row[a][t] for row in series)) for t in range(9))**2 for a in range(M))
                assert sq <= R*R*M*(m+1)**2*sum(len(tape) for tape in tapes)//R
                random_mixtures += 1
        B = ceil_sqrt(12*P*M*(m+1)**2)
        assert sum(v*v for v in aggregate) <= R*R*3*P*M*M*(m+1)**2
        good = [a for a in range(1,M) if aggregate[a] <= R*B]
        assert good
        assert sum(1 for a in range(M) if aggregate[a] > R*B)*4 <= M
        seed_checks += M
        portfolios += 1
print(dict(portfolios=portfolios,deterministic_streams=streams,random_tape_mixtures=random_mixtures,seed_checks=seed_checks,discrepancies=0))
