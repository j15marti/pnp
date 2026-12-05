from itertools import combinations
from random import Random
from fractions import Fraction
from functools import reduce
from operator import xor

def masks(n,d):
    return [sum(1<<i for i in c) for k in range(d+1) for c in combinations(range(n),k)]
def evalpoly(p,x):
    return sum((x&m)==m for m in p)%2

def run(tree,x):
    i=0; deg=0
    while i<len(tree[0]):
        p=tree[0][i]; deg+=max((m.bit_count() for m in p),default=0)
        i=2*i+1+evalpoly(p,x)
    return tree[1][i-len(tree[0])],min(n,deg),i

# Every nonzero polynomial in RM(2,4) meets the minimum weight.
n=4; basis=masks(n,2); count=0
for a in range(1,1<<len(basis)):
    p=[m for i,m in enumerate(basis) if a>>i&1]
    d=max(m.bit_count() for m in p)
    assert sum(evalpoly(p,x) for x in range(1<<n))>=1<<(n-d)
    count+=1

rng=Random(20261204); path_checks=0; averaged=0
for n in range(1,8):
    basis=masks(n,2)
    for _ in range(100):
        trees=[]
        for j in range(16):
            nodes=[rng.sample(basis,rng.randint(1,min(5,len(basis)))) for _ in range(7)]
            leaves=[rng.randrange(2) for _ in range(8)]
            trees.append((nodes,leaves))
        accept_zero=0; floor=0; accept_other=0
        for tree in trees:
            accept,degree,leaf=run(tree,0)
            runs=[run(tree,x) for x in range(1<<n)]
            if accept:
                accept_zero+=1
                lower=(1<<(n-degree))-1
                assert sum(z[2]==leaf for z in runs[1:])>=lower
                floor+=lower; path_checks+=1
            accept_other+=sum(z[0] for z in runs[1:])
        assert accept_other>=floor
        eta=max(sum(run(t,x)[0] for t in trees) for x in range(1,1<<n))
        assert eta*((1<<n)-1)>=floor
        averaged+=1
c=Fraction(6,5); d=Fraction(1,2)
assert ((c+2)/(c*c)-c)/2-d==Fraction(1,90)
print(f'RM polynomial checks={count}; accepting path checks={path_checks}; seed-family checks={averaged}; FLMV margin=1/90; failures=0')
