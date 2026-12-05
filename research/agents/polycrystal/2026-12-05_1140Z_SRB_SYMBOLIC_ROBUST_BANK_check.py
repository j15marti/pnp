from itertools import product
from fractions import Fraction
from random import Random
from collections import defaultdict

rng=Random(20261205)
stats=dict(games=0,adversaries=0,weighted_banks=0,direction_checks=0,hash_sets=0,hash_maps=0,singleton_checks=0)
# U,E,U,E game; all seeds carry two action tables (shared arbitrary dependence).
for _ in range(500):
    mat=[rng.randrange(2) for _ in range(16)]
    A=[[rng.randrange(2) for _ in range(2)] for s in range(4)]
    B=[[rng.randrange(2) for _ in range(8)] for s in range(4)]
    def ev(s,y,z):
        a=A[s][y]; b=B[s][4*y+2*a+z]
        return mat[8*y+4*a+2*z+b]
    best=4
    for y in range(2):
        for rule in product(range(2),repeat=2):
            best=min(best,sum(ev(s,y,rule[A[s][y]]) for s in range(4)))
            stats['adversaries']+=1
    via_min_sum=min(sum(min(sum(ev(s,y,z) for s in range(4) if A[s][y]==a) for z in range(2)) for a in range(2)) for y in range(2))
    via_posterior=min(sum((Fraction(len(S),4)*min(Fraction(sum(ev(s,y,z) for s in S),len(S)) for z in range(2)) for a in range(2) if (S:=[s for s in range(4) if A[s][y]==a])),Fraction(0)) for y in range(2))
    assert best==via_min_sum and Fraction(best,4)==via_posterior
    stats['games']+=1
def mul(a,b):
    c=0
    for _ in range(2):
        if b&1:c^=a
        b>>=1;a<<=1
        if a&4:a^=7
    return c
def scale(a,y,n):return sum(mul(a,(y>>(2*j))&3)<<(2*j) for j in range(n))
def first(y,n):return next(j for j in range(n) if (y>>(2*j))&3)
for n in (1,2,3):
    M=4**n
    ds=[y for y in range(1,M) if (y>>(2*first(y,n)))&3==1]
    L=len(ds); assert 3*L==M-1
    banks=([int(mask>>s&1) for s in range(M)] for mask in range(1,1<<M)) if n<3 else ([rng.randrange(5) if rng.random()<.5 else 0 for _ in range(M)] for _ in range(500))
    for w in banks:
        W=sum(w);K=sum(a>0 for a in w)
        if not W:continue
        wins=[]
        for y in ds:
            j=first(y,n); groups=defaultdict(list)
            for s,a in enumerate(w):groups[s^scale((s>>(2*j))&3,y,n)].append(a)
            wins.append(W-sum(max(a) for a in groups.values()))
            stats['direction_checks']+=1
        v=min(wins)
        assert 2*L*v<=W*(K-1)
        assert 4*(M-1)*v<=3*(M-1)*W-(M-K)*W
        if 4*v==3*W:assert K==M and len(set(w))==1
        stats['weighted_banks']+=1
for r in range(1,4):
    M=1<<r
    for k in range(1,3):
        Q=1<<k
        maps=[]
        for rows in product(range(M),repeat=k):
            for b in range(Q):
                maps.append(sum(1<<s for s in range(M) if all(((s&rows[j]).bit_count()&1)==(b>>j&1) for j in range(k))))
        H=len(maps)
        for mask in range(1,1<<M):
            s=mask.bit_count(); nonempty=0; singleton=[0]*M
            for m in maps:
                inter=m&mask
                if inter:nonempty+=1
                if inter and inter&(inter-1)==0:singleton[inter.bit_length()-1]+=1
                stats['hash_maps']+=1
            assert nonempty*Q<=H*s
            assert nonempty*(Q+s)>=H*s
            for x in range(M):
                if mask>>x&1:
                    assert singleton[x]*Q<=H
                    assert singleton[x]*Q*Q>=H*(Q-(s-1))
                    stats['singleton_checks']+=1
            stats['hash_sets']+=1
print(stats)
