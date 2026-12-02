#!/usr/bin/env python3
"""Finite checks for LPC-1; no asymptotic claims inferred from tests."""
from itertools import product
from random import Random

UNKNOWN = -1

def truth(q, leaves):
    n=len(q); m=1<<n
    v=[None]*(2*m); v[m:]=leaves
    for i in range(m-1,0,-1):
        v[i]=(max if q[i.bit_length()-1]=='E' else min)(v[2*i],v[2*i+1])
    return v

def valid(q, leaves, c):
    m=1<<len(q)
    for i in range(1,2*m):
        b=c[i]
        if b==UNKNOWN: continue
        if i>=m:
            if b!=leaves[i-m]: return False
        else:
            owner=int(q[i.bit_length()-1]=='E')
            children=(c[2*i],c[2*i+1])
            if b==owner:
                if b not in children: return False
            elif children!=(b,b): return False
    return True

def union(a,b):
    out=[None]
    for x,y in zip(a[1:],b[1:]):
        assert x==UNKNOWN or y==UNKNOWN or x==y
        out.append(y if x==UNKNOWN else x)
    return out

def certificate(q,v,root=1,prefer=0):
    m=1<<len(q); c=[None]+[UNKNOWN]*(2*m-1); b=v[root]
    stack=[root]
    while stack:
        i=stack.pop(); c[i]=b
        if i>=m: continue
        owner=int(q[i.bit_length()-1]=='E')
        if owner==b:
            children=[2*i+z for z in (prefer,1-prefer) if v[2*i+z]==b]
            assert children; stack.append(children[0])
        else: stack.extend([2*i,2*i+1])
    return c

def check_strategy(q,leaves,c,root=1):
    m=1<<len(q); b=c[root]; assert b in (0,1)
    stack=[root]
    while stack:
        i=stack.pop(); assert c[i]==b
        if i>=m: assert leaves[i-m]==b; continue
        owner=int(q[i.bit_length()-1]=='E')
        if owner==b:
            child=2*i if c[2*i]==b else 2*i+1
            assert c[child]==b; stack.append(child)
        else: stack.extend([2*i,2*i+1])

cases=accepted=unions=strategies=0
for n in range(3):
    m=1<<n
    for q in product('EA',repeat=n):
        for leaves in product((0,1),repeat=m):
            v=truth(q,list(leaves)); good=[]
            for labels in product((UNKNOWN,0,1),repeat=2*m-1):
                c=[None]+list(labels); cases+=1
                if valid(q,leaves,c):
                    accepted+=1; good.append(c)
                    assert all(c[i]==UNKNOWN or c[i]==v[i] for i in range(1,2*m))
                    if c[1]!=UNKNOWN:
                        check_strategy(q,leaves,c); strategies+=1
            for a in good:
                for b in good:
                    assert valid(q,leaves,union(a,b)); unions+=1
rng=Random(20261202)
for _ in range(1000):
    n=rng.randint(3,8); m=1<<n
    q=[rng.choice('EA') for _ in range(n)]
    leaves=[rng.randrange(2) for _ in range(m)]; v=truth(q,leaves)
    a=certificate(q,v,1,rng.randrange(2)); b=certificate(q,v,rng.randrange(1,2*m),rng.randrange(2))
    assert valid(q,leaves,a) and valid(q,leaves,b)
    assert valid(q,leaves,union(a,b)); unions+=1
    check_strategy(q,leaves,a); strategies+=1
# All-zero candidate has no internal defects; leaf defects exactly 2^u.
defects=0
for n in range(1,15):
    m=1<<n
    for q in [list('E'*n),list(('EA'*n)[:n]),list(('AE'*n)[:n])]:
        emask=sum(1<<(n-1-i) for i,x in enumerate(q) if x=='E')
        leaves=[int((i&emask)==emask) for i in range(m)]
        v=truth(q,leaves); assert v[1]==1
        assert sum(leaves)==1<<(n-q.count('E'))
        # All-zero candidate satisfies every local rule except true leaves.
        assert not valid(q,leaves,[None]+[0]*(2*m-1))
        defects+=1
print(dict(exhaustive_partial_maps=cases,valid_maps=accepted,union_checks=unions,strategy_checks=strategies,defect_families=defects,discrepancies=0))
