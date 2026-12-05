from itertools import combinations, product
from fractions import Fraction
from random import Random
from scipy.optimize import linprog
import numpy as np


def feature_rows(m, d):
    masks = [s for s in range(1 << m) if s.bit_count() <= d]
    return np.array([[int((z & s) == s) for s in masks]
                     for z in range(1 << m)], dtype=int)


def exact(r):
    return [Fraction(float(x)).limit_denominator(10**7) for x in r]


def dot(x, y):
    return sum(a * int(b) for a, b in zip(x, y))


def decide(m, d, W):
    F = feature_rows(m, d)
    K = F.shape[1]
    W = sorted(W)
    # Maximize comparison mass at zero; normalization on actual weights.
    A = np.block([[F[W].T, -F.T],
                  [np.ones((1, len(W)), dtype=int),
                   np.zeros((1, len(F)), dtype=int)]])
    rhs = np.array([0] * K + [1])
    objective = np.zeros(A.shape[1]); objective[len(W)] = -1
    sol = linprog(objective, A_eq=A, b_eq=rhs, bounds=(0, None), method='highs')
    assert sol.success
    if sol.x[len(W)] > 1e-8:
        w = exact(sol.x)
        assert all(x >= 0 for x in w) and w[len(W)] > 0
        assert [dot(w, row) for row in A] == list(rhs)
        assert sum(x > 0 for x in w) <= K + 1
        return False, sum(x > 0 for x in w)
    # Independently obtain and check a rational separating polynomial.
    eq = np.vstack([F[0], F[W]])
    sol = linprog(np.zeros(K), A_ub=-F, b_ub=np.zeros(len(F)),
                  A_eq=eq, b_eq=[1]+[0]*len(W),
                  bounds=(None,None), method='highs')
    assert sol.success
    q = exact(sol.x)
    assert dot(q, F[0]) == 1
    assert all(dot(q, row) >= 0 for row in F)
    assert all(dot(q, F[z]) == 0 for z in W)
    return True, 0


def degree(m, W):
    for d in range(m+1):
        if decide(m,d,W)[0]: return d
    raise AssertionError('nonzero image must have a separator')


def lift2(m, W):
    return {sum(a << (2*i) for i,a in enumerate(p)) for z in W
            for p in product(*[(1,2) if (z >> i)&1 else (0,) for i in range(m)])}


def main():
    rng = Random(20261205)
    tests = 0; positives = 0; negatives = 0
    for m in range(1,4):
        for mask in range(1,1 << ((1 << m)-1)):
            W = [z for z in range(1,1 << m) if mask >> (z-1)&1]
            for d in range(m+1):
                yes,_ = decide(m,d,W); tests+=1; positives+=yes; negatives+=not yes
    for _ in range(50):
        W = [z for z in range(1,16) if rng.randrange(2)] or [1]
        for d in range(5):
            yes,_=decide(4,d,W); tests+=1; positives+=yes; negatives+=not yes
    parity=0
    for m in range(1,7):
        W=[z for z in range(1,1<<m) if z.bit_count()%2]
        assert decide(m,m-1,W)==(False,1<<m)
        assert decide(m,m,W)[0]; parity+=2
    lifts=0
    for m in (1,2):
        for mask in range(1,1 << ((1 << m)-1)):
            W=[z for z in range(1,1<<m) if mask>>(z-1)&1]
            assert degree(2*m,lift2(m,W))==max(2,degree(m,W)); lifts+=1
    axes=0
    for a,b in product(range(1,4),repeat=2):
        W={z for z in range(1,1<<a) if z.bit_count()%2}
        W|={z<<a for z in range(1,1<<b) if z.bit_count()%2}
        assert degree(a+b,W)==max(2,a,b); axes+=1
    print(dict(primal_dual=tests,separator=positives,no_separator=negatives,
               parity_checks=parity,length_two_lifts=lifts,axis_unions=axes,failures=0))

if __name__=='__main__': main()
