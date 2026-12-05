from itertools import product, combinations
from fractions import Fraction
from collections import Counter
import random
rng = random.Random(49)

def mul(a,b,d,poly):
    v=0
    while b:
        if b&1:v^=a
        b>>=1;a<<=1
        if a>>d:a^=poly
    return v

def evaluate(coeff,x,d,poly):
    v=0
    for c in reversed(coeff):v=mul(v,x,d,poly)^c
    return v

def span(rows):
    W={0}
    for x in rows:W|={y^x for y in W}
    return frozenset(W)

def parity(x):return x.bit_count()&1

def andvec(x,d):return sum(((x>>(2*i)&3)==3)<<i for i in range(d//2))

ind=0
for d,poly,h in [(2,7,2),(3,11,2),(3,11,3)]:
    Q=1<<d
    coeffs=list(product(range(Q),repeat=h))
    for pts in combinations(range(Q),h):
        images={tuple(evaluate(c,x,d,poly) for x in pts) for c in coeffs}
        assert len(images)==Q**h
        ind+=1

# Test conditional collision bound on every subspace through dimension 6.
subcount=direct=0
for d in (2,4,6):
    levels=[{frozenset([0])}]
    for j in range(d):
        levels.append({frozenset(U|{x^v for v in U}) for U in levels[-1] for x in range(1<<d) if x not in U})
    for level in levels[d//2:]:
        for U in level:
            dim=len(U).bit_length()-1
            col=sum((Fraction(1,2)**sum(bool(v>>(2*i)&3) for i in range(d//2)) for v in U),Fraction(0))/len(U)
            assert col**2 <= Fraction(5,8)**dim
            if d<=4:
                directcol=Fraction(sum(andvec(x,d)==andvec(x^v,d) for x in range(1<<d) for v in U),(1<<d)*len(U))
                assert col==directcol
                direct+=1
            subcount+=1

# Adaptive Fourier overlap, with arbitrary nonlinear tags and syndrome-specific trees.
fibers=cases=0
for trial in range(350):
    d=6; K=16; t=rng.choice([0,1,2]); g=rng.choice([0,1,2])
    W=span([rng.randrange(1<<d) for _ in range(rng.randrange(3))]);
    masks=[rng.randrange(1<<d) for _ in range(K)]; shift=rng.randrange(1<<d)
    ball=[x for x in range(1<<d) if x.bit_count()<=t]
    def quot(x):return min(x^w for w in W)
    supports=[{quot(m^shift^u) for u in ball} for m in masks]
    h=max(Counter(x for support in supports for x in support).values())
    groups={}
    for y in range(1<<d):
        synd=tuple(parity(y&w) for w in sorted(W))
        groups.setdefault(synd,[]).append(y)
    tags=[rng.randrange(1<<g) for _ in range(1<<d)]
    def tree(depth):
        if not depth:return rng.randrange(2)
        return (rng.randrange(d),tree(depth-1),tree(depth-1))
    def run(T,y):
        while isinstance(T,tuple):T=T[1+(y>>T[0]&1)]
        return T
    for F in groups.values():
        cs=[]
        for m in masks:
            ts=[tree(t) for _ in range(1<<g)]
            cs.append(sum(1 if run(ts[tags[y]],y)==parity((m^shift)&y) else -1 for y in F))
        assert sum(c*c for c in cs)<=(1<<g)*h*len(F)**2
        fibers+=1
    cases+=1

# Finite parameter controls using rational entropy upper bound proof via binomial bound checked for moderate D.
params=0
for d in [64,128,256,512,1024]:
    import math
    V=sum(math.comb(d,j) for j in range(d//64+1))
    assert V**8 <= 2**d
    for s in [0,d//4,d//2]:
        k=3*d//4-s; h=8*d
        assert d*s+d+h*(k-d+s+d//8)<=-d*d//4+d
        params+=1
print(dict(independence=ind,subspaces=subcount,direct_collision=direct,adaptive_cases=cases,affine_fibers=fibers,parameter_controls=params,failures=0))
