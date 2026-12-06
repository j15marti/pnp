#!/usr/bin/env python3
"""Field-rank and fresh-reply finite controls for M49-BVC-3."""
from itertools import combinations
import random
# import shared checker with its repository filename
from importlib import import_module
shared=import_module("2026-12-06_SYNTHESIS_BATCH_VANDERMONDE_CAPACITY_check")
mul,rank,parity=shared.mul,shared.rank,shared.parity

def rows(x,k,n):
    out=[0]*n; p=1
    for j in range(k):
        for i in range(n):
            v=mul(p,1<<i,n)
            for a in range(n): out[a]|=((v>>a)&1)<<(j*n+i)
        p=mul(p,x,n)
    return out

def main():
    rng=random.Random(105); checks=0
    for n,k in [(2,6),(3,7)]:
        for m in range(1,min(k,(1<<n)-1)+1):
            b=k//m
            for xs in combinations(range(1,1<<n),m):
                R=[r for x in xs for r in rows(x,k,n)]
                for q in range(3):
                    for _ in range(8):
                        J=rng.sample(range(k),rng.randint(0,min(k,m*q)))
                        h=rng.randrange(4)
                        A=[1<<(j*n+i) for j in J for i in range(n)]
                        A += [rng.randrange(1<<(n*k)) for _ in range(h)]
                        assert rank(A+R)-rank(A)>=max(0,n*(m-(m*q)//b)-h)
                        checks+=1
    n=2;k=4;m=3;H=(1,2,3);R=[rows(x,k,n) for x in H]; successes=0
    for z in range(1<<(n*k)):
        y=[sum(parity(z&r)<<i for i,r in enumerate(Rx)) for Rx in R]
        successes+=all(a in (0,1) for a in y)
    assert successes==2**(n*k-m)
    print(f'field-rank checks={checks}, omniscient fresh-helper seeds={2**(n*k)}, covered={successes}, failures=0')
if __name__=='__main__': main()
