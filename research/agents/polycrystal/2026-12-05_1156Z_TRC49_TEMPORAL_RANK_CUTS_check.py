#!/usr/bin/env python3
"""Finite checks for TRC-49; no SAT, RAM timing, or memory benchmark."""
from itertools import product
from collections import Counter, defaultdict
import random

def rank(vs):
    piv={}
    for v in vs:
        while v:
            k=v.bit_length()-1
            if k in piv: v ^= piv[k]
            else: piv[k]=v; break
    return len(piv)

def mv(X,a):
    return sum(((row&a).bit_count()%2)<<i for i,row in enumerate(X))

def main():
    rng=random.Random(49)
    checks=Counter()
    for m,k in [(1,2),(2,2),(2,3),(3,3)]:
        matrices=list(product(range(1<<k),repeat=m))
        for _ in range(40):
            A=[rng.randrange(1<<k) for _ in range(rng.randrange(1,6))]
            for i in range(len(A)+1):
                rho=rank(A)-rank(A[:i])
                fibers=defaultdict(Counter)
                for X in matrices:
                    y=tuple(mv(X,a) for a in A)
                    fibers[y[:i]][y[i:]]+=1
                for f in fibers.values():
                    assert len(f)==1<<(m*rho)
                    assert len(set(f.values()))==1
                    checks['uniform_conditional_fibers']+=1
                checks['rank_cuts']+=1
    for X in product(range(4),repeat=2):
        for table in range(16):
            R=lambda a,b: (table>>(2*a+b))&1
            root=any(all(R(a,b) for b in range(2)) for a in range(2))
            lift=lambda a,u,b,v: R(a,b) or v!=mv(X,u)
            assert root==any(all(lift(a,u,b,v) for b in range(2) for v in range(4)) for a in range(2) for u in range(4))
            for a,u in product(range(2),range(4)):
                for b,v in product(range(2),range(4)):
                    assert (not lift(a,u,b,v)) == ((not R(a,b)) and v==mv(X,u))
                    checks['lift_counterexample_checks']+=1
            checks['lift_roots']+=1
    # Basis queries: pure preloaded memory (discard answered columns) vs pure input reads.
    for m,k,D in product(range(1,9),range(1,9),range(1,9)):
        T=k*D
        demand=m*D*k*(k+1)//2
        # cuts t=0,...,T-1. Reply reads at end of each D-slot interval.
        cm=sum(m*(k-t//D) for t in range(T))
        weighted=sum(m*(i+1)*D for i in range(k))
        assert cm==weighted==demand
        assert m*k*D==sum(m*D for _ in range(k))
        checks['temporal_boundary_controls']+=1
    # GF(4), linear extension: two distinct shifts, weights solve w1+w2=1,
    # w1*l1+w2*l2=0. Use l1=1,l2=2; w1=3? 2/(1+2)=3, w2=2.
    def mul(a,b):
        v=0
        while b:
            if b&1:v^=a
            b>>=1;a<<=1
            if a&4:a^=7
        return v
    w1,w2=3,2
    assert w1^w2==1 and mul(w1,1)^mul(w2,2)==0
    for X in product(range(4),repeat=2):
        for a in range(4):
            for dirty in product(range(4),repeat=2):
                for row in X:
                    f=lambda y: (y[0] if row&1 else 0)^(y[1] if row&2 else 0)
                    y1=tuple(((a>>i)&1)^dirty[i] for i in range(2))
                    y2=tuple(((a>>i)&1)^mul(2,dirty[i]) for i in range(2))
                    assert mul(w1,f(y1))^mul(w2,f(y2))==((row&a).bit_count()%2)
                    checks['two_shift_linear_checks']+=1
    print(dict(checks))
if __name__=='__main__': main()
