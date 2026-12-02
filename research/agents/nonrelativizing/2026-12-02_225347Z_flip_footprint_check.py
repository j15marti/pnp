#!/usr/bin/env python3
"""Finite checks for the flip-footprint inequality; standard library only."""
from itertools import product
from fractions import Fraction
from random import Random

rng = Random(20261202)

def weights(z, m, q):
    return [prodmod((z[j] if (i >> j) & 1 else 1-z[j] for j in range(m)),q) for i in range(1<<m)]

def prodmod(vals,q):
    r=1
    for x in vals:r=r*x%q
    return r

def verify(m,q,seeds):
    M=1<<m; F=1<<M
    zs=list(product(range(q),repeat=m))
    ws={z:weights(z,m,q) for z in zs}
    supp={z:{i for i,w in enumerate(ws[z]) if w} for z in zs}
    outputs={}
    for f in range(F):
        for seed in seeds:
            out=seed(f)
            if out is not None:
                z,y,reads=out
                outputs.setdefault((f,z),[]).append((y,reads))
    good={}; bad=set()
    for (f,z),outs in outputs.items():
        true=sum(w*((f>>i)&1) for i,w in enumerate(ws[z]))%q
        if any(y!=true for y,_ in outs):bad.add((f,z))
        else:good[f,z]=min((reads & supp[z] for _,reads in outs),key=len)
    lhs=Fraction(0); dense_lhs=0; dense_bad=0; dense_good=0; flips=0
    for (f,z),reads in good.items():
        S=supp[z]; lhs+=Fraction(len(S)-len(reads),len(S))
        if len(S)==M:dense_good+=1;dense_lhs+=M-len(reads)
        for i in S-reads:
            assert (f^(1<<i),z) in bad
            flips+=1
    dense_bad=sum(len(supp[z])==M for _,z in bad)
    assert lhs<=len(bad)
    assert dense_lhs<=M*dense_bad
    return len(outputs),flips,len(good),len(bad),lhs

def random_seed(M,zs,q,depth):
    def tree(left):
        if left==0 or rng.random()<.15:
            if rng.random()<.15:return None
            return ('leaf',rng.choice(zs),rng.randrange(q))
        return ('node',rng.randrange(M),tree(left-1),tree(left-1))
    root=tree(depth)
    def run(f):
        node=root; reads=set()
        while node is not None and node[0]=='node':
            i=node[1]; reads.add(i);node=node[2+((f>>i)&1)]
        return None if node is None else (node[1],node[2],reads)
    return run

if __name__=='__main__':
    instances=pairs=flips=0
    for m,q in [(1,3),(2,3),(2,5),(3,3),(3,5)]:
        M=1<<m;zs=list(product(range(q),repeat=m))
        for _ in range(50):
            seeds=[random_seed(M,zs,q,rng.randrange(M+1)) for _ in range(1+rng.randrange(8))]
            a,b,*_=verify(m,q,seeds);instances+=1;pairs+=a;flips+=b
    stars=0
    for m in (1,2,3):
        M=1<<m;q=5;z=(2,)*m;w=weights(z,m,q)
        for center in range(1<<M):
            def mk(i):
                reads=set(range(M))-{i};mask=((1<<M)-1)^(1<<i)
                label=sum(w[j]*(((center^(1<<i))>>j)&1) for j in range(M))%q
                def run(f):return (z,label,reads) if f&mask==center&mask else None
                return run
            _,_,g,b,lhs=verify(m,q,[mk(i) for i in range(M)])
            assert (g,b,lhs)==(M,1,Fraction(1));stars+=1
    print(f'Random adaptive route families: {instances}; accepted table-address pairs: {pairs}; checked flip edges: {flips}; exact sharpness stars: {stars}; failures: 0')
