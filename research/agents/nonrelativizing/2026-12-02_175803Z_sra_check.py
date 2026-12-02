from itertools import product
from fractions import Fraction as F
from random import Random

def measure(C, m):
    a=F(len(C),m)
    return [(F(1,m)-a*F(C.count(y),len(C)))/(1-a) for y in range(m)]

single=0
for C in product(range(4),repeat=2):
    mu=measure(C,4)
    for out in product((-1,1),repeat=4):
        for b in (-1,1):
            if all(out[y]==b for y in range(4) if y not in C):
                assert b*sum(v*z for v,z in zip(mu,out))>=1
                single+=1

rng=Random(328)
adaptive=0
def tree(depth, valid, b):
    if not depth:
        return F(b if valid else rng.choice((-1,1)))
    m=rng.choice((4,8))
    C=rng.sample(range(m),m//2)
    mu=measure(C,m)
    children=[tree(depth-1,valid and y not in C,b) for y in range(m)]
    return sum(x*z for x,z in zip(mu,children))
for _ in range(1000):
    b=rng.choice((-1,1))
    assert tree(rng.randrange(1,4),True,b)==b
    adaptive+=1

C=[0]*4
mu=measure(C,8)
bad=sum(v*(-1 if y==0 else 1) for y,v in enumerate(mu))
assert bad==F(5,2)
assert sum(v*(bad if y==0 else 1) for y,v in enumerate(mu))==F(-1,8)
print(single,adaptive,'collision control -1/8')
