from itertools import product
from fractions import Fraction as F
from math import exp, comb
from random import Random
rng=Random(49)
# For probabilities p_i/4, enumerate all equally likely tables; compare
# exact upper-tail count against Hoeffding at the low admission threshold.
profiles=tables=0
for d in range(1,7):
    for p in product(range(5), repeat=d):
        scores=[0]
        for x in p:
            scores=[v+a for v in scores for a in (x,4-x)]
        count=sum(4*v>9*d for v in scores) # v/(4d)>9/16
        assert count/(2**d) <= exp(-d/128)+1e-12
        profiles+=1; tables+=len(scores)
# Union budget, conservative integer arithmetic using 2^{-floor(D/128)}.
def ceil_log2(x): return (x-1).bit_length()
union_checks=0
for m in range(1,31):
    for L in (1,32,128,256,1024,4096,16384):
        bound=F(0)
        for j in range(1,m+1):
            h=ceil_log2(comb(m,j))+ceil_log2(m+1)+2
            s=j*L//128-h
            if s>=0: bound+=comb(m,j)*F(1,2**(h-1))
        assert bound<F(1,2)
        union_checks+=1
# Exact mixed capped/uncapped execution probabilities, with arbitrary
# truncation outcomes; cap short-state correctness at 5/8.
mixtures=0
for _ in range(10000):
    long=F(rng.randrange(101),100)
    ps=F(rng.randrange(81),128) # 0..5/8
    pl=F(rng.randrange(129),128)
    capped=(1-long)*ps+long*pl
    timeout=F(rng.randrange(101),100)
    # Any original accuracy differs by at most timeout/2 when cap returns fair bit.
    original=min(F(1),capped+timeout/2)
    assert original <= F(5,8)+F(3,8)*long+timeout/2
    if original>=F(2,3): assert long+F(4,3)*timeout>=F(1,9)
    mixtures+=1
print(dict(profiles=profiles,table_evaluations=tables,union_checks=union_checks,mixtures=mixtures))
