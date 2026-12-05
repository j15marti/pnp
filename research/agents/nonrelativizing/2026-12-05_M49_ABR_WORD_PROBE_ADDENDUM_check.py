"""ABR-6 exact tilted prefix weights and adaptive range coding controls."""
from fractions import Fraction
from itertools import product
from math import prod
import random


def weights(L, sets, i, hit, a, b):
    M = L ** (len(sets)-i-1)
    U = prod(L-len(S) for S in sets[i+1:])
    return [a*M-(a-b)*(0 if hit or v in sets[i] else U) for v in range(L)]


def model(L, k, prefix, m):
    # A history-dependent set of at most k candidate coordinates; group of
    # min(k, remaining) consecutive new blocks; no raw input dependence.
    d=min(k,m-len(prefix)); S=[set() for _ in range(d)]
    seed=sum((i+1)*(v+1) for i,v in enumerate(prefix))
    for r in range(k): S[(seed+r*r)%d].add((seed+3*r)%L)
    return S


def update(lo,hi,ws,v):
    total=sum(ws); width=hi-lo
    return (lo+width*Fraction(sum(ws[:v]),total),lo+width*Fraction(sum(ws[:v+1]),total))


def interval_code(lo,hi):
    n=0
    while True:
        q=1<<n; j=(lo.numerator*q+lo.denominator-1)//lo.denominator
        if Fraction(j+1,q)<=hi:return (j,n)
        n+=1


def enc(x,L,k,a,b):
    lo,hi=Fraction(0),Fraction(1); i=0
    while i<len(x):
        S=model(L,k,x[:i],len(x)); hit=False
        for j in range(len(S)):
            v=x[i+j]; lo,hi=update(lo,hi,weights(L,S,j,hit,a,b),v); hit=hit or v in S[j]
        i+=len(S)
    return interval_code(lo,hi)


def dec(code,m,L,k,a,b):
    j,n=code; r=Fraction(2*j+1,2**(n+1)); out=[]
    while len(out)<m:
        S=model(L,k,out,m); hit=False
        for i in range(len(S)):
            ws=weights(L,S,i,hit,a,b); Z=sum(ws); c=0
            for v,w in enumerate(ws):
                if r<Fraction(c+w,Z):
                    r=(r*Z-c)/w;out.append(v);hit=hit or v in S[i];break
                c+=w
            else: raise AssertionError('no symbol')
    return tuple(out)


if __name__=='__main__':
    rng=random.Random(20261205); checks=0; roundtrips=0
    for _ in range(300):
        L=rng.randrange(2,7); d=rng.randrange(1,5); a=rng.randrange(2,8); b=rng.randrange(1,a)
        S=[set(rng.sample(range(L),rng.randrange(L+1))) for _ in range(d)]
        for i in range(d):
            for h in (False,True):
                ws=weights(L,S,i,h,a,b)
                for v in range(L):
                    brute=sum(a if h or v in S[i] or any(z in T for z,T in zip(tail,S[i+1:])) else b for tail in product(range(L),repeat=d-i-1))
                    assert brute==ws[v];checks+=1
    for L,k,m in [(4,3,4),(6,4,5),(17,8,18),(33,16,40),(129,64,130)]:
        for _ in range(40):
            x=tuple(rng.randrange(L) for _ in range(m));a,b=3,2
            assert dec(enc(x,L,k,a,b),m,L,k,a,b)==x;roundtrips+=1
    print(f'exact tilted prefix-weight checks={checks}; adaptive variable-alphabet roundtrips={roundtrips}; failures=0')
