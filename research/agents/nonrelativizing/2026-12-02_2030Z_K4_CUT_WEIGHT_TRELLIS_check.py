"""Exact Fourier/trellis weighted-vote checks. Python 3, no dependencies."""
from itertools import product
from random import Random
from hashlib import sha256

def basis(rows):
    b = {}
    for x in rows:
        while x:
            k = x.bit_length()-1
            if k in b: x ^= b[k]
            else: b[k] = x; break
    return b

def contains(b,x):
    while x:
        k=x.bit_length()-1
        if k not in b: return False
        x ^= b[k]
    return True

def width(rows):
    d=len(basis(rows))
    return max(len(basis(rows[:i]))+len(basis(rows[i:]))-d for i in range(len(rows)+1))

def coeff(rows, labels, target):
    suffix=[basis(rows[i:]) for i in range(len(rows)+1)]
    if not contains(suffix[0],target): return 0,0
    dp={0:1}; peak=1
    for i,(v,y) in enumerate(zip(rows,labels)):
        nxt={}
        for a,c in dp.items():
            for b,w in ((a,3),(a^v,(-1)**y)):
                if contains(suffix[i+1],b^target):
                    nxt[b]=nxt.get(b,0)+w*c
        dp=nxt; peak=max(peak,len(dp))
    return dp.get(target,0),peak

def check(rows,labels,v,r):
    a,p=coeff(rows,labels,0); b,q=coeff(rows,labels,v)
    assert max(p,q)<=2**width(rows)
    z=[0,0]
    for beta in range(1<<r):
        matches=sum(((beta&u).bit_count()%2)==y for u,y in zip(rows,labels))
        z[(beta&v).bit_count()%2]+=2**matches
    assert (z[0]-z[1])*a==(z[0]+z[1])*b
    assert a*(1<<r)==sum(z)*(1<<len(rows))
    assert (z[0]>=z[1])==(b>=0)
    return max(p,q)

if __name__=='__main__':
    n=0; rng=Random(328)
    for t in range(4):
        for rows in product(range(4),repeat=t):
            for labels in product(range(2),repeat=t):
                for v in range(4): check(rows,labels,v,2); n+=1
    print('exhaustive votes',n)
    for _ in range(2000):
        r=rng.randrange(1,9); t=rng.randrange(0,14)
        rows=[rng.randrange(1<<r) for _ in range(t)]; ys=[rng.randrange(2) for _ in rows]
        check(rows,ys,rng.randrange(1<<r),r)
        sub=[u for u in rows if rng.randrange(2)]
        assert width(sub)<=width(rows)
        if rows:
            mod=rows[:]; mod[rng.randrange(t)]=rng.randrange(1<<r)
            assert abs(width(rows)-width(mod))<=1
    print('random votes and hereditary checks',2000)
    for n in (4,8,16,32,64,128):
        vs=[1<<i for i in range(n)]
        paired=[v for v in vs for _ in range(2)]
        assert width(paired)==1 and width(vs+vs)==n
        a,p=coeff(paired,[0,1]*n,0)
        b,q=coeff(paired,[0,1]*n,vs[0])
        assert a==8**n and b==0 and max(p,q)<=2
    print('paired order controls',6,'largest rank/nullity',128)
    print('zero discrepancies')
    print('sha256',sha256(open(__file__,'rb').read()).hexdigest())
