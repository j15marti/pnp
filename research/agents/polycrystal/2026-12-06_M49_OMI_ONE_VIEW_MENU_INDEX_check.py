"""Finite checks for M49-OMI, no dependencies. Not an asymptotic proof."""
from itertools import product
from math import ceil
from collections import Counter
import random
POLY={2:0b111,3:0b1011,4:0b10011}
def mul(a,b,k):
    z=0
    while b:
        if b&1:z^=a
        b>>=1;a<<=1
        if a>>k:a^=POLY[k]
    return z

def scale(t,x,b):return tuple(mul(t,v,b) for v in x)
def coset(x):return tuple(v>>1 for v in x)
def direction(x,b):
    a=next(v for v in x if v)
    inv=next(t for t in range(1,1<<b) if mul(t,a,b)==1)
    return scale(inv,x,b)

def matching(n,b):
    q=1<<b;K=1<<n;J=ceil(K/(q-1)); C=(q//2)**n
    dirs=[x for x in product(range(q),repeat=n) if any(x) and next(v for v in x if v)==1]
    adj={x:sorted({coset(scale(t,x,b)) for t in range(1,q)}-{(0,)*n}) for x in dirs}
    owners={}
    def aug(x,seen):
        for c in adj[x]:
            if c in seen:continue
            seen.add(c)
            a=owners.setdefault(c,[])
            if len(a)<J:a.append(x);return True
            for i,y in enumerate(a):
                if aug(y,seen):a[i]=x;return True
        return False
    for x in dirs:assert aug(x,set())
    assert sum(map(len,owners.values()))==len(dirs)
    assert (J-1)*(C-1)<len(dirs)<=J*(C-1)
    assert all(len(v)<=J for v in owners.values())
    # exact individual coset occupancy; binary dirs contribute 2 points per neighbor
    for x in dirs:assert len(adj[x])==((q-2)//2 if all(v in (0,1) for v in x) else q-1)
    return len(dirs)

def select(x,b):
    q=1<<b;n=len(x);k=min(n,b-1)
    for t in range(1,q):
        z=scale(t,x,b)
        if any(v&1 for v in z[:k]):continue
        if any(x) and not any(v>1 for v in z):continue
        return t,tuple(v&1 for v in z[k:]),z
    raise AssertionError('no shift')

def test_masks(n,b,rng):
    q=1<<b; k=min(n,b-1);count=0; supports={}
    for x in product(range(q),repeat=n):
        t,m,z=select(x,b)
        supports.setdefault(m,set()).add(z)
        aa=list(product(range(2),repeat=n)) if q**n*2**n<=200000 else [tuple(rng.randrange(2) for _ in range(n)) for _ in range(4)]
        for a in aa:
            y=tuple(i^j for i,j in zip(a,z))
            decoded=tuple(v&1 for v in y)
            if any(v>1 for v in y): decoded=decoded[:k]+tuple(u^v for u,v in zip(decoded[k:],m))
            assert decoded==a
            count+=1
        inv=next(u for u in range(1,q) if mul(u,t,b)==1)
        assert scale(inv,z,b)==x
    assert len(supports)<=2**(n-k)
    assert all(len(s)<=(q//2)**n for s in supports.values())
    return count

def bent(a):return sum(a[i]*a[i+1] for i in range(0,len(a),2))%2

def test_bent(n):
    A=list(product(range(2),repeat=n));count=0
    for u in A[1:]:
        assert sum(bent(a)!=bent(tuple(x^y for x,y in zip(a,u))) for a in A)==len(A)//2
        count+=1
    return count

if __name__=='__main__':
    rng=random.Random(49011)
    pairs=[(n,b) for b in (2,3,4) for n in range(1,6) if (1<<b)**n<=4096]
    print('matching directions:',sum(matching(n,b) for n,b in pairs))
    print('mask reconstruction checks:',sum(test_masks(n,b,rng) for n,b in pairs))
    print('bent translation checks:',sum(test_bent(n) for n in (2,4,6,8)))
    print('parameter pairs:',len(pairs),'failures: 0')
