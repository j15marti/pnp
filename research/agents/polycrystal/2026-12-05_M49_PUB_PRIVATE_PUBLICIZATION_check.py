#!/usr/bin/env python3
"""M49-PUB: exact finite controls; Python 3 standard library only."""
import itertools as it
from fractions import Fraction as F
from functools import lru_cache
from math import comb
import random, json, time


def simultaneous_value(a):
    # Maximise min of the two affine column payoffs over row-0 weight p.
    d0,d1=a[0]-a[2],a[1]-a[3]
    ps=[F(0),F(1)]
    if d0!=d1:
        p=(a[3]-a[2])/(d0-d1)
        if 0<=p<=1: ps.append(p)
    return max(min(a[2]+p*d0,a[3]+p*d1) for p in ps)


def public(a,order):
    if order==0: return max(min(a[:2]),min(a[2:]))
    return min(max(a[0],a[2]),max(a[1],a[3]))


def simultaneous():
    mats=list(it.product(range(2),repeat=4)); count=checks=perfect=0
    for tapes in (2,3):
        for seq in it.product(mats,repeat=tapes):
            a=[F(sum(m[i] for m in seq),tapes) for i in range(4)]
            v=simultaneous_value(a); count+=1
            for order in (0,1):
                p=F(sum(public(m,order) for m in seq),tapes)
                assert 1-p<=2*(1-v) and p<=2*v
                checks+=2
                if v in (0,1):
                    assert p==v; perfect+=1
    return dict(games=count,inequalities=checks,perfect_publicizations=perfect)


def multiround():
    rng=random.Random(490211); Y=list(it.product(range(2),repeat=3)); N=list(it.product(range(2),repeat=2))
    # Y sends first bit; N sees a private bit; Y sees a private bit and sends again.
    # Each tape contains two signal maps and an arbitrary payoff table.
    trials=1600; inequalities=0; perfect=0; strict=0
    for _ in range(trials):
        tapes=[([rng.randrange(2) for _ in range(2)], [rng.randrange(2) for _ in range(4)], [rng.randrange(2) for _ in range(8)]) for __ in range(4)]
        def play(y,n,t):
            sN,sY,out=t; a=y[0]; b=n[sN[a]]; c=y[1+sY[2*a+b]]
            return out[4*a+2*b+c]
        a=[[F(sum(play(y,n,t) for t in tapes),len(tapes)) for n in N] for y in Y]
        pv=F(sum(max(min(max(t[2][4*i+2*j:4*i+2*j+2]) for j in range(2)) for i in range(2)) for t in tapes),len(tapes))
        # Each sampled honest mixture must obey the bound against every opponent.
        for __ in range(12):
            ys=[rng.randrange(len(Y)) for _ in range(rng.randrange(1,9))]
            ns=[rng.randrange(len(N)) for _ in range(rng.randrange(1,5))]
            low=min(sum(a[i][j] for i in ys)/len(ys) for j in range(len(N)))
            high=max(sum(a[i][j] for j in ns)/len(ns) for i in range(len(Y)))
            assert 1-pv<=2*(1-low) and pv<=4*high
            inequalities+=2
            if low==1 or high==0:
                assert pv==low if low==1 else pv==0
                perfect+=1
            if 1-pv<2*(1-low) or pv<4*high: strict+=1
    return dict(games=trials,inequalities=inequalities,perfect_mixtures=perfect,strict_mixture_controls=strict)


def formula_checks():
    rng=random.Random(490212); tests=0; max_nodes=0
    def tree(n,d):
        if d==0 or rng.random()<.12: return ('c',rng.randrange(2))
        op=rng.choice('YNQ'); a=tree(n,d-1); b=tree(n,d-1)
        return (op,a,b) if op!='Q' else (op,rng.randrange(n),a,b)
    def compile(t):
        if t[0]=='c': return t
        if t[0] in 'YN': return ('or' if t[0]=='Y' else 'and',compile(t[1]),compile(t[2]))
        _,i,a,b=t
        return ('or',('and',('lit',i,0),compile(a)),('and',('lit',i,1),compile(b)))
    def back(t,x):
        if t[0]=='c':return t[1]
        if t[0]=='Q':return back(t[2+((x>>t[1])&1)],x)
        a,b=back(t[1],x),back(t[2],x)
        return max(a,b) if t[0]=='Y' else min(a,b)
    def ev(t,x):
        if t[0]=='c':return t[1]
        if t[0]=='lit':return int((x>>t[1])&1==t[2])
        a,b=ev(t[1],x),ev(t[2],x)
        return (a|b) if t[0]=='or' else (a&b)
    def size(t):return 1 if t[0] in ('c','lit') else 1+size(t[1])+size(t[2])
    for i in range(400):
        n=2+i%6; d=1+i%8; t=tree(n,d); c=compile(t); s=size(c)
        assert s<=6*(2**d)-5
        max_nodes=max(s,max_nodes)
        for x in range(2**n):
            assert back(t,x)==ev(c,x); tests+=1
    return dict(trees=400,formula_evaluations=tests,max_formula_nodes=max_nodes)


def spectral():
    # Check exact rank-tail and bounded-error correlation on every fiber n<=3.
    # Values are integer success counts; no floating-point rank tests.
    fibers=checks=part_checks=0
    for n in range(1,4):
        M=1<<n; D=[sum(comb(n,i) for i in range(q+1)) for q in range(n+1)]
        coords=[sum(1<<x for x in range(M) if x>>i&1) for i in range(n)]
        signs=[sum(1<<x for x in range(M) if (x&z).bit_count()%2) for z in range(M)]
        @lru_cache(None)
        def opt(A,z,q,exact):
            if A==0:return 0
            p=(A&signs[z]).bit_count(); t=A.bit_count()
            if p in (0,t):return t
            best=0 if exact else max(p,t-p)
            if q:
                for c in coords:
                    a=A&c; b=A^a
                    if a and b:best=max(best,opt(a,z,q-1,exact)+opt(b,z,q-1,exact))
            return best
        corr={}
        for A in range(1,1<<M):
            fibers+=1; t=A.bit_count()
            for q in range(n+1):
                E=sum(opt(A,z,q,True) for z in range(M))
                C=sum(2*opt(A,z,q,False)-t for z in range(M))
                assert E<=M*D[q]
                assert C*C<=M*M*D[q]*t
                corr[A,q]=C; checks+=2
        def partitions(i,parts):
            if i==M:yield parts;return
            for j in range(len(parts)):
                yield from partitions(i+1,parts[:j]+[parts[j]|(1<<i)]+parts[j+1:])
            yield from partitions(i+1,parts+[1<<i])
        for part in partitions(0,[]):
            for q in range(n+1):
                C=sum(corr[A,q] for A in part)
                assert C*C<=len(part)*D[q]*M**3
                part_checks+=1
    return dict(fibers=fibers,fiber_inequalities=checks,partition_inequalities=part_checks)


def guess():
    # An honest uniform secret has error 2^-r; publicizing it makes error 1.
    counts=0
    for r in range(1,9):
        m=1<<r
        for guess in range(m):
            assert sum(secret==guess for secret in range(m))==1; counts+=1
    return dict(guess_columns=counts,widths=8)

if __name__=='__main__':
    t=time.perf_counter()
    result={"simultaneous":simultaneous(),"multiround":multiround(),"formula":formula_checks(),"spectral":spectral(),"guessing":guess()}
    result['elapsed_seconds']=time.perf_counter()-t
    print(json.dumps(result,indent=2))
