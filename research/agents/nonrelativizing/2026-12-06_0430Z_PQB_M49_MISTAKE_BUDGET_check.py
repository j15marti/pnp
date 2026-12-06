#!/usr/bin/env python3
"""Finite controls for PQB-MBK49. No asymptotic or physical benchmark claim."""
from itertools import product
from functools import lru_cache
from math import comb, log2
import random

@lru_cache(None)
def M(d,e):
    if e<0: return 0
    if d==0: return 1
    return M(d-1,e)**2+M(d-1,e-1)**2

def capacity(d,e):
    return sum(comb(d,j) for j in range(min(d,e)+1)) if e>=0 else 0

def false_routes(y,c=1):
    assert sum(y)%2 != c
    out=[]
    def rec(y,c,h):
        if len(y)==1: out.append(h); return
        half=len(y)//2; v=sum(y[:half])%2
        for b in range(2):
            p=v^(1-b)
            nc=p if b==0 else p^c
            rec(y[b*half:(b+1)*half],nc,h+(p,b))
    rec(y,c,()); return tuple(out)

def errors(route,P):
    return sum(route[j+1]!=P(route[:j],route[j]) for j in range(0,len(route),2))

def exact_count(d,e,P,c=1):
    @lru_cache(None)
    def cnt(h,r,budget,claim):
        if budget<0: return 0
        if not r: return 1
        val=0
        for v in range(2):
            q=1
            for b in range(2):
                p=v^(1-b); nc=p if b==0 else p^claim
                q*=cnt(h+(p,b),r-1,budget-int(b!=P(h,p)),nc)
            val+=q
        return val
    def unrank(h,r,budget,claim,index):
        assert 0<=index<cnt(h,r,budget,claim)
        if not r: return (1^claim,)
        for v in range(2):
            args=[]; sizes=[]
            for b in range(2):
                p=v^(1-b); nc=p if b==0 else p^claim
                ar=(h+(p,b),r-1,budget-int(b!=P(h,p)),nc)
                args.append(ar); sizes.append(cnt(*ar))
            block=sizes[0]*sizes[1]
            if index>=block: index-=block; continue
            i,j=divmod(index,sizes[1])
            return unrank(*args[0],i)+unrank(*args[1],j)
        raise AssertionError('unreachable')
    return cnt((),d,e,c), lambda i:unrank((),d,e,c,i)

def graphcap(D):
    if not D: return 0
    if not len(next(iter(D))): return 1
    return max(sum(graphcap({r[2:] for r in D if r[:2]==(p,b)}) for b in range(2)) for p in range(2))

def sparse_source(route,c=1):
    # Canonical complementary predictor assumes left parity zero. Fill each sibling
    # with its prescribed parity at the rightmost leaf; last path leaf gets its parity.
    d=len(route)//2; y=[0]*(1<<d); lo=0; size=1<<d
    for j in range(0,len(route),2):
        p,b=route[j:j+2]; half=size//2
        left=p^(1-b); right=left^c^1
        if b==0:
            y[lo+size-1]=right; c=p
        else:
            y[lo+half-1]=left; lo+=half; c=p^c
        size=half
    y[lo]=1^c; return tuple(y)

rng=random.Random(49); policy_tests=0; rank_tests=0; demand_tests=0
for d in (1,2,3):
    Y=[y for y in product(range(2),repeat=1<<d) if sum(y)%2==0]
    routes={y:false_routes(y) for y in Y}
    keys=[(h,p) for j in range(d) for h in product(range(2),repeat=2*j) for p in range(2)]
    policies=product(range(2),repeat=len(keys)) if d<=2 else (tuple(rng.randrange(2) for _ in keys) for _ in range(250))
    maxima=[0]*(d+1)
    for bits in policies:
        table=dict(zip(keys,bits)); P=lambda h,p:table[h,p]
        for e in range(d+1):
            compatible={y for y in Y if max(errors(r,P) for r in routes[y])<=e}
            count,decode=exact_count(d,e,P)
            assert count==len(compatible)<=M(d,e)
            assert {decode(i) for i in range(count)}==compatible
            maxima[e]=max(maxima[e],count); policy_tests+=1; rank_tests+=count
    if d<=2: assert maxima==[M(d,e) for e in range(d+1)]
    P=lambda h,p: p # predicted left parity 0: p=1 means left is false, branch 0; actually choose 1-p
    P=lambda h,p:1-p
    for e in range(d+1):
        count,decode=exact_count(d,e,P)
        assert count==M(d,e)
        D={r for y in Y if max(errors(r,P) for r in routes[y])<=e for r in routes[y]}
        assert graphcap(D)==capacity(d,e)
for d in range(1,7):
    P=lambda h,p:1-p
    allroutes=product(range(2),repeat=2*d)
    buckets=[set() for _ in range(d+1)]
    for r in allroutes:
        e=errors(r,P); y=sparse_source(r)
        routes=false_routes(y)
        assert r in routes and max(errors(t,P) for t in routes)<=e
        assert sum(y)<=d+1
        buckets[e].add(r); demand_tests+=1
    D=set()
    for e,B in enumerate(buckets):
        D|=B; assert graphcap(D)==capacity(d,e)
print(f'policy-budget cases={policy_tests}, decoded source cases={rank_tests}, sparse-route controls={demand_tests}, failures=0')
for d in range(1,7):
    print(d, [M(d,e) if d<5 else round(log2(M(d,e))/(1<<d),6) for e in range(min(d,3)+1)])
