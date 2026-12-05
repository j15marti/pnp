from functools import lru_cache
from math import comb, sqrt

@lru_cache(None)
def best(A,u,q,n):
    if not A:return 0
    plus=sum((x&u).bit_count()%2==0 for x in A)
    v=max(plus,len(A)-plus)
    if q:
        for j in range(n):
            a=tuple(x for x in A if not (x>>j&1))
            b=tuple(x for x in A if (x>>j&1))
            if a and b:v=max(v,best(a,u,q-1,n)+best(b,u,q-1,n))
    return v

buckets=tests=exact=0
for n in range(1,4):
    N=1<<n
    for mask in range(1,1<<N):
        A=tuple(x for x in range(N) if mask>>x&1); buckets+=1
        for q in range(n+1):
            D=sum(comb(n,j) for j in range(q+1))
            corr=2*sum(best(A,u,q,n) for u in range(N))/(N*len(A))-1
            assert corr<=sqrt(min(D/len(A),1))+1e-12
            if abs(corr-1)<1e-12:
                assert len(A)<=D; exact+=1
            tests+=1

pins=prefixes=0
for mask in range(256):
    R=lambda a,b: bool(mask>>(4*a+b)&1)
    for u in range(2):
        for j in range(2):
            for d in range(2):
                root=any(all(a==u and (R(a,b) or (b>>j&1)!=d) for b in range(4)) for a in range(2))
                assert root==(not any(not R(u,b) and (b>>j&1)==d for b in range(4)))
                pins+=1
        for k in range(3):
            for p in range(1<<k):
                root=any(all(a==u and (R(a,b) or b>>(2-k)!=p) for b in range(4)) for a in range(2))
                assert root==(not any(not R(u,b) and b>>(2-k)==p for b in range(4)))
                prefixes+=1
parities=0
for n in range(1,7):
    for x in range(1<<n):
        for u in range(1<<n):
            y=(x&u).bit_count()%2
            root=all((b!=y) or b!=0 for b in range(2))
            assert root==bool(y); parities+=1
print(dict(buckets=buckets,degree_correlation_tests=tests,exact_buckets_and_q=exact,pin_controls=pins,prefix_controls=prefixes,parity_controls=parities))
