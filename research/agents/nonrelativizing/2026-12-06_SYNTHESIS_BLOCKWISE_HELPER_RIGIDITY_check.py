from itertools import combinations
from random import Random
from math import comb

# GF(16), x^4+x+1, packed field-coordinate rows.
F=16; n=4
rng=Random(49057)
def mul(a,b):
    r=0
    while b:
        if b&1: r^=a
        b>>=1; a<<=1
        if a&F: a^=0b10011
    return r

def row(x,k):
    out=0; a=1
    for j in range(k): out|=a<<(n*j); a=mul(a,x)
    return out

def span(basis):
    u={0}
    for v in basis: u|={w^v for w in u}
    return u

def wt(v,k): return sum(bool((v>>(n*j))&(F-1)) for j in range(k))

def sparse(k,q):
    out=0
    for j in rng.sample(range(k),q): out^=rng.randrange(1,F)<<(n*j)
    return out

def subset_rows(H,V,m):
    for d in range(1,m+1):
        for D in combinations(H,d):
            v=0
            for x in D: v^=V[x]
            yield D,v

checks=cases=exceptional=improvements=exact_checks=0
for h,m,q,k in [(1,2,1,12),(2,2,1,18),(3,2,1,24),(3,2,2,40),(4,2,1,30),(2,4,1,60),(1,2,0,8),(0,2,1,10)]:
    t=(h+1)*m; b=k//t
    if b<=m*q: continue
    H=list(range(1,F)); V={x:row(x,k) for x in H}; mask=(1<<(n*t))-1
    Drows=list(subset_rows(H,V,m))
    for trial in range(20):
        # Some banks contain genuinely exceptional target sums, others random.
        basis=[]
        for i in range(h):
            if trial%2: basis.append(rng.choice(Drows)[1]^sparse(k,min(k,m*q)))
            else: basis.append(rng.getrandbits(n*k))
        U=span(basis); cases+=1
        E=[]
        for j in range(b):
            shift=n*t*j; Uj={(u>>shift)&mask for u in U}; Ej=set()
            for D,v in Drows:
                if ((v>>shift)&mask) in Uj: Ej.update(D)
            assert len(Ej)<=h*m
            E.append(Ej); checks+=1
        Ebig={x for x in H if sum(x in Ej for Ej in E)>=b-m*q}
        assert len(Ebig)*(b-m*q)<=b*h*m; checks+=1
        for D,v in Drows:
            if min(wt(v^u,k) for u in U)<=m*q:
                exceptional+=1
                assert set(D)<=Ebig
            checks+=1
        # Deterministic exact coverage inequality for any q.
        dist=[min(wt(V[x]^u,k) for u in U) for x in H]
        b1=k//(h+1)
        for q1 in range(k+1):
            M=sum(d<=q1 for d in dist)
            assert b1*max(0,M-h)<=M*q1
            exact_checks+=1
        if k//((h+1)*m)<=(h+1)*m*q: improvements+=1
# Negative control: a challenge-dependent rank-one bank answers each point.
assert all(row(x,20) in span([row(x,20)]) for x in range(1,F))
print(dict(cases=cases,checks=checks,exceptional_sets=exceptional,old_condition_failed_cases=improvements,exact_coverage_checks=exact_checks))
