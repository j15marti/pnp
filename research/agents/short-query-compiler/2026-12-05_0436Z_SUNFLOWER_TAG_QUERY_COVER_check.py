from itertools import product, combinations
from random import Random
from fractions import Fraction
from math import ceil
rng=Random(20261204)
# Check upper bound on each query's covered address tuples, and tight partition.
boxes=partitions=0
for c,s,r in [(0,2,2),(1,1,2),(1,1,3),(2,1,2),(0,2,3),(2,2,3)]:
    C,S=2**c,2**s; N=C*S
    for b in range(c+s+1):
        B=2**b
        capacity=B*min(B,S)**(r-1)
        for _ in range(300):
            sets=[set(rng.sample(range(N),rng.randint(1,B))) for j in range(r)]
            counts=[[sum(u*S+v in A for v in range(S)) for u in range(C)] for A in sets]
            from math import prod
            covered=sum(prod(cnt[u] for cnt in counts) for u in range(C))
            assert covered<=capacity; boxes+=1
        # For small blocks fix u and partition private coordinates. For large blocks group u and include all private.
        if B<=S:
            cells=[(u,js) for u in range(C) for js in product(range(S//B), repeat=r)]
            union=set()
            for u,js in cells:
                covered={(u,*vs) for vs in product(*(range(j*B,(j+1)*B) for j in js))}
                assert len(covered)==capacity and not union.intersection(covered)
                union.update(covered)
        else:
            cells=list(range(C//(B//S))); union=set()
            for j in cells:
                covered={(u,*vs) for u in range(j*(B//S),(j+1)*(B//S)) for vs in product(range(S),repeat=r)}
                assert len(covered)==capacity and not union.intersection(covered)
                union.update(covered)
        assert len(union)==C*S**r and len(cells)*capacity==C*S**r
        partitions+=1
# Exhaustively test all left subsets for inner product 1-rectangle maximum (max right subset derived).
rectangles=0
for m in range(1,5):
    N=2**m
    for mask in range(1,1<<N):
        A=[a for a in range(N) if mask>>a&1]
        B=[b for b in range(N) if all((a&b).bit_count()%2 for a in A)]
        assert len(A)*len(B)<=N//2
        rectangles+=1
# Test independent existential tags with arbitrary local relations and combiner.
checks=0
for _ in range(1500):
    C,S,r,K=2**rng.randrange(3),2**rng.randrange(3),rng.randrange(2,4),2**rng.randrange(3)
    local=[[[{t for t in range(K) if rng.randrange(3)==0} for v in range(S)] for u in range(C)] for j in range(r)]
    G=[{ts for ts in product(range(K),repeat=r) if rng.randrange(3)==0} for u in range(C)]
    for u in range(C):
        direct=any(any(ts in G[u] for ts in product(*(local[j][u][vs[j]] for j in range(r)))) for vs in product(range(S),repeat=r))
        B=2**rng.randrange(S.bit_length())
        tables=[set() for j in range(r)]
        for j in range(r):
            for a in range(0,S,B):
                tables[j].update(t for t in range(K) if any(t in local[j][u][v] for v in range(a,min(S,a+B))))
        factored=any(ts in G[u] for ts in product(*tables))
        assert direct==factored; checks+=1
# Exact weighted cost exponent minimization over dyadic scales.
weighted=0
for c in range(5):
    for s in range(5):
        m=c+s
        if not m: continue
        for r in range(2,6):
            for p in range(1,7):
                for cap in range(m+1):
                    expected=m+(r-1)*s-max(0,r-p)*min(s,cap)
                    actual=min(c+r*s-b-(r-1)*min(b,s)+p*b for b in range(cap+1))
                    assert actual==expected; weighted+=1
F=lambda c:((c+2)/c**2-c)/2
assert F(Fraction(23,20))-Fraction(1,2)==Fraction(2453,21160)
print(dict(boxes=boxes,partitions=partitions,rectangles=rectangles,tagged_fiber_checks=checks,weighted_checks=weighted,failures=0))
