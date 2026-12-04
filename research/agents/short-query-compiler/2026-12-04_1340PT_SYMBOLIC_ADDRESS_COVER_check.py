from itertools import product, combinations
from fractions import Fraction
import random
rng=random.Random(20261204)
# Each z chooses initial address and two control values. Later addresses depend on read bits.
# Verify that restricting to a block is equivalent to the actual path being contained in it.
def eval_path(x,z,params,block=None):
    n=len(x); a, u, v=z; r=len(params); ans=[]; path=[]
    for j,(shift, mode) in enumerate(params):
        if j:
            a=(a+shift+mode*ans[-1]+u+j*v)%n
        if block is not None and a not in block: return None
        path.append(a); ans.append(x[a])
    return tuple(path), (sum(ans)+u+v)%2==1

def partition_cover(n,L,r):
    b=L//r
    parts=[frozenset(range(i,min(i+b,n))) for i in range(0,n,b)]
    return [frozenset().union(*(parts[i] for i in inds)) for inds in product(range(len(parts)),repeat=r)]

cases=traces=checks=0
for _ in range(320):
    n=rng.randrange(5,15); r=rng.choice([1,2,3]); L=rng.randrange(r,n+1)
    x=[rng.randrange(2) for _ in range(n)]
    params=[(rng.randrange(n),rng.randrange(n)) for _ in range(r)]
    blocks=partition_cover(n,L,r)
    direct=False; split=False
    for z in product(range(n),range(2),range(2)):
        path,hit=eval_path(x,z,params)
        direct|=hit; traces+=1
        # For each path check all containing blocks (or sample absent ones) and exact guard.
        good=[B for B in blocks if set(path)<=B]
        assert good
        assert all(len(B)<=L for B in blocks)
        for B in good[:3]+blocks[:3]:
            got=eval_path(x,z,params,B)
            assert got==((path,hit) if set(path)<=B else None)
            split|=bool(got and got[1]); checks+=1
    assert direct==split; cases+=1
windows=0
for n in range(2,51):
    for b in range(1,n+1):
        blocks=[set(range(j,min(j+2*b,n))) for j in range(0,n,b)]
        for a in range(n):
            for c in range(a,min(a+b,n)):
                assert any(a in B and c in B for B in blocks); windows+=1
moments=0
for n in range(4,18):
    for r in range(1,min(4,n)+1):
        for L in range(r,n+1):
            # Count ordered tuples including repetitions; cap each block at L.
            blocks=partition_cover(n,L,r)
            # duplicate blocks are unnecessary, but both counts must obey the bound
            blocks=list(set(blocks))
            assert sum(len(B)**r for B in blocks)>=n**r
            for p in range(1,5):
                assert sum(len(B)**p for B in blocks)*L**max(0,r-p)>=n**r
                moments+=1
assert all(any(c==x for c in [0,1]) for x in [0,1]) and not any(all(c==x for x in [0,1]) for c in [0,1])
c=Fraction(6,5); assert ((c+2)/c**2-c)/2-Fraction(1,2)==Fraction(1,90)
print(dict(cases=cases,traces=traces,guard_checks=checks,window_checks=windows,moment_checks=moments))
