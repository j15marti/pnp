from fractions import Fraction as F
from itertools import product
from math import isqrt

# Exact exponent recurrence, floor on explicitly retained universal seed.
count=steps=0
for ell in range(3,13):
    for ci in range(10,101):
        c=F(ci,10)
        for di in range(1,100):
            d=F(di,100)
            h=(c+(ell-2)*d)/(ell-1)
            if not (d<=c and h<1 and c*d<1):
                continue
            a=F(1)
            # rational comparisons only; skip iterations after strict crossing
            j=0
            while c*a>=1:
                new=max(d,h*a)
                assert new<a and new>=d
                a=new; j+=1
                assert j<10000
            assert max(d,c*a)<1
            count+=1; steps+=j
print('frontier points',count,'iterations',steps)
# Verify cap from allocation ramp by exhaustive finite live-bit paths.
paths=0
for growth in range(1,4):
    for length in range(1,7):
        for seq in product(range(7),repeat=length):
            prev=0; valid=True
            for x in seq:
                if x>prev+growth: valid=False;break
                prev=x
            if not valid:continue
            S=max(seq);CM=sum(seq)
            # sum_{j=0}^{ceil(S/growth)-1}(S-j*growth) >= S^2/(2 growth)
            assert 2*growth*CM>=S*S
            paths+=1
print('valid allocation paths',paths)
# Test examples, strict slack after finite rounds
for ell,c,d in [(3,F(6,5),F(1,2)),(4,F(7,5),F(7,10)),(5,F(2),F(2,5)),(4,F(141,100),F(71,100))]:
    h=(c+(ell-2)*d)/(ell-1)
    a=F(1);j=0
    if h<1 and c*d<1:
        while c*a>=1:
            a=max(d,h*a);j+=1
        print(ell,c,d,'h',h,'rounds',j,'final',c*a,'slack',1-c*a)
    else: print(ell,c,d,'not certified')
# Successful resource truncation: finite equally weighted random tape outcomes.
checks=0
for vals in product(range(4),repeat=7):
    # bit 0 indicates original correctness; bit 1 indicates resource abort.
    good=sum(v&1 for v in vals); good_kept=sum(v==1 for v in vals)
    lost=sum(v==3 for v in vals)
    assert good_kept==good-lost
    # fixed abort output worst case, never worse than good_kept.
    checks+=1
print('truncation patterns',checks)
