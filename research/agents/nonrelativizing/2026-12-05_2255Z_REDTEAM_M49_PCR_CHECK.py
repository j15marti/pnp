from itertools import product
from math import factorial

def partitions(n):
    def rec(a):
        if len(a)==n:
            yield tuple(a); return
        for v in range(max(a,default=-1)+2):
            yield from rec(a+[v])
    yield from rec([])

def meet_discrete(a,b):
    return len(set(zip(a,b)))==len(a)

def rank_mod(A,p):
    A=[list(row) for row in A]; r=0
    for j in range(len(A[0])):
        k=next((i for i in range(r,len(A)) if A[i][j]%p),None)
        if k is None: continue
        A[r],A[k]=A[k],A[r]; inv=pow(A[r][j]%p,-1,p)
        A[r]=[(v*inv)%p for v in A[r]]
        for i in range(r+1,len(A)):
            c=A[i][j]%p
            if c: A[i]=[(v-c*w)%p for v,w in zip(A[i],A[r])]
        r+=1
        if r==len(A): break
    return r

def sizes(a):
    return [a.count(i) for i in range(max(a,default=-1)+1)]

def mu(a):
    v=1
    for k in sizes(a): v*=(-1)**(k-1)*factorial(k-1)
    return v

def refines(a,b):
    return all(a[i]!=a[j] or b[i]==b[j] for i in range(len(a)) for j in range(i))

rank_checks=mobius_checks=group_checks=lookup_checks=0
for n in range(1,7):
    P=list(partitions(n)); A=[[int(meet_discrete(a,b)) for b in P] for a in P]
    for p in [2,3,5,7]:
        assert rank_mod(A,p)==sum(max(sizes(a))<=p for a in P)
        rank_checks+=1
    # Check the zeta factorization via individual meet partitions.
    for b in P:
        assert sum(mu(a) for a in P if refines(a,b)) == int(len(set(b))==n)
        mobius_checks+=1
# All group-tag assignments for w=2,k=1; sample larger configurations deterministically.
for w in range(2,5):
    n=2**w
    for k in range(1,w+1):
        m=2**k; groups=n//m
        from random import Random
        rng=Random(100*w+k)
        it=product(range(m), repeat=2*n) if n==4 and k==1 else (tuple(rng.randrange(m) for _ in range(2*n)) for _ in range(300))
        for v in it:
            a,b=v[:n],v[n:]
            records=[(a[i],i//m,b[i]) for i in range(n)]
            assert (len(set(records))==n)==all(meet_discrete(a[j*m:(j+1)*m],b[j*m:(j+1)*m]) for j in range(groups))
            group_checks+=1
# Streaming anchor-label challenge: only data row i and selected anchors share a B-label.
for w in [2,3,4]:
    n=2**w; k=w//2; K=2**k
    from random import Random
    rng=Random(w)
    labels=product(range(K),repeat=n-K) if n<=8 else (tuple(rng.randrange(K) for _ in range(n-K)) for _ in range(300))
    for data in labels:
        a=tuple(range(K))+tuple(data)
        for i in range(K,n):
            for j in range(k):
                b=list(range(n))
                for h in range(K):
                    if (h>>j)&1: b[h]=i
                assert (not meet_discrete(a,b))==bool((a[i]>>j)&1)
                lookup_checks+=1
print(dict(rank_checks=rank_checks,mobius_checks=mobius_checks,group_checks=group_checks,lookup_checks=lookup_checks))
