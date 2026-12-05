#!/usr/bin/env python3
"""Finite semantic controls for M49-TNC; no asymptotic benchmark."""
from itertools import product
from random import Random


def nxt(row, rule):
    w = len(row)
    return tuple((rule >> (4*(row[i-1] if i else 0) + 2*row[i] + (row[i+1] if i+1<w else 0))) & 1 for i in range(w))


def trace(init, steps, rule):
    rows = [init]
    for _ in range(steps):
        rows.append(nxt(rows[-1], rule))
    return tuple(rows)


def first_error(rows, init, rule):
    for i, (a,b) in enumerate(zip(rows[0],init)):
        if a != b: return ('init',0,i)
    for t in range(len(rows)-1):
        want = nxt(rows[t],rule)
        for i, (a,b) in enumerate(zip(rows[t+1],want)):
            if a != b: return ('step',t,i)
    return None


def check_error(rows, init, rule, e):
    kind,t,i = e
    if kind == 'init': return rows[0][i] != init[i]
    return rows[t+1][i] != nxt(rows[t],rule)[i]


def duel(A,B,rule):
    assert A[0] == B[0] and A[-1] != B[-1]
    lo,hi = 0,len(A)-1
    calls = 0
    while hi-lo > 1:
        mid=(lo+hi)//2
        calls += 1
        if A[mid] == B[mid]: lo=mid
        else: hi=mid
    assert A[lo] == B[lo] and A[hi] != B[hi] and hi==lo+1
    i=next(i for i,(a,b) in enumerate(zip(A[hi],B[hi])) if a!=b)
    expected=nxt(A[lo],rule)[i]
    bad=tuple(j for j,C in enumerate((A,B)) if C[hi][i] != expected)
    assert len(bad)==1
    return bad[0],('step',lo,i),calls


def run():
    total=coverage=shared=duels=honest=0
    for w,t in [(2,2),(3,2)]:
        for rule in [0,30,90,110,150,255]:
            for init in product((0,1),repeat=w):
                actual=trace(init,t,rule)
                accepted=[0,0]
                for bits in product((0,1),repeat=w*(t+1)):
                    C=tuple(tuple(bits[j*w:(j+1)*w]) for j in range(t+1))
                    e=first_error(C,init,rule)
                    total+=1
                    assert (e is None)==(C==actual)
                    if e is None: accepted[C[-1][0]]+=1
                    else:
                        assert check_error(C,init,rule,e)
                        # Same local failure refutes either claimed terminal bit.
                        for d in (0,1):
                            assert check_error(C,init,rule,e)
                            shared+=1
                assert accepted[actual[-1][0]]==1 and accepted[1-actual[-1][0]]==0
                coverage+=1
    rng=Random(20261205)
    for _ in range(6000):
        w,t=rng.randint(2,12),rng.randint(1,40)
        rule=rng.randrange(256)
        init=tuple(rng.randrange(2) for _ in range(w))
        A=trace(init,t,rule) if rng.randrange(2) else (init,)+tuple(tuple(rng.randrange(2) for _ in range(w)) for _ in range(t))
        B=(init,)+tuple(tuple(rng.randrange(2) for _ in range(w)) for _ in range(t))
        if B[-1]==A[-1]:
            B=B[:-1]+((1-B[-1][0],)+B[-1][1:],)
        bad,e,calls=duel(A,B,rule)
        assert check_error((A,B)[bad],init,rule,e)
        assert calls <= (t-1).bit_length()
        duels+=1
        if first_error(A,init,rule) is None:
            assert bad==1
            honest+=1
    print({'tableau_checks':total,'unique_coverage_checks':coverage,'shared_refuter_checks':shared,'duels':duels,'honest_prover_duels':honest,'assertion_failures':0})


if __name__=='__main__': run()
