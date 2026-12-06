#!/usr/bin/env python3
"""Finite controls for M49-BVC batch Vandermonde capacity (not a proof)."""
from itertools import combinations, product
from collections import defaultdict, Counter
from fractions import Fraction
from math import floor
import random

def mul(a,b,n):
    mod={2:0b111,3:0b1011}[n]; y=0
    while b:
        if b&1: y^=a
        b>>=1; a<<=1
        if a>>n: a^=mod
    return y

def row(x,k,n):
    p=1; r=0
    for j in range(k):
        for i in range(n):
            r|=(mul(p,1<<i,n)&1)<<(j*n+i)
        p=mul(p,x,n)
    return r

def rank(rows):
    b={}
    for r in rows:
        while r:
            j=r.bit_length()-1
            if j in b: r^=b[j]
            else: b[j]=r; break
    return len(b)

def parity(x): return x.bit_count()&1

def main():
    rng=random.Random(49); rank_checks=0; fiber_checks=0; tail_checks=0
    for n,k in [(2,6),(3,7),(3,9)]:
        for m in range(1,min(k,(1<<n)-1)+1):
            b=k//m
            for xs in combinations(range(1,1<<n),m):
                rows=[row(x,k,n) for x in xs]
                for q in range(3):
                    for _ in range(8):
                        J=rng.sample(range(k),rng.randint(0,min(k,m*q)))
                        h=rng.randrange(4)
                        known=[1<<(j*n+i) for j in J for i in range(n)]
                        known += [rng.randrange(1<<(n*k)) for _ in range(h)]
                        assert rank(known+rows)-rank(known)>=max(0,m-h-(m*q)//b)
                        rank_checks+=1
    # Enumerate all seeds in GF(4)^6 for adaptive predictors, with shared linear bank.
    n=2;k=6;M=3;rows={x:row(x,k,n) for x in range(1,M+1)}
    for m,q,h in product(range(1,4),range(2),range(2)):
        b=k//m; d=m*q//b; r=max(0,m-h-d)
        for _ in range(6):
            bank=rng.randrange(1<<(n*k)) if h else 0
            keys=[rng.randrange(k) for _ in range(M+1)]
            masks=[rng.randrange(4) for _ in range(M+1)]
            def predict(z,x):
                c=parity(z&bank) if h else 0
                j=(keys[x]+c)%k
                v=(z>>(j*n))&3 if q else 0
                return (c^parity(v&masks[x])), (j,v) if q else ()
            correct_counts=Counter()
            for z in range(1<<(n*k)):
                correct_counts[sum(predict(z,x)[0]==parity(z&rows[x]) for x in rows)]+=1
            for xs in combinations(rows,m):
                fibers=defaultdict(Counter); allok=0
                for z in range(1<<(n*k)):
                    answers=[predict(z,x) for x in xs]
                    key=(parity(z&bank) if h else 0,tuple(t for _,t in answers))
                    true=tuple(parity(z&rows[x]) for x in xs)
                    fibers[key][true]+=1
                    allok+=int(true==tuple(y for y,_ in answers))
                assert Fraction(allok,1<<(n*k))<=Fraction(1,1<<r)
                for c in fibers.values():
                    assert len(c)>=1<<r and len(set(c.values()))==1
                    fiber_checks+=1
            for a in [Fraction(2,3),Fraction(1),Fraction(5,6)]:
                l=a-Fraction(m-1,M)
                if l>0:
                    observed=Fraction(sum(count for ok,count in correct_counts.items() if Fraction(ok,M)>=a),1<<(n*k))
                    assert observed*l**m<=Fraction(1,1<<r)
                    tail_checks+=1
    print(f'rank checks={rank_checks}, adaptive transcript fibers={fiber_checks}, tail inequalities={tail_checks}, failures=0')

if __name__=='__main__': main()
