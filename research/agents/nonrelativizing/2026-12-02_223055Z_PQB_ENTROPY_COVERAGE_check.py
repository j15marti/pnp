#!/usr/bin/env python3
"""Finite checks for binomial-tail coverage bounds; no SAT performance claims."""
from math import comb, log2, log
from fractions import Fraction
from random import Random


def penalty(s):
    return 2 * s.bit_length() + 2


def tail(c, e):
    return sum(comb(c, j) for j in range(e + 1))


def violation(c, e, s):
    return tail(c, e) << (s + penalty(s)) < 1 << c


def entropy(x):
    return 0.0 if x in (0.0, 1.0) else -x*log2(x)-(1-x)*log2(1-x)


def main():
    checks = 0
    for c in range(65):
        for k in range(1, 81):
            bad = sum(comb(c, e) for e in range(c + 1)
                      if tail(c, e) << k < 1 << c)
            assert bad << k <= 1 << c
            checks += 1
    entropy_checks = 0
    for c in range(1, 129):
        for e in range(c//2+1):
            q = tail(c,e) / (1 << c)
            assert -log2(q)+1e-10 >= c*(1-entropy(e/c))
            assert -log(q)+1e-10 >= 2*c*(0.5-e/c)**2
            entropy_checks += 1
    rng = Random(20261202)
    M = 16
    catalog = []
    for s in range(6):
        for code in range(1 << s):
            covered = (1 << M)-1 if code % 3 == 0 else rng.getrandbits(M)
            out = rng.getrandbits(M) & covered
            c = covered.bit_count()
            bad_errors = {e for e in range(c+1) if violation(c,e,s)}
            catalog.append((s, covered, out, c, bad_errors))
    good = []
    for T in range(1 << M):
        if all(((T ^ out) & covered).bit_count() not in bad_errors
               for s, covered, out, c, bad_errors in catalog):
            good.append(T)
    bound = sum(Fraction(1,1 << penalty(s)) for s in range(6))
    assert Fraction((1 << M)-len(good),1 << M) <= bound
    T=good[0]
    mixture_checks=0
    for _ in range(1000):
        weights=[rng.randrange(0,20) for _ in catalog]
        total=sum(weights)
        C=sum(w*c for w,(_,_,_,c,_) in zip(weights,catalog))/total
        adv=sum(w*(c/2-((T^out)&cover).bit_count())
                for w,(_,cover,out,c,_) in zip(weights,catalog))/total
        budget=sum(w*(s+penalty(s)) for w,(s,_,_,_,_) in zip(weights,catalog))/total
        if C and adv>0:
            assert adv*adv/C <= log(2)/2*budget+1e-10
        mixture_checks+=1
    print(f'Superuniform binomial-tail checks: {checks}')
    print(f'Entropy and Hoeffding comparisons: {entropy_checks}')
    print(f'Catalogue descriptions: {len(catalog)}; tables: {1 << M}; good: {len(good)}')
    print(f'Bad-table union bound: {bound}; observed: {Fraction((1 << M)-len(good),1 << M)}')
    print(f'Random mixture checks: {mixture_checks}; discrepancies: 0')


if __name__ == '__main__':
    main()
