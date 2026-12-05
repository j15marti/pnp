"""Finite controls for M49-CDH. Not a physical-memory benchmark."""
from itertools import combinations
from fractions import Fraction
import random, json
rng=random.Random(491205)

def parity(x): return x.bit_count() & 1

def hash_val(x, rows, b):
    return b ^ sum(parity(x & a)<<i for i,a in enumerate(rows))

def cover_steps(hit,H):
    # Greedily choose a translate covering the most uncovered seeds.
    U=set(range(1<<H)); steps=0
    while U and steps < H+1:
        shift=max(range(1<<H),key=lambda s:sum((x^s) in hit for x in U))
        U={x for x in U if (x^shift) not in hit}; steps+=1
    return not U

counts={'hash_probability':0,'dense_cover':0,'sparse_noncover':0,'joint_bank_controls':0,'injective_boundary_controls':0,'deadline_incidence_controls':0}
# All subsets of domains of size 2 and 4; seeded subsets of size 8.
for d in (1,2,3):
    subsets=range(1<<(1<<d)) if d<3 else rng.sample(range(256),100)
    for r in (0,1,2):
        H=r*(d+1)
        if H>8: continue
        for mask in subsets:
            A=[a for a in range(1<<d) if mask>>a&1]; K=len(A)
            hit=set()
            for seed in range(1<<H):
                rows=[(seed>>(i*d))&((1<<d)-1) for i in range(r)]
                b=seed>>(r*d)
                if any(hash_val(a,rows,b)==0 for a in A): hit.add(seed)
            p=Fraction(len(hit),1<<H)
            assert p<=Fraction(K,1<<r)
            assert p>=Fraction(K,K+(1<<r))
            counts['hash_probability']+=1
            if K>=1<<r:
                assert p>=Fraction(1,2) and cover_steps(hit,H)
                counts['dense_cover']+=1
            if K*(H+1)<1<<r:
                assert len(hit)*(H+1)<1<<H
                counts['sparse_noncover']+=1
# Independent counting checks on small full banks, random partial decoders.
for _ in range(120):
    m=3; L=3; C=rng.randrange(0,5); s=rng.randrange(0,5)
    pairs=[(v,w) for v in range(1<<C) for w in range(1<<(s+1)) if w]
    for j in range(1,m+1):
        for J in combinations(range(m),j):
            A=[rng.randrange(1<<(j*L)) if rng.random()<.8 else None for _ in pairs]
            hist=[A.count(y) for y in range(1<<(j*L))]
            assert sum(hist)<=len(pairs)
            for r in range(C+1):
                H=r*(C+s+2)
                bad=sum(k*(H+1)>=1<<r for k in hist)
                assert bad*(1<<r)<=(H+1)*len(pairs)
                counts['joint_bank_controls']+=1
# Simulated injective boundary state maps: probability bound on admitted pairs.
for _ in range(300):
    C=rng.randrange(0,7); s=rng.randrange(0,5); N=1<<C
    universe=list(range(N*(1<<s)))
    states=rng.sample(universe,N)
    good=set(rng.sample(universe,rng.randrange(len(universe)+1)))
    assert sum(z in good for z in states)<=len(good)
    counts['injective_boundary_controls']+=1
# Distinct output blocks, possibly overlapping deadline windows; count incidence.
for _ in range(1000):
    m=rng.randrange(1,20); D=rng.randrange(2,30); t=0; intervals=[]
    for j in range(m):
        t+=rng.randrange(0,6); a=t; t+=rng.randrange(1,15); e=t
        intervals.append((max(0,e-D),a))
    total=sum(max(0,b-a+1) for a,b in intervals)
    assert total==sum(sum(a<=i<=b for a,b in intervals) for i in range(t+1))
    counts['deadline_incidence_controls']+=1
print(json.dumps(counts,indent=2))
