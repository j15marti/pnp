from itertools import product
from fractions import Fraction as F
checks = dict(signed=0, positive=0, partition=0, spectral=0, escape=0)
for w in product(range(-2,3), repeat=4):
    M=sum(map(abs,w)); G=sum(w)
    for K,e in product((1,2,4,8),(F(1,4),F(1,8),F(1,16))):
        base=0 if abs(G)*2*K<=M else G
        heavy=[i for i,x in enumerate(w) if abs(x)*4*K>e*M]
        assert len(heavy)<=4*K/e
        for i,x in enumerate(w):
            g=G-x; mass=M-abs(x)
            if i not in heavy and (g==0 or K*abs(g)>=mass):
                assert abs(base-g)<=e*abs(g), (w,K,e,i,base,g)
            checks['signed']+=1
        if G==0 or K*abs(G)>=M:
            assert abs(base-G)<=e*abs(G)
        checks['signed']+=1
for w in product(range(4),repeat=4):
    M=sum(w)
    for e in (F(1,4),F(1,2),F(1,8)):
        heavy=[i for i,x in enumerate(w) if x*(1+e)>e*M]
        assert len(heavy)<=(1+e)/e
        for i,x in enumerate(w):
            if i not in heavy: assert x<=e*(M-x)
            checks['positive']+=1
# Exhaust all maps of eight hidden addresses into two states.
for table in product(range(2),repeat=8):
    total=0
    for u in range(8):
        total+=sum(abs(sum((-1)**((h&u).bit_count()%2) for h in range(8) if table[h]==s)) for s in range(2))
    assert total**2<=2*8**3
    checks['spectral']+=1
# Exhaust all binary state maps and candidate test sets on four addresses.
for table in product(range(2),repeat=4):
    for mask0,mask1 in product(range(16),repeat=2):
        hits=0
        for h,s in enumerate(table): hits+=((mask0,mask1)[s]>>h)&1
        B=max(mask0.bit_count(),mask1.bit_count())
        assert hits<=2*B
        checks['partition']+=1
for m in range(1,9):
    M=2**m; w=[1 if i%2 else -1 for i in range(M)]
    assert sum(w)==0
    for x in w:
        assert sum(w)-x !=0
        checks['escape']+=1
print(checks,'total',sum(checks.values()))
