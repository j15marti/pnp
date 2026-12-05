#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 20:52 KST -- DFC shared-list size under the density promise.

Explicit family R_{r',k}(a,z):  a=(alpha in F2^{r'+1}, c in F2^k), z=(y in F2^{r'}, w in F2^k),
  R(a,z) = [w=c] AND (alpha==0 OR L_alpha(y)=1),  L_alpha(y)=alpha_0 + sum_i alpha_i y_i (mod 2).
b = r'+1+k boundary bits, r = r'+k witness bits, d = k+1.
Claims checked exhaustively for every listed (r',k):
  (1) every fiber is nonempty, min fiber density = 2^-d exactly, GF(2) degree of R(a,.) <= d;
  (2) the exact minimum shared hitting list (exact CP-SAT optimum, OR-Tools) equals 2^k (r'+1) = 2^{d-1}(b-d+1);
  (3) the explicit list {0,e_1..e_r'} x F2^k hits every fiber;
  (4) greedy list size <= floor(2^d b ln2)+1 and DFC-1's random size m=2^d(b+1) >= the minimum.
Also: random density-promise families (non-explicit) -- exact minimum vs greedy bound.
"""
import itertools, math, random, sys
from ortools.sat.python import cp_model

def anf_degree(tt, r):
    f = list(tt)
    for i in range(r):
        for x in range(1 << r):
            if x >> i & 1:
                f[x] ^= f[x ^ (1 << i)]
    return max((bin(x).count('1') for x in range(1 << r) if f[x]), default=-1)

def family(rp, k):
    r = rp + k
    rows = []
    for alpha in range(1 << (rp + 1)):
        for c in range(1 << k):
            fib = []
            for y in range(1 << rp):
                if alpha == 0:
                    L = 1
                else:
                    L = (alpha & 1) ^ (bin((alpha >> 1) & y).count('1') & 1)
                if L:
                    fib.append(y | (c << rp))
            rows.append(((alpha, c), fib))
    return r, rows

def min_hitting(npts, fibers):
    m = cp_model.CpModel()
    x = [m.NewBoolVar('x%d' % i) for i in range(npts)]
    for f in fibers:
        m.AddBoolOr([x[i] for i in f])
    m.Minimize(sum(x))
    sol = cp_model.CpSolver()
    sol.parameters.num_workers = 4
    st = sol.Solve(m)
    assert st == cp_model.OPTIMAL
    return int(round(sol.ObjectiveValue()))

def greedy(npts, fibers):
    rem = [set(f) for f in fibers]
    cnt = 0
    while rem:
        score = [0] * npts
        for f in rem:
            for p in f:
                score[p] += 1
        p = max(range(npts), key=lambda i: score[i])
        rem = [f for f in rem if p not in f]
        cnt += 1
    return cnt

def main():
    print('PART A: explicit affine-times-suffix family')
    print(' rp  k  r  b  d  rows  minDens  maxDeg  exactMin  formula  explicitOK  greedy  greedyCap  DFC1_m')
    allok = True
    for rp in range(1, 6):
        for k in range(0, 4):
            r = rp + k
            if r > 7:
                continue
            r_, rows = family(rp, k)
            b, d = rp + 1 + k, k + 1
            fibers = [f for _, f in rows]
            assert all(fibers), 'empty fiber'
            dens = min(len(f) for f in fibers) / 2 ** r
            maxdeg = 0
            for _, f in rows:
                tt = [0] * (1 << r)
                for p in f:
                    tt[p] = 1
                maxdeg = max(maxdeg, anf_degree(tt, r))
            m = min_hitting(1 << r, fibers)
            formula = 2 ** k * (rp + 1)
            assert formula == 2 ** (d - 1) * (b - d + 1)
            S = set()
            for c in range(1 << k):
                S.add(0 | (c << rp))
                for i in range(rp):
                    S.add((1 << i) | (c << rp))
            expl = all(any(p in S for p in f) for f in fibers) and len(S) == formula
            g = greedy(1 << r, fibers)
            cap = math.floor(2 ** d * b * math.log(2)) + 1
            dfc1 = 2 ** d * (b + 1)
            ok = (dens == 2 ** -d and maxdeg <= d and m == formula and expl and m <= g <= cap and m <= dfc1)
            allok &= ok
            print('%3d %2d %2d %2d %2d %5d  2^-%d    %4d  %6d  %7d  %10s  %6d  %9d  %6d  %s' % (
                rp, k, r, b, d, len(rows), round(-math.log2(dens)), maxdeg, m, formula, expl, g, cap, dfc1,
                'OK' if ok else 'FAIL'))
    print('PART A all OK:', allok)

    print('\nPART B: random (non-explicit) density-promise families, exact min vs greedy cap')
    rng = random.Random(20261205)
    worst = 0.0
    okB = True
    for trial in range(60):
        r = rng.choice([4, 5, 6])
        d = rng.choice([1, 2])
        b = rng.choice([3, 4, 5, 6])
        N = 1 << b
        sz = (1 << r) >> d
        fibers = [rng.sample(range(1 << r), sz) for _ in range(N)]
        m = min_hitting(1 << r, fibers)
        cap = math.floor(2 ** d * b * math.log(2)) + 1
        ratio = m / (2 ** d * b)
        worst = max(worst, ratio)
        okB &= m <= cap
    print('trials=60, all min <= floor(2^d b ln2)+1:', okB, ' max min/(2^d b) = %.3f' % worst)
    print('ALL CHECKS PASSED' if (allok and okB) else 'SOME CHECK FAILED')

if __name__ == '__main__':
    main()
