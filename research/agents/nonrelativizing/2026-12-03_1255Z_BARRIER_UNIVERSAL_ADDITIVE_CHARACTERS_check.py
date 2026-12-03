#!/usr/bin/env python3
"""Finite checks for UAC-1. Standard library only; not an asymptotic proof."""
import itertools as it
import math
import cmath
import random
from collections import Counter
from fractions import Fraction

rng = random.Random(20261203)
D = 4
words = list(it.product(range(2), repeat=D))
X = [x for x in words if sum(x) % 2 == 0]
p = Fraction(1, 8)
Y = {t: sum((p ** sum(a != b for a,b in zip(t,x)) * (1-p) ** sum(a == b for a,b in zip(t,x)) for x in X), Fraction()) / len(X) for t in words}
U = {t: Fraction(1, len(words)) for t in words}
assert sum(Y.values()) == 1
counts = Counter()

def dot(a,t,M):
    return sum(x*y for x,y in zip(a,t)) % M

def char(dist,a,M):
    return sum(float(w)*cmath.exp(2j*math.pi*dot(a,t,M)/M) for t,w in dist.items())

def marginal(dist, positions):
    out=Counter()
    for t,w in dist.items(): out[tuple(t[i] for i in positions)]+=w
    return out

for k in range(4):
    for inds in it.combinations(range(D), k):
        assert marginal(Y,inds)==marginal(U,inds)
        counts['exact marginals']+=1
for M in range(2,10):
    for a in it.product(range(M), repeat=D):
        weight=sum(v!=0 for v in a)
        omega=cmath.exp(2j*math.pi/M)
        prod=sum(math.prod((1-float(p))*omega**(ai*xi)+float(p)*omega**(ai*(1-xi)) for ai,xi in zip(a,x)) for x in X)/len(X)
        actual=char(Y,a,M)
        assert abs(prod-actual)<1e-11
        difference=abs(actual-char(U,a,M))
        if weight<=3: assert difference<1e-11
        phases=[(2*math.pi*ai/M+math.pi)%(2*math.pi)-math.pi for ai in a]
        norm2=sum(v*v for v in phases)
        if norm2<=1: assert difference<=2*(math.e*norm2/8)+1e-11
        else: assert difference<=2*math.exp(-float(p)*norm2/math.pi**2)+1e-11
        assert difference<=2*math.exp(-float(p)/math.pi**2)+1e-11
        counts['character comparisons']+=1

for M in (6,12):
    mods=[d for d in range(2,M+1) if M%d==0]
    for _ in range(250):
        tree={}
        def walk(t):
            path=()
            for _ in range(3):
                if path not in tree:
                    q=rng.choice(mods)
                    tree[path]=(q,tuple(rng.randrange(q) for _ in range(D)))
                q,a=tree[path]
                path += (dot(a,t,q),)
            return path
        yy=Counter();uu=Counter()
        for t in words: yy[walk(t)]+=Y[t];uu[walk(t)]+=U[t]
        eps=2*math.exp(-float(p)/math.pi**2)
        for leaf in set(yy)|set(uu):
            assert abs(float(yy[leaf]-uu[leaf]))<=eps+1e-12
            for t in words:
                test=all(dot(tree[leaf[:i]][1],t,tree[leaf[:i]][0])==leaf[i] for i in range(3))
                assert test==(walk(t)==leaf)
                counts['leaf fiber checks']+=1
        tv=sum(abs(yy[l]-uu[l]) for l in set(yy)|set(uu))/2
        assert float(tv)<=len(set(yy)|set(uu))*eps/2+1e-12
        counts['adaptive tree checks']+=1

for prime,power in ((2,1),(2,2),(2,3),(3,1),(3,2),(5,1)):
    M=prime**power
    dim=9
    for _ in range(40):
        a=[rng.randrange(M) for _ in range(dim)]
        residue=rng.randrange(M)
        shift=(-residue)%M
        values=[]
        for mask in range(1<<dim):
            z=shift+sum(a[i] for i in range(dim) if mask>>i&1)
            v=math.comb(z+M-1,M-1)%prime
            assert v==int(z%M==0)
            values.append(v)
            counts['prime power indicator checks']+=1
        coeff=values[:]
        for i in range(dim):
            for mask in range(1<<dim):
                if mask>>i&1: coeff[mask]=(coeff[mask]-coeff[mask^(1<<i)])%prime
        deg=max((j.bit_count() for j,v in enumerate(coeff) if v),default=-1)
        assert deg<=M-1
        if deg>=0: assert sum(v!=0 for v in values)>=2**(dim-deg)
        counts['degree and support checks']+=1

for _ in range(2000):
    scale=rng.choice((0.05,0.2,0.5,1,math.pi))
    theta=[rng.uniform(-scale,scale) for _ in range(D)]
    norm2=sum(t*t for t in theta)
    def phase(dist):
        return sum(float(w)*cmath.exp(1j*sum(a*b for a,b in zip(theta,t))) for t,w in dist.items())
    err=abs(phase(Y)-phase(U))
    if norm2<=1: assert err<=2*math.e*norm2/8+1e-11
    else: assert err<=2*math.exp(-float(p)*norm2/math.pi**2)+1e-11
    assert err<=2*math.exp(-float(p)/math.pi**2)+1e-11
    counts['arbitrary real phase checks']+=1
    def moment(dist,j):
        return sum(float(w)*sum(a*(b-.5) for a,b in zip(theta,t))**j for t,w in dist.items())
    for j in range(3):
        assert abs(moment(Y,j)-moment(U,j))<1e-11
        counts['moment checks']+=1
    assert abs(moment(U,2)-norm2/4)<1e-11
print(dict(counts))
print('Total:',sum(counts.values()),'Discrepancies: 0')
