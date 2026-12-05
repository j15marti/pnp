from itertools import combinations
import random

def deg(a): return a.bit_length()-1

def rem(a,b):
    while a and deg(a)>=deg(b): a ^= b << (deg(a)-deg(b))
    return a

def mul(a,b):
    out=0
    while b:
        if b&1: out ^= a
        a <<=1; b >>=1
    return out

def power(a,n,g):
    v=1
    while n:
        if n&1: v=rem(mul(v,a),g)
        a=rem(mul(a,a),g); n >>=1
    return v

def irreducible(g):
    return all(rem(g,h) for d in range(1,deg(g)//2+1) for h in range(1<<d,1<<(d+1)))

def rank(cols):
    piv={}
    for x in cols:
        while x:
            j=deg(x)
            if j in piv: x ^= piv[j]
            else: piv[j]=x; break
    return len(piv)

def fingerprint(y,gs):
    out=0; shift=0
    for g in gs:
        out |= rem(y,g)<<shift; shift+=deg(g)
    return out

rng=random.Random(20261205)
counts=dict(separators=0,rank=0,fibers=0,parity=0,updates=0,raw_collisions=0,threshold=0)
# k=m+A+2; exhaustive small targets and random families.
for M,A in [(2,1),(3,1),(4,1),(5,2),(8,2),(12,3)]:
    k=(M-1).bit_length()+A+2
    gs=[g for g in range((1<<k)|1,1<<(k+1),2) if irreducible(g)]
    for _ in range(120):
        y=rng.randrange(1<<M); H=rng.sample([x for x in range(1<<M) if x!=y],min(1<<A,(1<<M)-1))
        assert any(all(rem(y^h,g) for h in H) for g in gs)
        counts['separators']+=1
# Exact degree-k separator threshold: build adversarial difference products.
for k in range(2,9):
    mods=[g for g in range((1<<k)|1,1<<(k+1),2) if irreducible(g)]
    for M in range(k+1,65):
        cap=(M-1)//k
        H=[]
        for j in range(0,len(mods),cap):
            d=1
            for g in mods[j:j+cap]: d=mul(d,g)
            assert deg(d)<M and d
            H.append(d)
        assert len(H)==(len(mods)+cap-1)//cap
        assert all(any(rem(h,g)==0 for h in H) for g in mods)
        assert all(any(all(rem(h,g)!=0 for h in H if h!=drop) for g in mods) for drop in H)
        counts['threshold']+=1
# CRT rank and uniform fibers; any distinct irreducibles, not necessarily same degree.
gs=[g for k in range(1,5) for g in range(1<<k,1<<(k+1)) if irreducible(g)]
for M in range(1,10):
    for count in range(1,4):
        for mods in combinations(gs,count):
            R=min(M,sum(map(deg,mods)))
            assert rank([fingerprint(1<<i,mods) for i in range(M)])==R
            counts['rank']+=1
            if M<=7:
                hist={}
                for y in range(1<<M):
                    v=fingerprint(y,mods); hist[v]=hist.get(v,0)+1
                assert len(hist)==1<<R and set(hist.values())=={1<<(M-R)}
                counts['fibers']+=1
# Padded inverse monomial encoding turns all fingerprint bits into parity SAT result.
for g in [g for g in gs if deg(g)>=2]:
    k=deg(g); L=1<<(k-1).bit_length(); order=(1<<k)-1
    for n in range(1,5):
        for _ in range(100):
            f=rng.getrandbits(1<<n); y=0
            for j in range(1<<n):
                if (f>>j)&1: y ^= power(2,(-j*L)%order,g)<<(j*L)
            assert rem(y,g)==(f.bit_count()&1)
            counts['parity']+=1
            i=rng.randrange((1<<n)*L)
            assert rem(y^(1<<i),g)==(rem(y,g)^power(2,i,g))
            counts['updates']+=1
            assert rem(1<<i,g)!=0
            counts['raw_collisions']+=1
print(counts, 'total',sum(counts.values()), 'failures 0')
