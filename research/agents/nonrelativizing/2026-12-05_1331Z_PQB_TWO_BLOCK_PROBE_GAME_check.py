#!/usr/bin/env python3
"""Finite controls for PQB-TBG49; not a SAT benchmark."""
from functools import lru_cache
from itertools import combinations
from math import comb, ceil
import random
def parity(x): return x.bit_count() & 1
def closure(s,masks,n):
    if not s:return set()
    proj=[(m,{x&m for x in s}) for m in masks]
    return {x for x in range(1<<n) if all((x&m) in p for m,p in proj)}
closures=0
for n in range(1,6):
    odds=[x for x in range(1<<n) if parity(x)]
    rng=random.Random(49+n)
    flags=range(1<<len(odds)) if n<=4 else [rng.randrange(1<<len(odds)) for _ in range(1200)]
    for flag in flags:
        s={x for i,x in enumerate(odds) if flag>>i&1}
        for q in range(1,n+1):
            masks=[sum(1<<i for i in ix) for ix in combinations(range(n),q)]
            if closure(s,masks,n)==s:assert len(s)**q <= (1<<(n*(q-1)))
            closures+=1
matrices=plays=0
for n in range(1,9):
    for q in range(1,n+1):
        k=ceil(n/q)
        masks=[((1<<min(q,n-i*q))-1)<<(i*q) for i in range(k)]
        for x in range(1<<n):
            real=[parity(x&m) for m in masks]
            yes=False
            for c in range(1<<(k-1)):
                claimed=[(c>>i)&1 for i in range(k-1)]+[1^parity(c)]
                outcomes=[u==v for u,v in zip(real,claimed)]
                plays+=k
                yes|=all(outcomes)
                if parity(x)==0:assert not all(outcomes)
            assert yes==bool(parity(x))
            matrices+=1
locator=0
for k in range(1,5):
    for q in range(1,4):
        n=k*q
        if n>9:continue
        blocks=[((1<<q)-1)<<(i*q) for i in range(k)]
        full=(1<<n)-1
        @lru_cache(None)
        def dp(mask,val):
            if mask==full:
                assert parity(val)
                return 0
            incomplete=[b for b in blocks if mask&b!=b]
            if any(mask&b==b and parity(val&b) for b in blocks):return 0
            if len(incomplete)==1:return 0
            best=n+1
            for i in range(n):
                bit=1<<i
                if mask&bit:continue
                nxt=mask|bit
                vals=[val,val|bit] if nxt!=full else [val if parity(val) else val|bit]
                best=min(best,1+max(dp(nxt,v) for v in vals))
            return best
        assert dp(0,0)==n-q
        locator+=1
cache_checks=0
rng=random.Random(4931)
for n in range(2,9):
    R=1<<n
    for C in (1,2,3):
        for trial in range(3):
            zs=[rng.randrange(C) for _ in range(R)]
            for q in range(min(2,n)+1):
                masks=[sum(1<<i for i in ix) for d in range(q+1) for ix in combinations(range(n),d)]
                cells={}
                for m in masks:
                    for x in range(R):cells.setdefault((m,zs[x],x&m),[]).append(x)
                cover=[set(),set()]
                for xs in cells.values():
                    for a in range(R):
                        b=parity(a&xs[0])
                        if all(parity(a&x)==b for x in xs):cover[b].update((a,x) for x in xs)
                K=sum(comb(n,i)*(1<<i) for i in range(q+1))
                assert len(cover[0])+len(cover[1])<=C*K*R
                cache_checks+=1
print(dict(closure_checks=closures,protocol_instances=matrices,terminal_plays=plays,locator_optima=locator,nonlinear_cache_bounds=cache_checks,discrepancies=0))
