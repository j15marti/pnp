from itertools import product
from fractions import Fraction as F

# Abstract labelled cell/query keys. Some labels deliberately exceed SAT consistency.
keys = [(i, y) for i in range(3) for y in ("", "0", "1")]
def poly(key, r, p):
    i, y = key
    h = 1
    for a in f"{i:02b}" + y:
        h = (h*r + int(a)) % p
    return h

cases = lookups = improvements = 0
for labels in product((-1,0,1), repeat=len(keys)):
    D = {k:v for k,v in zip(keys,labels) if v >= 0}
    defaults = {i:int(sum(v==1 for (c,y),v in D.items() if c==i)
                      >sum(v==0 for (c,y),v in D.items() if c==i))
                for i in range(3)}
    A = [k for k,v in D.items() if v!=defaults[k[0]]]
    B = [k for k,v in D.items() if v==defaults[k[0]]]
    p = 101
    assert p>len(A)*len(B)*3
    r = next(r for r in range(p) if not
             ({poly(k,r,p) for k in A}&{poly(k,r,p) for k in B}))
    vals = {poly(k,r,p) for k in A}
    for k,v in D.items():
        assert defaults[k[0]]^(poly(k,r,p) in vals)==v
        lookups+=1
    assert len(A)==sum(min(sum(v==0 for (c,y),v in D.items() if c==i),
                           sum(v==1 for (c,y),v in D.items() if c==i))
                       for i in range(3))
    if len(A)<min(sum(v==0 for v in D.values()),sum(v==1 for v in D.values())):
        improvements+=1
    cases+=1
assert (cases,lookups,improvements)==(19683,118098,10200)
print("label configurations",cases,"lookups",lookups,"strict minority improvements",improvements)

# Exact rational profile. Downward rounding gives a rigorous LOWER bound on A.
k=12; b=F(4,5); v=F(127,40)
fO=lambda j:b+(v-b)/(j-1)
A=F(1); scale=10**30
for j in range(k,40):
    e=A*fO(j)
    assert e>=1
    A=(A*e*scale).__floor__()/F(scale)
    if A*b>=1:
        print("pure O noncross certified at j",j,"A*b=",float(A*b))
        break
else:
    raise AssertionError("no certificate")
# All later fO>=b and A is nondecreasing once A*b>=1.
for eta in (F(0),F(1,20),F(1,10),F(3,20),F(1,5)):
    A=F(1)
    for j in range(k,k+8):
        fH=max(F(1,5),b+(v+eta-b)/j)
        f=min(fO(j),fH)
        e=A*f
        if e<1:
            print("eta",eta,"j",j,"e",e,float(e))
            if eta==0: assert (j,e)==(12,F(479,480))
            if eta==F(1,10): assert (j,e)==(13,F(16583,16640))
            break
        A*=e
    else:
        raise AssertionError("no finite crossing")
