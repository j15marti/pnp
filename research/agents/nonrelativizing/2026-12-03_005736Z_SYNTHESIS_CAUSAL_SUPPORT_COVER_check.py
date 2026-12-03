from fractions import Fraction as F
def span_add(s,v): return frozenset(s | {x^v for x in s})
def subspaces(n):
    known={frozenset({0})}; frontier=list(known)
    while frontier:
        s=frontier.pop()
        for v in range(1,1<<n):
            if v not in s:
                t=span_add(s,v)
                if t not in known: known.add(t); frontier.append(t)
    return known

def ip(x,m): return ((x & ((1<<m)-1)) & (x>>m)).bit_count()%2

def affine_on(s,a,m):
    f=lambda x: ip(x^a,m)^ip(a,m)
    return all(f(x^y)==f(x)^f(y) for x in s for y in s)

def energy(w,u):
    v=list(w); E=F(0)
    for j in range(u,0,-1):
        E+=4**(j-1)*sum((v[i]-v[i+1])**2 for i in range(0,len(v),2))
        v=[v[i]+v[i+1] for i in range(0,len(v),2)]
    return v[0],E

def tight(u):
    w=[F(0)]*(1<<u)
    for x in range(1,1<<u):
        j=u-x.bit_length()+1
        w[x]=F(u-j+2,u*(1<<u))
    return w

if __name__=='__main__':
    import random
    rng=random.Random(328)
    flats=0
    for m in range(1,4):
        maxdim=0; count=0
        for s in subspaces(2*m):
            remaining=set(range(1<<(2*m)))
            while remaining:
                a=min(remaining); remaining.difference_update(a^x for x in s)
                if affine_on(s,a,m):
                    dim=len(s).bit_length()-1
                    assert dim<=m
                    maxdim=max(maxdim,dim)
                count+=1
        assert maxdim==m
        flats+=count
        for a in range(1<<m):
            vals=[]
            for y in range(1<<m):
                terms=a&y; accum=0; aux=0
                for i in range(m):
                    accum^=(terms>>i)&1; aux|=accum<<i
                vals.append(y|(terms<<m)|(aux<<(2*m)))
            assert all((vals[x]^vals[y])==vals[x^y] for x in range(1<<m) for y in range(1<<m))
        print('m',m,'affine cosets',count,'max affine dimension',maxdim)
    checks=0
    for u in range(1,9):
        assert energy(tight(u),u)==(1,F(1,u))
        for _ in range(100):
            w=[F(rng.randrange(-10,11)) for _ in range(1<<u)]
            w[rng.randrange(1<<u)]=0
            total=sum(w)
            if not total: continue
            w=[x/total for x in w]
            assert energy(w,u)[1]>=F(1,u)
            checks+=1
    print('affine cosets:',flats,'signed missing-leaf tests:',checks,'tight tests: 8; zero discrepancies')
