"""Finite controls for M49-LHB; no asymptotic claims inferred from tests."""
from itertools import combinations, product
from random import Random
from fractions import Fraction

rng = Random(491206)

def mul(a,b,n,poly):
    r=0
    while b:
        if b&1: r ^= a
        b >>= 1; a <<= 1
        if a & (1<<n): a ^= poly
    return r

def vx(x,k,n,poly):
    p=1; v=[]
    for _ in range(k): v.append(p); p=mul(p,x,n,poly)
    return tuple(v)

def add(a,b): return tuple(x^y for x,y in zip(a,b))
def wt(a): return sum(bool(x) for x in a)
def xorvec(vs,k):
    a=(0,)*k
    for v in vs: a=add(a,v)
    return a

def span(basis,k):
    s={(0,)*k}
    for b in basis: s |= {add(a,b) for a in s}
    return s

banks=badsets=moment_checks=0
# Verify exceptional support lemma on structured and arbitrary helper spaces.
for n,poly in [(3,0b1011),(4,0b10011)]:
    H=list(range(1,1<<n))
    for h,m,q in [(1,2,1),(2,2,1),(3,2,1),(1,4,1),(2,2,2)]:
        k=((h+1)*m)*((h+1)*m*q+1)
        assert k//((h+1)*m)>(h+1)*m*q
        v={x:vx(x,k,n,poly) for x in H}
        Ds=[(frozenset(D),xorvec((v[x] for x in D),k)) for d in range(1,m+1) for D in combinations(H,d)]
        for trial in range(8):
            basis=[]
            for i in range(h):
                if trial%4==0:
                    a=tuple(rng.randrange(1<<n) for _ in range(k))
                else:
                    D,w=rng.choice(Ds); a=list(w)
                    for j in rng.sample(range(k),rng.randrange(m*q+1)): a[j]^=rng.randrange(1,1<<n)
                    a=tuple(a)
                basis.append(a)
            U=span(basis,k); bad=[]
            for D,w in Ds:
                if any(wt(add(w,u))<=m*q for u in U): bad.append(D)
            E=set().union(*bad)
            assert len(E)<=h*m,(n,h,m,q,len(E))
            banks+=1; badsets+=len(Ds)
# Exhaustive moment checks for all one-bit helper forms over GF(4)^3,
# all deterministic output tables on (x, helper bit), q=0, m=2.
n=2; poly=0b111; k=3; H=[1,2,3]; V={x:vx(x,k,n,poly) for x in H}
Z=list(product(range(4),repeat=k))
def dot(a,z): return xorvec(((mul(x,y,n,poly)&1,) for x,y in zip(a,z)),1)[0]
for u in Z:
    rank=int(any(u)); m=2; q=0
    # sharper exact count of tuples whose parity set is supported by E
    E=set().union(*(set(D) for d in (1,2) for D in combinations(H,d) if xorvec((V[x] for x in D),k) in span([u],k)))
    assert len(E)<=rank*m
    allowed=sum(not (({x,y} if x!=y else set())-E) for x,y in product(H,repeat=2))
    data=[(dot(u,z),[dot(V[x],z) for x in H]) for z in Z]
    for table in range(64):
        total=0
        for b,truth in data:
            score=sum(1 if ((table>>(2*i+b))&1)==f else -1 for i,f in enumerate(truth))
            total+=score*score
        assert Fraction(total,len(Z)*len(H)**2)<=Fraction(allowed,len(H)**2)
        moment_checks+=1
print(f'helper spaces: {banks}; subset checks: {badsets}; exact moment checks: {moment_checks}; assertion failures: 0')
