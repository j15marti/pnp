#!/usr/bin/env python3
"""Finite exact checks for ASC-M49-AEP (affine expected-query frontiers).
Enumerate actual affine decision tree partitions, not rank recurrences.
All objectives use exact integer arithmetic. n <= 6.
"""
from fractions import Fraction as F
from functools import lru_cache
from itertools import product


def run(m, radical=0, active=False):
    n=2*m+radical
    N=1<<n
    full=(1<<N)-1
    truth=[(((x&((1<<m)-1))&((x>>m)&((1<<m)-1))).bit_count()&1)^((x>>(2*m))&1 if active else 0) for x in range(N)]
    ones=sum(1<<x for x in range(N) if truth[x])
    queries=[sum(1<<x for x in range(N) if (x&a).bit_count()&1) for a in range(1,N)]
    @lru_cache(None)
    def splits(S):
        # Dedupe equivalent partitions (affine translations / redundant normals).
        out=set()
        for b in queries:
            a=S&b; c=S^a
            if a and c: out.add((min(a,c),max(a,c)))
        return tuple(out)
    beta=F(1,1<<m)
    if active:
        c_exact=F(m+1); base=F(0)
    else:
        c_exact=m+1-beta; base=beta
    slope=(1-base)/c_exact if c_exact else F(0)
    slopes=sorted({F(0),F(1,8),F(1,4),F(1,3),F(1,2),F(1),slope,max(F(0),slope-F(1,100)),slope+F(1,100)})
    states=0; checks=0
    for lam in slopes:
        a,b=lam.numerator,lam.denominator
        @lru_cache(None)
        def opt(S):
            size=S.bit_count()
            bias=abs(size-2*(S&ones).bit_count())
            # N times objective multiplied by b = weighted advantage minus a*query count.
            return max([b*bias]+[opt(A)+opt(B)-a*size for A,B in splits(S)])
        v=F(opt(full),b*N)
        expected=max(base,1-lam*c_exact)
        assert v==expected,(m,radical,active,lam,v,expected)
        checks+=1; states+=opt.cache_info().currsize
    # Exact mixed task: output the entire input on reveal polarity, else one sentinel.
    for reveal in (0,1):
        mask=ones if reveal else full^ones
        @lru_cache(None)
        def optcost(S):
            if S&mask==0 or S.bit_count()==1: return 0
            return S.bit_count()+min(optcost(A)+optcost(B) for A,B in splits(S))
        v=F(optcost(full),N)
        if active:
            expected=F(n+m+1,2)
        else:
            pr=(1+beta)/2 if reveal==0 else (1-beta)/2
            expected=n*pr+(m+1)*(1-pr)-(beta if reveal==1 else 0)
        assert v==expected,(m,radical,active,reveal,v,expected)
        checks+=1; states+=optcost.cache_info().currsize
        # Full bounded-error mixed-output chord certificate at its critical slope.
        # Predict one source on a reveal leaf, or the sentinel on any leaf.
        base_mixed=F(max((full^mask).bit_count(),int(bool(mask))),N)
        if expected:
            lam=(1-base_mixed)/expected
            a,b=lam.numerator,lam.denominator
            @lru_cache(None)
            def mixed_opt(S):
                size=S.bit_count()
                terminal=max((S&~mask).bit_count(),int(bool(S&mask)))
                return max([b*terminal]+[mixed_opt(A)+mixed_opt(B)-a*size for A,B in splits(S)])
            v=F(mixed_opt(full),b*N)
            assert v==base_mixed,(m,radical,active,reveal,v,base_mixed)
            checks+=1; states+=mixed_opt.cache_info().currsize
    return checks,states,len(splits.cache_info().__str__()) # third value unused


def main():
    total=states=0
    cases=[(m,r,a) for m in range(4) for r in range(3) for a in (False,True) if 0<2*m+r<=6 and (not a or r>0)]
    for m,r,a in cases:
        c,s,_=run(m,r,a);total+=c;states+=s
        print(f'm={m}, radical={r}, active={a}: {c} exact objective comparisons; {s} DP states',flush=True)
    print(f'TOTAL: {len(cases)} cases, {total} exact comparisons, {states} DP states; 0 failures')

if __name__=='__main__':main()
