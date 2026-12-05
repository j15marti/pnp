from itertools import permutations, product
from random import Random

I=tuple(range(5))
C=(1,2,3,4,0)

def mul(a,b): return tuple(b[a[i]] for i in range(5))
def inv(a): return tuple(a.index(i) for i in range(5))
def comm(a,b): return mul(mul(mul(a,b),inv(a)),inv(b))
def cycle(a):
    v=0
    for j in range(1,6):
        v=a[v]
        if v==0: return j==5
    return False
cycles=[a for a in permutations(range(5)) if cycle(a)]
pairs={}
for a in cycles:
    for b in cycles:
        c=comm(a,b)
        if c in cycles: pairs[c]=(a,b)
assert len(pairs)==24

def letter(q,table,i,c=C,flip=False,prefix=0):
    if not q: return c if (table[prefix]^flip) else I
    L=8**(len(q)-1)
    slot,j=divmod(i,L)
    child_flip=(q[0]=='E')
    outer=child_flip^flip
    a,b=pairs[inv(c) if outer else c]
    if slot>=4: return c if slot==4 and j==0 and outer else I
    neg=slot>=2
    val=letter(q[1:],table,L-1-j if neg else j,(a,b)[slot%2],child_flip,2*prefix+slot%2)
    return inv(val) if neg else val

def value(q,t):
    if not q: return bool(t[0])
    mid=len(t)//2
    a,b=value(q[1:],t[:mid]),value(q[1:],t[mid:])
    return (a or b) if q[0]=='E' else (a and b)

def test(q,t,c,flip):
    p=I
    for i in range(8**len(q)): p=mul(p,letter(q,t,i,c,flip))
    assert p==(c if value(q,t)^flip else I)
    return 8**len(q)

cases=letters=0
for m in range(3):
    for q in product('AE',repeat=m):
        for t in product((0,1),repeat=2**m):
            for c in cycles:
                for flip in (False,True):
                    letters+=test(q,t,c,flip);cases+=1
rng=Random(20261204)
for _ in range(80):
    m=rng.randrange(3,5);q=tuple(rng.choice('AE') for _ in range(m));t=tuple(rng.randrange(2) for _ in range(2**m))
    letters+=test(q,t,rng.choice(cycles),bool(rng.randrange(2)));cases+=1
# Check exact unique minimal core for small random permutation paths by brute force assignments.
cores=0
for _ in range(12):
    h=2;s=0;ps=[rng.choice(list(permutations(range(5)))) for _ in range(h)]
    vs=[s]
    for p in ps:vs.append(p[vs[-1]])
    target=vs[-1]
    edges=[(5*i+u,5*(i+1)+p[u]) for i,p in enumerate(ps) for u in range(5)]
    def sat(omit):
        for z in range(1<<15):
            bit=lambda u:(z>>u)&1
            if omit!='s' and not bit(s):continue
            if omit!='t' and bit(5*h+target):continue
            if all(j==omit or not bit(u) or bit(v) for j,(u,v) in enumerate(edges)):return True
        return False
    assert not sat(None)
    for j,(u,v) in enumerate(edges): assert sat(j)==(u==5*(j//5)+vs[j//5]);cores+=1
    assert sat('s') and sat('t');cores+=2
print(dict(group_pairs=len(pairs),cases=cases,letters=letters,core_deletion_checks=cores))
