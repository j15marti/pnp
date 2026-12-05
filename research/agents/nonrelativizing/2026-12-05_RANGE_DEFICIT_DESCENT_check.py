#!/usr/bin/env python3
"""Finite exact controls for range-deficit descent; no SAT benchmark."""
from fractions import Fraction as F
from itertools import product
import random

def count_hash_hit(S, s, t):
    # All affine hashes, represented by row masks and RHS bits.
    hits = 0
    for rows in product(range(1 << s), repeat=t):
        synd = {sum(((r & x).bit_count() & 1) << i for i,r in enumerate(rows)) for x in S}
        hits += len(synd)
    return F(hits, 1 << ((s+1)*t))

def main():
    checks = 0
    for s in range(1,4):
        for mask in range(1 << (1 << s)):
            S = [i for i in range(1 << s) if mask >> i & 1]
            for t in range(1,4):
                p = count_hash_hit(S,s,t)
                lam = F(len(S),1<<t)
                assert max(F(0),lam-lam*lam/2,lam/(1+lam)) <= p <= min(1,lam)
                checks+=1
    # Exact pairwise independence of random affine Toeplitz maps.
    toeplitz=0
    for s in range(1,5):
        for t in range(1,5):
            for d in range(1,1<<s):
                tally=[0]*(1<<t)
                for key in range(1<<(s+t-1)):
                    out=sum((sum(((key>>(i-j+s-1))&1)*((d>>j)&1) for j in range(s))%2)<<i for i in range(t))
                    tally[out]+=1
                assert len(set(tally))==1
                toeplitz+=1
    # Exact counts for the PP graph gadget; all possible majority counts.
    pp=0
    for m in range(1,13):
        for a in range((1<<m)+1):
            A=2*a+(1<<m)-1
            half=1<<(m+1)
            assert A!=half
            assert (A>half)==(2*a>(1<<m))
            pp+=1
    # Worst permissible child count, allowing arbitrary finite generator fibers.
    descent=0
    for M in range(1,2049):
        a=1<<(M-1)
        for _ in range(M):
            a=min(a, a*(2*M+1)//(4*M))
        assert a==0
        descent+=1
    # Check adversarial estimate errors at both endpoints under the selection rule.
    rng=random.Random(20261205)
    comparisons=0
    for _ in range(25000):
        M=rng.randint(1,1024); eta=F(1,128*M); e=eta*eta/16
        a,b=rng.randrange(1,1<<30),rng.randrange(1<<30)
        if rng.randrange(2): a,b=b,a
        c=max(a,b)
        t=0
        while F(c,1<<t)>2*eta: t+=1
        la,lb=F(a,1<<t),F(b,1<<t)
        for pa,pb in product([la-la*la/2,la],[lb-lb*lb/2,lb]):
            for ea,eb in product([-e,e],repeat=2):
                A,B=pa+ea,pb+eb
                if eta/2<=max(A,B)<=3*eta:
                    chosen=a if A<=B else b
                    assert 2*chosen <= (1+F(1,2*M))*(a+b)
                    comparisons+=1
    # Explicit excessive-slack counterexample: M=3, seeds=4, chosen path 4->3->2->1.
    a=4
    for v in (3,2,1):
        assert 2*v<=F(3,2)*a
        a=v
    assert a==1
    print(dict(hash_bounds=checks,toeplitz_differences=toeplitz,majority_counts=pp,worst_case_descents=descent,adversarial_estimates=comparisons,excessive_slack_counterexamples=1,failures=0))
if __name__=='__main__': main()
