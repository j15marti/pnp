"""Finite checks of M49-JPR: nonlinear dictionaries, adaptive optimum, joint success.
Exhaustive optimum for each random challenge bank, not a runtime benchmark.
"""
from functools import lru_cache
from itertools import product, combinations
from collections import Counter
from random import Random
import math

rng=Random(491206)

def rank(rows):
    basis={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j in basis: x ^= basis[j]
            else: basis[j]=x; break
    return len(basis)

def sign_product_rank(tables, q, L):
    # Spans over Q of products of +/-1 probes, equivalent to products of 0/1 probes.
    from fractions import Fraction
    piv={}
    for k in range(min(q,len(tables))+1):
        for ids in combinations(range(len(tables)),k):
            t=0
            for j in ids: t ^= tables[j]
            v=[Fraction(1-2*((t>>x)&1)) for x in range(L)]
            for j in sorted(piv):
                if v[j]:
                    f=v[j]; v=[a-f*b for a,b in zip(v,piv[j])]
            if any(v):
                j=next(i for i,a in enumerate(v) if a); f=v[j]
                piv[j]=[a/f for a in v]
    return len(piv)

def best(fiber, tables, outputs, q):
    @lru_cache(None)
    def go(F,depth):
        if not F:return 0
        vals=[outputs[x] for x in range(len(outputs)) if F>>x&1]
        ans=max(Counter(vals).values())
        if depth:
            for t in tables:
                a=F&t;b=F^a
                if a and b: ans=max(ans,go(a,depth-1)+go(b,depth-1))
        return ans
    return go(fiber,q)

def run():
    fixtures=banks=rank_banks=approx=0
    max_ratio=0
    for d in (2,3,4):
        L=1<<d
        for trial in range(15):
            K=rng.randint(1,5);q=rng.randint(0,min(K,2));s=rng.randrange(0,2)
            if trial%3==0: # standard coordinate probes
                tables=[sum(((x>>j)&1)<<x for x in range(L)) for j in range(d)]
            elif trial%3==1: # arbitrary nonlinear dictionary
                tables=[rng.randrange(1<<L) for _ in range(K)]
            else: # random linear probes
                masks=[rng.randrange(L) for _ in range(K)]
                tables=[sum(((x&a).bit_count()%2)<<x for x in range(L)) for a in masks]
            cache=[rng.randrange(1<<s) for _ in range(L)]
            fibers=[sum((cache[x]==c)<<x for x in range(L)) for c in range(1<<s)]
            D=sign_product_rank(tables,q,L)
            assert D<=sum(math.comb(len(tables),j) for j in range(min(q,len(tables))+1))
            for r in (1,2):
                total=full=cnt=cntf=0
                for A in product(range(L),repeat=r):
                    Y=[sum(((a&x).bit_count()%2)<<i for i,a in enumerate(A)) for x in range(L)]
                    got=sum(best(F,tables,Y,q) for F in fibers)
                    total+=got;cnt+=1;banks+=1
                    if rank(A)==r:
                        full+=got;cntf+=1;rank_banks+=1
                bound=2**(-r)+(1-2**(-r))*math.sqrt((1<<s)*D/L)
                got=total/(L*cnt)
                assert got<=min(1,bound)+1e-12,(d,s,q,D,got,bound)
                max_ratio=max(max_ratio,got/min(1,bound))
                if cntf:
                    boundf=2**(-r)+(1-2**(-r))*math.sqrt((1<<s)*D/(L-1))
                    assert full/(L*cntf)<=min(1,boundf)+1e-12
                fixtures+=1
    # Hamming approximate-to-exact sampling inequality, exhaustive error counts.
    for r in range(1,33):
        for h in range(r+1):
            for k in range(r+1):
                for a in range(h,r+1):
                    prob=(math.comb(a,k)/math.comb(r,k)) if a>=k else 0
                    floor=(math.comb(h,k)/math.comb(r,k)) if h>=k else 0
                    assert prob+1e-15>=floor
                    approx+=1
    print(dict(fixtures=fixtures,challenge_banks=banks,full_rank_banks=rank_banks,subset_sampling_checks=approx,max_ratio=max_ratio,failures=0))

if __name__=='__main__':run()
