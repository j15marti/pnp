#!/usr/bin/env python3
"""Finite exact regression: adaptive oracle transcript band compiler.
Truth labels model exact SAT answers at each possible history; not SAT timing.
"""
from itertools import product
from math import comb, ceil, log2
import random


def paths(h):
    return list(product((0, 1), repeat=h))


def node(prefix):
    k = 1
    for b in prefix:
        k = 2*k + b
    return k-1


def truth(labels, h):
    a = ()
    for _ in range(h):
        a += (labels[node(a)],)
    return a


def feasible(labels, a):
    return all(not b or labels[node(a[:i])] for i,b in enumerate(a))


def deviations(pred, a):
    return sum(b != pred[node(a[:i])] for i,b in enumerate(a))


def count(h, d):
    return 0 if d < 0 else sum(comb(h,i) for i in range(min(h,d)+1))


def unrank(pred, h, d, rank):
    assert 1 <= rank <= count(h,d)
    a = ()
    for i in range(h):
        p = pred[node(a)]
        zeros = count(h-i-1, d-int(p != 0))
        if rank <= zeros:
            b = 0
        else:
            rank -= zeros
            b = 1
        d -= int(b != p)
        a += (b,)
    return a


def attempt(labels, pred, h, d):
    # Simulate exact existential SAT predicates by finite enumeration.
    band = [a for a in paths(h) if deviations(pred,a) <= d]
    f = [a for a in band if feasible(labels,a)]
    M = count(h,d)
    assert len(band) == M
    lo, hi, calls = 0, M+1, 0
    while hi-lo > 1:
        mid = (hi+lo)//2
        threshold = unrank(pred,h,d,mid)
        assert threshold == band[mid-1]
        calls += 1
        if any(a >= threshold for a in f):
            lo = mid
        else:
            hi = mid
    assert calls <= ceil(log2(M+1))
    if lo == 0:
        assert not f
        return None, calls, None
    a = unrank(pred,h,d,lo)
    assert a == max(f)
    calls += 1
    # Unrestricted rival challenge, not restricted to band.
    rival = any(b > a and feasible(labels,b) for b in paths(h))
    return (None if rival else a), calls, a


def check(labels,pred,h,totals):
    actual = truth(labels,h)
    assert actual == max(a for a in paths(h) if feasible(labels,a))
    totals['maxima'] += 1
    actual_d = deviations(pred,actual)
    for d in range(h+1):
        got,calls,anchor = attempt(labels,pred,h,d)
        assert (got is not None) == (actual_d <= d)
        if got is not None:
            assert got == actual
            totals['exits'] += 1
        else:
            totals['abstentions'] += 1
        if anchor is not None:
            # Decision-only challenge: only a lex-larger rival with a different output matters.
            above = [b for b in paths(h) if b > anchor and feasible(labels,b)]
            for output in (lambda a:0, lambda a:1, lambda a:sum(a)%2, lambda a:a[0], lambda a:a[-1]):
                bad = any(output(b) != output(anchor) for b in above)
                if not bad:
                    assert output(actual)==output(anchor)
                    totals['decision_exits'] += 1
                    totals['extra_decision_exits'] += int(got is None)
                elif got is not None:
                    raise AssertionError('true anchor cannot have larger feasible rival')
                totals['decision_checks'] += 1
        totals['attempts'] += 1
        totals['calls'] += calls
    # Adaptive expansion must eventually return the exact transcript.
    d=0
    while True:
        got,_,_=attempt(labels,pred,h,d)
        if got is not None:
            assert got==actual
            break
        d=min(h,max(1,2*d))
    totals['doubling'] += 1


def main():
    totals=dict(maxima=0,exits=0,abstentions=0,attempts=0,calls=0,doubling=0,decision_checks=0,decision_exits=0,extra_decision_exits=0)
    for h in (1,2,3):
        all_labels=list(product((0,1),repeat=2**h-1))
        for labels in all_labels:
            for pred in all_labels:
                check(labels,pred,h,totals)
    rng=random.Random(20261203)
    for h in (4,5,6,7,8):
        for _ in range(60):
            labels=tuple(rng.randrange(2) for _ in range(2**h-1))
            pred=tuple(rng.randrange(2) for _ in range(2**h-1))
            check(labels,pred,h,totals)
    print(totals)
    print('All assertions passed.')

if __name__=='__main__': main()
