from itertools import product
from fractions import Fraction as F
from random import Random
from math import prod

def kernel(C, Y):
    X=len(C); a=F(X,Y)
    W=[F(1-a,Y) for _ in range(Y)]
    seen=set()
    for y in C:
        if y not in seen:
            W[y]-=(1-a)*a/X
            seen.add(y)
    assert W==[F(1-a,Y) if y not in seen else F(0) for y in range(Y)]
    assert sum(W)==(1-a)*(1-F(len(seen),Y))
    return W

maps=0
for X,Y in [(1,2),(2,4),(4,8)]:
    for C in product(range(Y),repeat=X):
        kernel(C,Y); maps+=1

rng=Random(61202)
def tree(depth,valid,b):
    if depth==0:
        d=b if valid else rng.choice([-1,1])
        return F(d), F(1) if valid else F(0), F(1)
    X,Y=rng.choice([(1,2),(2,4),(2,8),(4,8)])
    C=[rng.randrange(Y) for _ in range(X)]
    W=kernel(C,Y); A=set(C)
    children=[tree(depth-1,valid and y not in A,b) for y in range(Y)]
    signed=sum(w*c[0] for w,c in zip(W,children))
    mass=sum(w*c[1] for w,c in zip(W,children))
    lb=(1-F(X,Y))**2 * min(c[2] for y,c in enumerate(children) if y not in A)
    if valid:
        assert signed==b*mass and mass>=lb
    return signed,mass,lb
for _ in range(500):tree(3,True,rng.choice([-1,1]))

def matchings(xs):
    if not xs:
        yield (); return
    for j in range(1,len(xs)):
        for rest in matchings(xs[1:j]+xs[j+1:]):
            yield ((xs[0],xs[j]),)+rest
checks=0
for M in (2,4,6,8,10):
    ms=list(matchings(tuple(range(M))))
    for q in range(M+1):
        miss=F(sum(all(not (i<q and j<q) for i,j in p) for p in ms),len(ms))
        predicted=prod(max(F(0),1-F(i,M-i)) for i in range(q))
        assert miss==predicted
        assert 1-miss<=F(q*(q-1),2*(M-1))
        checks+=1
print(f'{maps} exhaustive maps, 500 adaptive trees, {checks} exact matching checks; 0 discrepancies')
