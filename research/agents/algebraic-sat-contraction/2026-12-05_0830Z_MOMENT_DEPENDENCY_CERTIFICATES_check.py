"""MDC finite checks, Python 3 standard library only."""
from itertools import combinations
from math import comb
from random import Random
from collections import Counter


def histogram(rows, rhs, d):
    return Counter(sum(((a & x).bit_count() & 1) == t for a,t in zip(rows,rhs))
                   for x in range(1 << d))


def moments(hist, m):
    return [sum(c*comb(w,j) for w,c in hist.items() if w>=j) for j in range(m+1)]


def min_dependency(rows, rhs):
    # Independent brute force, enumerate supports in increasing cardinality.
    for j in range(1,len(rows)+1):
        n=0
        for inds in combinations(range(len(rows)),j):
            a=t=0
            for i in inds:
                a ^= rows[i]; t ^= rhs[i]
            n += (a==0 and t==1)
        if n: return j,n
    return None,0


def min_xor_dp(rows, target):
    dist={0:0}
    for row in rows:
        nxt=dist.copy()
        for a,k in dist.items():
            b=a^row
            nxt[b]=min(nxt.get(b,len(rows)+1),k+1)
        dist=nxt
    return dist.get(target)


def test():
    rng=Random(20261205)
    random_checks=0; separator_checks=0
    for _ in range(600):
        d=rng.randrange(1,7); m=rng.randrange(1,10)
        rows=[rng.randrange(1,1<<d) for _ in range(m)]
        rhs=[rng.randrange(2) for _ in rows]
        h0=histogram(rows,[0]*m,d); h1=histogram(rows,rhs,d)
        M0=moments(h0,m); M1=moments(h1,m)
        dif=[a-b for a,b in zip(M0,M1)]
        assert min(dif)>=0
        k,n=min_dependency(rows,rhs)
        assert next((j for j,x in enumerate(dif) if x),None)==k
        if k is not None:
            assert k-1<=d and dif[k]==n*(1<<(d-k+1))
            S=next(inds for inds in combinations(range(m),k)
                   if __import__('functools').reduce(int.__xor__,(rows[i] for i in inds),0)==0
                   and sum(rhs[i] for i in inds)%2)
            left,right=S[:k//2],S[k//2:]
            for x in range(1<<d):
                v=[((a&x).bit_count()&1)^t for a,t in zip(rows,rhs)]
                assert (-1)**sum(v[i] for i in left)+(-1)**sum(v[i] for i in right)==0
                separator_checks+=1
        random_checks+=1
    cycle_checks=0
    for m in range(4,17,2):
        rows=[(1<<i)|(1<<((i+1)%m)) for i in range(m)]
        h0=histogram(rows,[0]*m,m); h1=histogram(rows,[1]+[0]*(m-1),m)
        assert h0[0]==2 and h1[0]==0
        assert all(h0[j]==(2*comb(m,j) if j%2==0 else 0) for j in range(m+1))
        assert all(h1[j]==(2*comb(m,j) if j%2 else 0) for j in range(m+1))
        M0=moments(h0,m); M1=moments(h1,m)
        assert M0[:-1]==M1[:-1] and M0[-1]-M1[-1]==2
        cycle_checks+=1
    reduction_checks=0; yes=0
    for q in (1,2,3):
        L=3*q; b=(1<<L)-1
        triples=[sum(1<<i for i in t) for t in combinations(range(L),3)]
        for _ in range(30 if q<3 else 5):
            picked=rng.sample(triples,rng.randrange(min(12,len(triples))+1))
            exact=any(sum(t.bit_count() for t in xs)==L and
                      __import__('functools').reduce(int.__or__,xs,0)==b
                      for xs in combinations(picked,q))
            columns=picked+[1<<i for i in range(L)]
            chain=[(1<<i)|(1<<(L+i))|(1<<(L+(i+1)%L)) for i in range(L)]
            rows=columns+chain; rhs=[0]*len(columns)+[1]+[0]*(L-1)
            assert len(set(rows))==len(rows) and all(a.bit_count() in (1,3) for a in rows)
            k=min_xor_dp([a|(t<<(2*L)) for a,t in zip(rows,rhs)],1<<(2*L))
            w=min_xor_dp(columns,b)
            assert k==L+w and (k<=L+q)==exact
            # All-ones satisfies homogeneous avoidance; dependency certifies shifted UNSAT.
            assert all(a.bit_count()%2 for a in rows) and k is not None
            yes+=exact; reduction_checks+=1
    print(dict(random_checks=random_checks,cycle_checks=cycle_checks,
               reduction_checks=reduction_checks,exact_cover_yes=yes,separator_checks=separator_checks,failures=0))

if __name__=='__main__':
    test()
