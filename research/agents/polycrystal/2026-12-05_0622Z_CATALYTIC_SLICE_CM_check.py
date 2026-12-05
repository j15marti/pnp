"""Finite checks for CSM-1. Not a catalytic algorithm benchmark."""
from fractions import Fraction
from itertools import product
from math import comb, exp
from random import Random
import json

# Exact probability that k specified symbols occur at most once in m IID draws.
# Choose j symbols that occur once and assign them to ordered distinct slots.
def prob(n,m,k):
    f=Fraction(0)
    for j in range(min(m,k)+1):
        falling=1
        for i in range(j): falling*=m-i
        f+=Fraction(comb(k,j)*falling*(n-k)**(m-j),n**m)
    return f

occ=0; brute=0
for n in range(2,121):
    for m in range((n+1)//2,n+1):
        for k in {0,1,n//4,n//2,n-1,n}:
            p=prob(n,m,k)
            assert float(p)<=2*(1.25*exp(-.25))**k+1e-12
            occ+=1
            if n<=5:
                b=sum(all(t.count(i)<=1 for i in range(k)) for t in product(range(n),repeat=m))
                assert p==Fraction(b,n**m)
                brute+=1

# For lossy restoration, maps may merge at most B(C,e) catalyst strings.
# Generate legitimate boundary maps from independent per-input assignments of
# initial strings into output Hamming balls and verify domination pointwise.
rng=Random(4261204); maps=0; entries=0; events=0
for C in range(1,7):
    for e in range(C+1):
        B=sum(comb(C,j) for j in range(e+1))
        for s in range(3):
            states=1<<(C+s)
            for trial in range(12):
                counts=[]
                for x in range(8):
                    row=[0]*states
                    # Each boundary state maps to one final catalyst, upper C bits.
                    # Lower clean bits may depend on x and u arbitrarily.
                    perm=list(range(1<<C)); rng.shuffle(perm)
                    # Select final within the permitted distance.
                    for u in range(1<<C):
                        f=u if e==0 else rng.choice([v for v in perm if (v^u).bit_count()<=e])
                        z=(f<<s)|rng.randrange(1<<s)
                        row[z]+=1
                    assert max(row)<=B and sum(row)==1<<C
                    entries+=states
                    counts.append(row)
                for j in range(8):
                    event=[(x,z) for x in range(8) for z in range(states) if rng.randrange(7)==0]
                    mass=sum(counts[x][z] for x,z in event)
                    assert mass<=B*len(event)
                    events+=1
                maps+=1

# Each offset partitions the horizon; every normal cut appears exactly once
# across all offsets, in addition to initial partial windows.
parts=0
for T in range(1,100):
    for q in range(1,40):
        cuts=[]
        for r in range(q):
            start=list(range(r,T,q))
            cuts.extend(start)
            bounds=sorted(set([0,T]+start))
            assert sum(b-a for a,b in zip(bounds,bounds[1:]))==T
            assert max(b-a for a,b in zip(bounds,bounds[1:]))<=q
            parts+=1
        assert sorted(cuts)==list(range(T))

# Counterexample for two-pass output and Hamming-syndrome lossy cache.
mask_cases=0
for n in range(1,7):
    for x in range(1<<n):
        for u in range(1<<n):
            assert u^(u^x)==x
            mask_cases+=1
hamming=0
for r in range(1,5):
    C=(1<<r)-1
    def syn(u):
        a=0
        while u:
            k=(u&-u).bit_length(); a^=k; u&=u-1
        return a
    for u in range(1<<C):
        su=syn(u)
        for x in range(1<<r):
            d=su^x; v=u^(1<<(d-1)) if d else u
            assert (u^v).bit_count()<=1 and syn(v)==x
            hamming+=1
results=dict(occupancy_inequalities=occ,brute_occupancy=brute,lossy_maps=maps,boundary_entries=entries,event_checks=events,offset_partitions=parts,xor_mask_cases=mask_cases,hamming_cases=hamming,assertion_failures=0)
print(json.dumps(results,indent=2))
