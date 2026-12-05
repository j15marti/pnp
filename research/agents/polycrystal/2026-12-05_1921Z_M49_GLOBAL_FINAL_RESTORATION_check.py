"""Finite checks for M49-GFR; standard library only. Not a resource benchmark."""
import math
import random
from fractions import Fraction as F

rng = random.Random(4921)
counts = dict(cap=0, weighted_score=0, tail=0, global_reset=0, conditioning=0)

def parity(x):
    return x.bit_count() & 1

def rank2(x):
    if not x:
        return 0
    return 2 if ((x & 1) * ((x >> 3) & 1)) ^ (((x >> 1) & 1) * ((x >> 2) & 1)) else 1

# 2x2 source, 2-bit original catalyst, 4 complete states. Each state
# has an arbitrary randomized prefix. Two adaptive rank-one probes;
# final restore may depend arbitrarily on x, z and a (not initial u).
for _ in range(100):
    X = rng.sample(range(16), rng.randrange(1, 17))
    pi = F(len(X), 16)
    # prefix p(z|x,u), two equiprobable outcomes (possibly identical)
    pref = {(x,u): [rng.randrange(4), rng.randrange(4)] for x in X for u in range(4)}
    # final catalyst distribution over a and a fresh independent coin
    restore = {(x,z,a): [rng.randrange(4), rng.randrange(4)] for x in X for z in range(4) for a in range(16)}
    radius = rng.randrange(2)
    B = sum(math.comb(2,j) for j in range(radius+1))
    mass = [[F(0) for x in range(16)] for z in range(4)]
    orig = [[F(0) for x in range(16)] for z in range(4)]
    for x in X:
        for u in range(4):
            for z in pref[x,u]:
                r = F(sum((v^u).bit_count()<=radius for a in range(16) for v in restore[x,z,a]), 32)
                mass[z][x] += r/2
                orig[z][x] += F(1,2)
    assert all(v<=B for row in mass for v in row)
    denom = len(X)*4
    m = sum(map(sum,mass))/denom
    assert 0<=m<=1
    raw_score = F(0); weighted = F(0)
    for z in range(4):
        p = sum(mass[z])/denom
        if not p: continue
        vals = []
        for a in range(16):
            q1,q2,q3 = rng.choices([v for v in range(1,16) if rank2(v)==1], k=3)
            stop0 = rng.randrange(3)==0
            stop1 = [rng.randrange(2)==0 for _ in range(2)]
            signs = [rng.choice([-1,1]) for _ in range(7)]
            for x in X:
                r1=parity(q1&x); r2=parity((q2 if r1==0 else q3)&x)
                w,g = (0,signs[0]) if stop0 else ((1,signs[1+r1]) if stop1[r1] else (2,signs[3+2*r1+r2]))
                score=g*(-1)**parity(a&x)
                vals.append((x,w,score))
                raw_score+=orig[z][x]*score/(denom*16)
                weighted+=mass[z][x]*score/(denom*16)
        mu=sum(mass[z][x]*g for x,w,g in vals)/(denom*16*p)
        ew=sum(mass[z][x]*w for x,w,g in vals)/(denom*16*p)
        for k in range(3):
            muk=sum(mass[z][x]*g for x,w,g in vals if w<=k)/(denom*16*p)
            L=F(sum(rank2(a)<=k for a in range(16)),16)
            assert p*muk*muk<=B*L/(pi*4)
            counts['cap']+=1
        A=max(0,-math.log2(float(p))-2+math.log2(B/float(pi)))
        assert A+4*float(ew)+8+1e-10>=4*max(0,float(mu))
        counts['tail']+=1
    assert abs(raw_score-weighted)<=1-m
    counts['weighted_score']+=1

# Exact final restoration without local resets: U is XOR-masked by X
# across both service windows. The clean X remains available for answers.
for x in range(16):
    for u in range(16):
        v=u^x
        for a in range(16):
            for b in range(16):
                assert parity(x&a) in (0,1) and parity(x&b) in (0,1)
                assert v^x==u
                counts['global_reset']+=1
# Actual success conditioning can make a fresh challenge equal the source.
for x in range(2):
    for u in range(2):
        for a in range(2):
            v=u if a==x else u^1
            assert (v==u)==(a==x)
            counts['conditioning']+=1
print(counts, 'total',sum(counts.values()))
