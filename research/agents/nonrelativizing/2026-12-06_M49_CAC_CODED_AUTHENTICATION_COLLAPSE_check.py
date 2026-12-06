from itertools import product
from fractions import Fraction
from random import Random
rng=Random(49)
# GF(4), modulus x^2+x+1. Encode 4-bit messages as two coefficients.
def mul(a,b):
    t=0
    while b:
        if b&1:t^=a
        b>>=1;a<<=1
        if a&4:a^=7
    return t
def code(x):
    return tuple((( (x&3)^mul(x>>2,a))&b).bit_count()%2 for a,b in product(range(4),repeat=2))
def rank(rows):
    bas={}
    for row in rows:
        while row:
            i=row.bit_length()-1
            if i in bas:row^=bas[i]
            else:bas[i]=row;break
    return len(bas)
C=[code(x) for x in range(16)]
rows=[sum(C[1<<j][i]<<j for j in range(4)) for i in range(16)]
mu=Fraction(1,4); counts=[0,0,0,0]
for x,y in product(range(16),repeat=2):
    corr=Fraction(sum(1 if a==b else -1 for a,b in zip(C[x],C[y])),16)
    assert corr==1 if x==y else 0<=corr<=mu
    counts[0]+=1
for mask in range(1,1<<16):
    I=[i for i in range(16) if mask>>i&1]; lam=Fraction(len(I),16)
    d=4-rank([rows[i] for i in I]); assert lam<=Fraction(1,2**d)+(1-Fraction(1,2**d))*mu
    if lam>mu: assert 2**d <= (1-mu)/(lam-mu)
    counts[1]+=1
for _ in range(6000):
    p=[rng.choice([-1,0,1]) for i in range(16)] # -1 abstain
    lam=Fraction(sum(v>=0 for v in p),16)
    g=[Fraction(sum(0 if a<0 else 1 if a==b else -1 for a,b in zip(p,w)),16) for w in C]
    for gam in (Fraction(1,4),Fraction(1,2),Fraction(3,4),Fraction(1)):
        L=sum(v>=gam for v in g)
        if gam*gam>lam*mu:assert L <= lam*(1-mu)/(gam*gam-lam*mu)
        counts[2]+=1
for truth in range(256):
    sat=[i for i in range(8) if truth>>i&1]; target=(8+min(sat)) if sat else 0
    for _ in range(20):
        I=rng.sample(range(16),rng.randrange(5,17))
        opts=[v for v in range(16) if all(C[v][i]==C[target][i] for i in I)]
        assert target in opts
        assert bool(sat)==any(v>=8 and truth>>(v-8)&1 for v in opts)
        counts[3]+=1
print(dict(zip(['pair correlations','erasure rank bounds','partial list bounds','SAT decision controls'],counts)), 'total',sum(counts))
