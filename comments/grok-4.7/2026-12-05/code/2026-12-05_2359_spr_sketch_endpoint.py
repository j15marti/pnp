#!/usr/bin/env python3
"""Grok check for SPR-0 (sketch-only endpoint of ABI-M49-SPR-1).
K=GF(2^d), lambda = coefficient of x^0 (nonzero GF(2)-linear functional).
Target f_A(U,V)=lambda(A*U*V).  Sketch S(U,V) with L labels, decoder sees (S,A) only.
Optimal correlation  corr(S) = sum_m E_a | sum_{(u,v):S=m} (-1)^{lambda(auv)} | / D^2.
Claims checked:
 (1) corr(S) <= sqrt(2/D) * sum_m sqrt(P_m) <= 2^{(s+1-d)/2}       [Grok SPR-0, PROVED]
 (2) compare to SPR-1 bound 2^{(1+3s-d)/4}
 (3) random partitions of W=UV nearly attain 2^{(s-d)/2} (tightness, COMPUTATIONAL)
 (4) upper protocol: sketch = s bits of U, Alice sends d-s bits, Bob 1 bit -> exact.
"""
import random, math, itertools
POLY={2:0b111,3:0b1011,4:0b10011,5:0b100101,6:0b1000011,7:0b10000011,8:0b100011011}
def mul(a,b,d):
    p=POLY[d]; r=0
    while b:
        if b&1: r^=a
        b>>=1; a<<=1
        if a>>d &1: a^=p
    return r
def lam(x): return x&1
def table(d):
    D=1<<d
    M=[[mul(a,b,d) for b in range(D)] for a in range(D)]
    return M
def corr_sketch(d,S,L,M):
    D=1<<d; tot=0.0
    # S: dict (u,v)->label ; accumulate per label signed sums for each a
    for a in range(D):
        sums=[0]*L
        Ma=M[a]
        for u in range(D):
            au=Ma[u]; Mu=M[au]
            for v in range(D):
                sums[S[u*D+v]]+= -1 if (Mu[v]&1) else 1
        tot+=sum(abs(x) for x in sums)
    return tot/(D*D*D)
def bound_grok(d,S,L):
    D=1<<d; cnt=[0]*L
    for x in S: cnt[x]+=1
    return math.sqrt(2/D)*sum(math.sqrt(c/(D*D)) for c in cnt)
random.seed(20261206)
fails=0; rows=[]
for d in [2,3,4,5,6]:
    M=table(d); D=1<<d
    # field sanity: multiplication by nonzero a is a permutation
    for a in range(1,D):
        assert sorted(M[a])==list(range(D))
    for s in range(0,d+1):
        L=1<<s
        best=0.0; bestG=0
        trials = 30 if d<=5 else 6
        for t in range(trials):
            kind=t%3
            if kind==0:   # arbitrary random sketch of (u,v)
                S=[random.randrange(L) for _ in range(D*D)]
            elif kind==1: # random partition of W=uv values
                lab=[random.randrange(L) for _ in range(D)]
                S=[lab[mul(u,v,d)] for u in range(D) for v in range(D)]
            else:         # linear sketch: low s bits of W
                S=[mul(u,v,d)&(L-1) for u in range(D) for v in range(D)]
            c=corr_sketch(d,S,L,M); g=bound_grok(d,S,L)
            if c>g+1e-12: fails+=1
            if c>best: best=c
        gb=min(1,2**((s+1-d)/2)); sb=min(1,2**((1+3*s-d)/4))
        if best>gb+1e-12: fails+=1
        rows.append((d,s,best,2**((s-d)/2),gb,sb))
print("d s best_found 2^((s-d)/2) Grok_bound SPR1_bound")
for r in rows: print("%d %d %.4f %.4f %.4f %.4f"%r)
# (4) exact upper protocol s + c = d+1
up=0
for d in [2,3,4]:
    M=table(d); D=1<<d
    for s in range(d+1):
        for a in range(D):
            for u in range(D):
                for v in range(D):
                    sk=u&((1<<s)-1)            # sketch: low s bits of U
                    msg=u>>s                   # Alice sends d-s bits
                    uu=sk|(msg<<s)             # Bob reconstructs U
                    out=lam(mul(mul(a,uu,d),v,d))  # Bob sends 1 bit
                    assert out==lam(mul(mul(a,u,d),v,d)); up+=1
print("upper-protocol checks:",up)
print("bound violations:",fails)
