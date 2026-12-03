#!/usr/bin/env python3
"""Reproduce CDV-1 finite checks. Python 3, standard library only."""
from itertools import combinations, product
from random import Random
from math import ceil

rng = Random(20261203)

def rank(vs):
    piv = {}
    for v in vs:
        while v:
            p = v.bit_length()-1
            if p in piv: v ^= piv[p]
            else:
                piv[p]=v
                break
    return len(piv)

def span(vs):
    out=[0]
    for v in vs: out += [x^v for x in out]
    return out

def anf_degree(values):
    a=list(values); n=(len(a)).bit_length()-1
    for j in range(n):
        for i in range(len(a)):
            if i>>j&1: a[i]^=a[i^(1<<j)]
    return max((i.bit_count() for i,b in enumerate(a) if b),default=-1)

def low_masks(n,d):
    for k in range(min(n,d)+1):
        for inds in combinations(range(n),k): yield sum(1<<i for i in inds)

def diagonal(x,s,d):
    return sum(all(x>>(j*s+i)&1 for j in range(d+1)) for i in range(s))&1

def flat_bases(n,k):
    # Unique RREF bases: leading pivots with arbitrary allowed nonpivot entries.
    for piv in combinations(range(n),k):
        cols=[(i,j) for i,p in enumerate(piv) for j in range(p+1,n) if j not in piv]
        for bits in range(1<<len(cols)):
            b=[1<<p for p in piv]
            for a,(i,j) in enumerate(cols):
                if bits>>a&1: b[i]|=1<<j
            yield b, [j for j in range(n) if j not in piv]

def test_flats():
    count=0; mins={}
    for d,s in [(1,1),(1,2),(1,3),(2,1),(2,2)]:
        n=(d+1)*s; best=n
        for k in range(n+1):
            for b,free in flat_bases(n,k):
                points=span(b)
                for shift in span([1<<j for j in free]):
                    deg=anf_degree([diagonal(shift^x,s,d) for x in points]); count+=1
                    if deg<=d:
                        best=min(best,n-k)
                        assert n-k>=ceil(s/d),(d,s,k,shift,b)
        mins[(d,s)]=best
    return count,mins

def test_random():
    count=0; hits=0
    for d,s in [(1,4),(2,3),(2,4),(3,2),(3,3),(4,2)]:
        n=(d+1)*s
        for _ in range(200):
            k=rng.randrange(n+1); b=[]
            while len(b)<k:
                v=rng.randrange(1,1<<n)
                if rank(b+[v])>len(b): b.append(v)
            shift=rng.randrange(1<<n)
            deg=anf_degree([diagonal(shift^x,s,d) for x in span(b)])
            if deg<=d: hits+=1; assert n-k>=ceil(s/d)
            count+=1
    return count,hits

def test_shell_hitting():
    # A has already been parameterized by free z. Each excluded affine flat is a conjunction of equations.
    count=0; positives=0
    for _ in range(3000):
        n=rng.randrange(1,10); d=rng.randrange(0,4); r=rng.randrange(0,4)
        terms=[m for m in low_masks(n,d) if rng.randrange(2)]
        excludes=[[(rng.randrange(1,1<<n),rng.randrange(2)) for _ in range(rng.randrange(1,5))] for _ in range(r)]
        def bad(z):
            return (sum(z&t==t for t in terms)&1) and all(any(((z&a).bit_count()&1)!=b for a,b in flat) for flat in excludes)
        full=any(bad(z) for z in range(1<<n)); small=any(bad(z) for z in low_masks(n,d+r))
        assert full==small; count+=1; positives+=int(full)
    return count,positives

def test_information_sets():
    count=0
    for n in range(1,9):
        for d in range(n+1):
            masks=list(low_masks(n,d)); rows=[sum((z&t==t)<<i for i,t in enumerate(masks)) for z in masks]
            assert rank(rows)==len(masks); count+=1
    return count

if __name__=='__main__':
    print('exhaustive affine flat cases, observed min codims:',test_flats())
    print('random affine flat cases, degree-lowering cases:',test_random())
    print('shell hitting cases, nonempty bad shells:',test_shell_hitting())
    print('information-set ranks:',test_information_sets())
    print('all checks passed')
