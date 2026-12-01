from itertools import product
import random

# Truth tables on four histories, as bit vectors in F2^4.
def add(U, v):
    return U if v in U else frozenset(set(U)|{u^v for u in U})
def span(vecs):
    U=frozenset({0})
    for v in vecs: U=add(U,v)
    return U
def plus(U,V): return span(list(U)+list(V))
def dim(U): return len(U).bit_length()-1
Z=frozenset({0})
spaces={Z}
for v in range(16): spaces|={add(U,v) for U in list(spaces)}
assert len(spaces)==67
rng=random.Random(20261201)
checks=0
for _ in range(1200):
    # Nested availability spaces containing constant 1 (table 1111), and
    # nested affine observable spans A_i <= F_i. All target rows in F_i.
    F=span([15]); A=F; X=Z; stages=[]; greedy=0
    for i in range(3):
        F=add(F,rng.randrange(16))
        if rng.randrange(2): A=add(A,rng.choice(sorted(F)))
        Y=span(rng.choices(sorted(F),k=rng.randrange(4)))
        old=plus(A,X); X=plus(X,Y)
        greedy+=dim(plus(A,X))-dim(old)
        stages.append((F,A,X))
    dp={Z:0}
    for F,A,X in stages:
        nd={}
        for U,cost in dp.items():
            for V in spaces:
                if U<=V<=F and X<=plus(A,V):
                    z=cost+dim(V)-dim(U)
                    if z<nd.get(V,100): nd[V]=z
        dp=nd
    assert min(dp.values())==greedy
    checks+=1
print('subspaces',len(spaces),'three-stage profiles',checks,'discrepancies',0)
