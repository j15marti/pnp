from itertools import combinations, product
from collections import Counter
from math import comb, sqrt
import random
rng=random.Random(49011)
def parity(x):return x.bit_count()&1
def rank(xs):
    basis={}
    for v in xs:
        while v:
            b=v.bit_length()-1
            if b in basis:v^=basis[b]
            else:basis[b]=v;break
    return len(basis)
def mulcols(cols,v):
    z=0
    for i,c in enumerate(cols):
        if v>>i&1:z^=c
    return z
def masks(m,b,q):
    return [v for v in range(1<<(m*b)) if sum(bool(v>>(i*b)&((1<<b)-1)) for i in range(m))<=q]
def count_prefix(cols,m,b,q,z,k):
    mask=(1<<k)-1; ans=0
    for j in range(q+1):
        for J in combinations(range(m),j):
            for a in range(j+1):
                for I in combinations(J,a):
                    cc=[cols[i*b+l]&mask for i in I for l in range(b)]
                    r=rank(cc)
                    if rank(cc+[z])==r:ans+=(-1)**(j-a)*(1<<(a*b-r))
    return ans
def missing(cols,m,b,q,d):
    total=count_prefix(cols,m,b,q,0,0)
    if total>=1<<d:return None
    z=0
    for k in range(1,d+1):
        a=count_prefix(cols,m,b,q,z,k)
        c=count_prefix(cols,m,b,q,z|(1<<(k-1)),k)
        assert a+c==total
        if c<a:z|=1<<(k-1);total=c
        else:total=a
    assert total==0
    return z
checks=0; cases=0; attacks=0
for m,b in [(3,1),(4,1),(3,2),(2,3),(4,2),(2,4)]:
    n=m*b
    for q in range(m+1):
        U=masks(m,b,q);assert len(U)==sum(comb(m,j)*((1<<b)-1)**j for j in range(q+1));checks+=1
        for _ in range(20):
            d=rng.randrange(1,n+1);cols=[rng.randrange(1<<d) for _ in range(n)]
            if rank(cols)!=d:continue
            cases+=1
            C=Counter(mulcols(cols,v) for v in U)
            for k in range(d+1):
                for z in range(1<<k):
                    assert count_prefix(cols,m,b,q,z,k)==sum(c for t,c in C.items() if t&((1<<k)-1)==z);checks+=1
            z=missing(cols,m,b,q,d)
            if z is not None:
                attacks+=1;assert z not in C
                y=next(v for v in range(1<<n) if mulcols(cols,v)==z)
                for J in combinations(range(m),q):
                    allowed=sum(((1<<b)-1)<<(i*b) for i in J)
                    # kernel of A = row space of Q, represented by all linear combinations of Q rows
                    ds=[sum(parity(c&t)<<i for i,c in enumerate(cols)) for t in range(1<<d)]
                    assert any(not (delta&allowed) and parity(y&delta) for delta in ds);checks+=1
print('prefix and blocker checks',checks,'cases',cases,'missing-frequency attacks',attacks)
# Test optimal exact/average adaptive decoder by dynamic programming on actual source fibers.
def score(S,y,m,b,q):
    val=sum(1 if not parity(x&y) else -1 for x in S)
    best=abs(val)
    if q:
        for j in range(m):
            groups={}
            for x in S:groups.setdefault(x>>(j*b)&((1<<b)-1),[]).append(x)
            if len(groups)>1:best=max(best,sum(score(g,y,m,b,q-1) for g in groups.values()))
    return best
spec=0;strict=0
for m,b in [(4,1),(2,2),(3,2)]:
    n=m*b;N=1<<n
    for _ in range(30):
        d=rng.randrange(1,n+1);cols=[rng.randrange(1<<d) for _ in range(n)]
        if rank(cols)!=d:continue
        K=[sum(parity(c&t)<<i for i,c in enumerate(cols)) for t in range(1<<d)]
        reps=sorted({min(x^v for v in K) for x in range(N)})
        labels={x:rng.randrange(2) for x in reps}
        F={x:labels[min(x^v for v in K)] for x in range(N)}
        fibers=[[x for x in range(N) if F[x]==l] for l in set(F.values())];L=len(fibers)
        for q in range(min(m,2)+1):
            U=masks(m,b,q);C=Counter(mulcols(cols,v) for v in U)
            actual=sum(score(S,y,m,b,q) for S in fibers for y in range(N))/(N*N)
            refined=sum(min(1,sqrt(L*z/(1<<(n-d)))) for z in C.values())/(1<<d)
            coarse=min(1,sqrt(L*len(U)/N),len(C)/(1<<d))
            assert actual<=refined+1e-10 and refined<=coarse+1e-10;spec+=1;strict+=refined<coarse-1e-10
print('optimal adaptive spectral tests',spec,'strict refinements',strict)
# GF(4) projective check: m=5,b=2, quotient dimension 4, all 15 nonzero covered exactly once.
def gf4mul(a,b):
    v=0
    for i in range(2):
        if b>>i&1:v^=a<<i
    if v&4:v^=7
    return v
cols=[]
for x,y in [(1,t) for t in range(4)]+[(0,1)]:
    cols.extend([x|(y<<2),gf4mul(x,2)|(gf4mul(y,2)<<2)])
U=masks(5,2,1);assert len(U)==16 and len(set(mulcols(cols,u) for u in U))==16
print('GF(4) perfect one-word covering verified')
