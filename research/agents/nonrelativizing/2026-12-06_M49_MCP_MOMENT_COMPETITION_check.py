from itertools import product
from fractions import Fraction
from random import Random
from math import comb
rng=Random(49)
checks=0
# Second moment identity and expansion for arbitrary Boolean truth tables and masks.
for n in range(1,6):
    N=1<<n
    H=[[(-1)**((x&y).bit_count()%2) for y in range(N)] for x in range(N)]
    for _ in range(25):
        S={x for x in range(N) if rng.randrange(2)}
        A=[[int(H[x][y]==-1) if x in S else rng.randrange(2) for y in range(N)] for x in range(N)]
        f=[[H[x][y]*(1-2*A[x][y]) for y in range(N)] for x in range(N)]
        lhs=sum(sum(row)**2 for row in f)
        rhs=sum(sum(f[x][y]*f[x][z] for x in range(N)) for y in range(N) for z in range(N))
        assert lhs==rhs and lhs>=len(S)*N*N; checks+=2
        for y,z in product(range(N),repeat=2):
            a=sum(H[x][y^z]*(1-2*A[x][y])*(1-2*A[x][z]) for x in range(N))
            b=sum(H[x][y^z]*(1-2*A[x][y]-2*A[x][z]+4*A[x][y]*A[x][z]) for x in range(N))
            assert a==b; checks+=1
# Simultaneous pure winning policy implies sequentialized values agree, two rounds, one bit each.
for _ in range(1000):
    P={v:rng.randrange(2) for v in product(range(2),repeat=4)}
    win1=any(all(any(all(P[a,b,c,d] for d in range(2)) for c in range(2)) for b in range(2)) for a in range(2))
    win0=any(all(any(all(not P[a,b,c,d] for c in range(2)) for d in range(2)) for a in range(2)) for b in range(2))
    val=all(any(all(any(P[a,b,c,d] for c in range(2)) for d in range(2)) for a in range(2)) for b in range(2))
    assert not (win1 and win0) and (not win1 or val) and (not win0 or not val); checks+=1
# Exact shift coverage on small coin spaces.
for r in range(1,4):
    N=1<<r
    for mask in range(1<<N):
        A={x for x in range(N) if mask>>x&1}
        k=r+1
        can=any(len(set().union(*({x^s for x in A} for s in shifts)))==N for shifts in product(range(N),repeat=k)) if A else False
        if N*(N-len(A))**k < N**k: assert can; checks+=1
        if k*len(A)<N: assert not can; checks+=1
for t in [24,48,96,192]:
    threshold=(5*t+7)//8
    hi=sum(Fraction(comb(t,i)*2**i,3**t) for i in range(threshold))
    lo=sum(Fraction(comb(t,i)*7**i*5**(t-i),12**t) for i in range(threshold,t+1))
    assert hi<1 and lo<1; checks+=2
print(f'{checks:,} finite checks passed')
