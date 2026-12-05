#!/usr/bin/env python3
"""Finite semantic tests for ASQ-1/2. Oracle is exhaustive enumeration, not SAT benchmark."""
import itertools as it
import random


def dot(a,b):
    return (a & b).bit_count() & 1


def act(v, mat):
    out = 0
    for j,row in enumerate(mat):
        if (v >> j)&1:
            out ^= row
    return out


def reduce_vec(x, piv):
    for j in sorted(piv, reverse=True):
        if (x >> j)&1:
            x ^= piv[j]
    return x


def basis(vs):
    piv={}
    for x in vs:
        y=reduce_vec(x,piv)
        if y:
            piv[y.bit_length()-1]=y
    return piv


def scan(stages, a, b, d, B):
    U=list(basis([a]).values())
    calls=0
    cert=[U]
    for mats in stages:
        piv={}
        successes=0
        stage_calls=0
        blocks=(len(mats)+B-1)//B
        for start in range(0,len(mats),B):
            block=mats[start:start+B]
            # Emulates explicit SAT existence query, then d bit-prefix queries.
            while True:
                candidates=[act(v,M) for v in U for M in block]
                candidates=[y for y in candidates if reduce_vec(y,piv)]
                stage_calls+=1
                if not candidates:
                    break
                prefix=0
                for k in range(d-1,-1,-1):
                    stage_calls+=1
                    if not any((y >> k)==(prefix >> k) for y in candidates):
                        prefix |= 1<<k
                assert prefix in candidates
                y=reduce_vec(prefix,piv)
                assert y
                piv[y.bit_length()-1]=y
                successes+=1
        assert successes<=d
        assert stage_calls<=blocks+d*(d+1)
        calls+=stage_calls
        U=list(piv.values())
        cert.append(U)
    return any(dot(v,b) for v in U), cert, calls


def brute(stages,a,b):
    return any(dot(v,b) for v in reachable(stages,a))


def reachable(stages,a):
    V={a}
    for mats in stages:
        V={act(v,M) for v in V for M in mats}
    return V


def closure_ok(stages,a,b,cert):
    if reduce_vec(a,basis(cert[0])): return False
    for U,W,mats in zip(cert,cert[1:],stages):
        p=basis(W)
        if any(reduce_vec(act(v,M),p) for v in U for M in mats): return False
    return not any(dot(v,b) for v in cert[-1])


def main():
    rng=random.Random(20261204)
    cases=0; checks=0; queries=0; empty=0
    for _ in range(3500):
        d=rng.randrange(1,7); r=rng.randrange(1,6); B=rng.randrange(1,6)
        a=rng.randrange(1<<d); b=rng.randrange(1<<d)
        stages=[[tuple(rng.randrange(1<<d) for _ in range(d)) for _ in range(rng.randrange(0,9))] for _ in range(r)]
        result,cert,q=scan(stages,a,b,d,B)
        assert result==brute(stages,a,b)
        assert closure_ok(stages,a,b,cert)==(not result)
        for i,U in enumerate(cert):
            P=basis(U); V=basis(reachable(stages[:i],a))
            assert len(P)==len(V)
            assert all(not reduce_vec(v,V) for v in P.values())
            checks+=1
        queries+=q; cases+=1; empty+=any(not x for x in stages)
    # rank barrier: support of disjointness, arbitrary nonzero F2 entries (=1).
    ranks=[]
    for m in range(1,8):
        N=1<<m
        disj=[sum((1<<y) for y in range(N) if not (x&y)) for x in range(N)]
        ip=[sum((1<<y) for y in range(N) if dot(x,y)) for x in range(N)]
        assert len(basis(disj))==N
        assert len(basis(ip))==m
        ranks.append((m,len(basis(disj)),len(basis(ip))))
    print(f'{cases=} {checks=} {queries=} {empty=} rank_tests={len(ranks)*2} failures=0')
    print('m, disjointness rank, inner-product rank:',ranks)


if __name__=='__main__': main()
