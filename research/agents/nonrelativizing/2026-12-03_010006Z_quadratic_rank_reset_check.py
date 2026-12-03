"""Finite exact regression of conditional quadratic saturation. Python 3, no deps."""
from itertools import combinations
from random import Random
from collections import defaultdict
rng=Random(120300)

def parity(x): return x.bit_count()&1

def rank(rows):
    piv={}
    for x in rows:
        while x:
            k=x.bit_length()-1
            if k in piv: x^=piv[k]
            else: piv[k]=x; break
    return len(piv)

def independent(vs):
    out=[]
    for v in vs:
        if rank(out+[v])>len(out): out.append(v)
    return out

def bilinear(q,x,y):
    return q[x]^q[y]^q[x^y]^q[0]

def rr(q,basis):
    return rank([sum(bilinear(q,x,y)<<j for j,y in enumerate(basis)) for x in basis])

def test(qs,n,low,constraints):
    d=len(qs); k=len(low); assert low==list(range(k))
    fibers=defaultdict(list)
    for y in range(1<<n): fibers[sum(parity(y&a)<<j for j,a in enumerate(constraints))].append(y)
    K=fibers[0]; kb=independent(K)
    R=[v for v in K if all(not bilinear(qs[i],v,b) for i in low for b in kb)]
    rb=independent(R)
    combos=[]
    for a in range(1<<d):
        if a>>k:
            q=[parity(sum(qs[i][y]<<i for i in range(d))&a) for y in range(1<<n)]
            combos.append(rr(q,rb))
    admitted=not combos or min(combos)>=2*d
    checks=0
    if admitted:
        for ys in fibers.values():
            outputs={sum(q[y]<<i for i,q in enumerate(qs)) for y in ys}
            lo={v&((1<<k)-1) for v in outputs}
            predicted={a|(b<<k) for a in lo for b in range(1<<(d-k))}
            assert outputs==predicted,(n,d,k,constraints,combos,outputs,predicted)
            # Test both quantifiers and arbitrary child truth sets, for every c.
            for _ in range(3):
                W=[rng.randrange(2) for _ in range(1<<d)]
                for c in range(1<<d):
                    for op in (any,all):
                        lhs=op(W[c^o] for o in outputs)
                        rhs=op(op(W[(c^a)&((1<<k)-1)|(b<<k)] for b in range(1<<(d-k))) for a in lo)
                        assert lhs==rhs
                        checks+=1
    return admitted,len(fibers),checks

def make(n,terms,linear=0,const=0):
    return [const^parity(x&linear)^(sum(((x>>a)&1)*((x>>b)&1) for a,b in terms)&1) for x in range(1<<n)]

admitted=cases=fibers=checks=0
# Arbitrary random quadratic systems, affine transition fibers, random linear/constant parts.
for _ in range(400):
    n=rng.randint(2,7); d=rng.randint(1,3); k=rng.randrange(d+1)
    qs=[make(n,[e for e in combinations(range(n),2) if rng.randrange(2)],rng.randrange(1<<n),rng.randrange(2)) for _ in range(d)]
    result=test(qs,n,list(range(k)),[rng.randrange(1<<n) for _ in range(rng.randrange(3))])
    cases+=1; admitted+=result[0]; fibers+=result[1] if result[0] else 0; checks+=result[2]
# Guaranteed nontrivial partial resets: low form on first two bits; high form has six
# independent-variable rank directions; optional transition constraint uses separate bit.
for _ in range(50):
    n=9; qs=[make(n,[(0,1)],rng.randrange(1<<n),rng.randrange(2)),make(n,[(2,3),(4,5),(6,7)],rng.randrange(1<<n),rng.randrange(2))]
    result=test(qs,n,[0],[1<<8]); assert result[0]
    cases+=1; admitted+=1; fibers+=result[1]; checks+=result[2]
# Sharp d=2 rank-2 counterexample: ((a+1)b, ac), all 3 characters rank 2.
n=3; qs=[make(n,[(0,1)],1<<1),make(n,[(0,2)])]; comb=[qs[0][i]^qs[1][i] for i in range(8)]
assert [rr(q,[1,2,4]) for q in [*qs,comb]]==[2,2,2]
assert {qs[0][i]|qs[1][i]<<1 for i in range(8)}=={0,1,2}
print(f'{cases=}, {admitted=}, admitted_fibers={fibers}, {checks=}, sharp_counterexample=1, discrepancies=0')
