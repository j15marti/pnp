"""Finite verification of triangular reset contraction; Python 3 standard library."""
import random
from itertools import product


def mv(rows, x):
    return sum(((a & x).bit_count() & 1) << i for i, a in enumerate(rows))


def compose(a, b):
    out = []
    for row in a:
        s = 0
        for j, bj in enumerate(b):
            if row >> j & 1:
                s ^= bj
        out.append(s)
    return out


def jump(rows, x, n):
    while n:
        if n & 1:
            x = mv(rows, x)
        rows = compose(rows, rows)
        n >>= 1
    return x


def cycle_jump(step, x, n):
    seen, hist = {}, []
    while n:
        if x in seen:
            return hist[seen[x] + n % (len(hist)-seen[x])]
        seen[x] = len(hist)
        hist.append(x)
        x = step(x)
        n -= 1
    return x


def main():
    rng = random.Random(20261203)
    windows = 0
    # Exhaust all affine maps and affine diagonal functions through m=2.
    for m in (1, 2):
        D = m+1
        for rows0 in product(range(1 << D), repeat=m):
            rows = list(rows0) + [1 << m]
            for v in range(1 << m):
                v0 = v | (1 << m)
                for a in range(1 << D):
                    seq = [((a & jump(rows,v0,t)).bit_count() & 1) for t in range(D+2**m+D)]
                    if 0 in seq[D:2*D]:
                        for t in range(D,D+2**m+1):
                            assert 0 in seq[t:t+D]
                            windows += 1
                    else:
                        assert all(seq[D:])
                        windows += 1
    endpoints = 0
    for _ in range(500):
        m,r = rng.randrange(1,5),rng.randrange(1,5)
        D = m+1
        rows = [rng.randrange(1<<D) for _ in range(m)] + [1<<m]
        v0 = rng.randrange(1<<m) | (1<<m)
        stable = [jump(rows,v0,t) for t in range(D,2*D)]
        reset_masks = [a for a in range(1<<D) if any(not ((a&v).bit_count()&1) for v in stable)]
        coeff = [[rng.randrange(1<<D) if j<i else rng.choice(reset_masks) if j==i else 0 for j in range(r)] for i in range(r)]
        force = [rng.randrange(1<<D) for _ in range(r)]
        def update(v,u):
            mat = [sum(((a&v).bit_count()&1)<<j for j,a in enumerate(row)) for row in coeff]
            return mv(rows,v), mv(mat,u)^mv(force,v)
        def step(state):
            v,u=state
            return update(v,u)
        u0=rng.randrange(1<<r)
        for H in (0,1,D,r*D,D+r*D, 2**80+rng.randrange(10000)):
            start=max(0,H-r*D) if H>=D+r*D else 0
            v=jump(rows,v0,start)
            u=0 if start else u0
            for _ in range(H-start):
                v,u=update(v,u)
            assert (v,u)==cycle_jump(step,(v0,u0),H)
            endpoints+=1
    sharp=0
    # Reset once per m steps; product S or I+S, with S a nilpotent shift.
    for m in range(1,13):
        for r in range(1,13):
            S=[0]+[1<<(i-1) for i in range(1,r)]
            I=[1<<i for i in range(r)]
            B=[a^b for a,b in zip(S,I)]
            P=I
            for t in range(1,r*m+1):
                P=compose(S if t%m==0 else B,P)
                assert bool(any(P))==(t<r*m)
                sharp+=1
    print(f'window_checks={windows} endpoint_checks={endpoints} sharpness_checks={sharp} discrepancies=0')


if __name__=='__main__':
    main()
