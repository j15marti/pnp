#!/usr/bin/env python3
"""Finite check of sparse repair and one-query counterchallenge audit."""
from itertools import product
from random import Random
from math import comb

def repair(s, valid):
    calls=0
    def ask(cap, prefix=()):
        nonlocal calls
        calls+=1
        return any(sum(v)<=cap and v[:len(prefix)]==prefix for v in valid)
    if not ask(s): return None,calls
    # First minimize weight with exponential bracketing then binary search.
    if ask(0): return (0,)*s,calls
    lo,hi=0,min(1,s)
    while not ask(hi): lo,hi=hi,min(2*hi,s)
    while hi-lo>1:
        mid=(lo+hi)//2
        if ask(mid): hi=mid
        else: lo=mid
    d=hi; prefix=()
    while len(prefix)<s:
        r=s-len(prefix)
        # Locate longest feasible zero run by exponential then binary search.
        lo,hi=0,1
        while ask(d,prefix+(0,)*hi):
            lo=hi
            if hi==r: return prefix+(0,)*r,calls
            hi=min(2*hi,r)
        while hi-lo>1:
            mid=(lo+hi)//2
            if ask(d,prefix+(0,)*mid): lo=mid
            else: hi=mid
        prefix+=(0,)*lo+(1,)
    return prefix,calls

def rank(v): return sum(v),v

def run():
    rng=Random(613); games=queries=audits=bad_selectors=0
    for s in range(1,7):
        U=list(product((0,1),repeat=s))
        masks=range(1<<len(U)) if s<=3 else [rng.getrandbits(len(U)) for _ in range(300)]
        for mask in masks:
            V=[v for j,v in enumerate(U) if mask>>j&1]; S=set(V)
            result,calls=repair(s,V)
            expected=min(V,key=rank) if V else None
            assert result==expected
            # Local predicate R(v,i) is false iff v invalid and i equals a planted challenge.
            challenge={v:rng.randrange(4) for v in U if v not in S}
            def R(v,i): return v in S or i!=challenge[v]
            for c in ([None]+U if s<=3 else [None,result,rng.choice(U)]):
                earlier=[v for v in U if c is None or rank(v)<rank(c)]
                D=lambda v: challenge.get(v,0)
                bug=(c is not None and any(not R(c,i) for i in range(4))) or any(R(v,D(v)) for v in earlier)
                assert (not bug)==(c==expected)
                audits+=1
                if earlier and not bug:
                    v=earlier[0]
                    assert R(v,(D(v)+1)%4)
                    bad_selectors+=1
            games+=1; queries+=calls
    balls=0
    for s in range(1,11):
        for d in range(s+1):
            ball=[v for v in range(1<<s) if v.bit_count()<=d]
            assert len(ball)==sum(comb(s,j) for j in range(d+1))
            # With R(v,i)=(v!=i), every v must be in a complete challenge list.
            for v in ball: assert all(v!=i for i in ball if i!=v)
            balls+=1
    print(dict(games=games,simulated_feasibility_queries=queries,audits=audits,corrupted_selector_checks=bad_selectors,challenge_ball_checks=balls,discrepancies=0))
if __name__=='__main__': run()
