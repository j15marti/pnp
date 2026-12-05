"""Finite checks for forest-separated rigidity, not proof of asymptotic existence."""
from itertools import product
from collections import Counter
from random import Random
from math import comb
R = Random(49039)

def parity(x): return x.bit_count() & 1

def span(rows):
    w={0}
    for v in rows: w |= {x^v for x in w}
    return w

def tree(n, depth):
    if depth==0 or R.randrange(5)==0: return R.choice((-1,1))
    return (R.randrange(n),tree(n,depth-1),tree(n,depth-1))

def ev(tr,x):
    while isinstance(tr,tuple):
        i,l,r=tr; tr=r if (x>>i)&1 else l
    return tr

# Forest edge differences are independent uniform, even with shared vertices.
forests=[[(0,1),(1,2),(2,3)],[(0,1),(0,2),(0,3)],[(0,1),(2,3)]]
forest_cases=0
for edges in forests:
    for n in (1,2,3):
        c=Counter(tuple(a[i]^a[j] for i,j in edges) for a in product(range(1<<n),repeat=4))
        assert len(c)==(1<<n)**len(edges)
        assert set(c.values())=={(1<<n)**(4-len(edges))}
        forest_cases+=1

checks=0; quotient_checks=0
for _ in range(240):
    n=R.randrange(4,9); t=R.randrange(0,3); g=R.randrange(0,3)
    rows=[R.randrange(1<<n) for _ in range(R.randrange(n//2+1))]; W=span(rows)
    x0=R.randrange(1<<n)
    fiber=[x for x in range(1<<n) if all(parity((x^x0)&a)==0 for a in rows)]
    low=[a for a in range(1<<n) if a.bit_count()<=t]
    low2=[a for a in range(1<<n) if a.bit_count()<=2*t]
    B={a^b for a in low2 for b in W}
    masks=list(range(1<<n)); R.shuffle(masks); isolated=[]
    for m in masks:
        if all((m^v) not in B for v in isolated): isolated.append(m)
    supports=[{m^a^w for a in low for w in W} for m in isolated]
    for i in range(len(supports)):
        for j in range(i):
            assert supports[i].isdisjoint(supports[j]); quotient_checks+=1
    tags={x:R.randrange(1<<g) for x in fiber}; sq=0
    for m in isolated:
        trees=[tree(n,t) for _ in range(1<<g)]
        c=sum((-1 if parity(m&x) else 1)*ev(trees[tags[x]],x) for x in fiber)
        sq+=c*c
    assert sq<=(1<<g)*len(fiber)**2
    checks+=1
# Hamming ball bound and forest-union budget for illustrative finite sizes.
for n in (1024,2048,4096):
    V=sum(comb(n,i) for i in range(n//32+1))
    assert V <= 2**(n//4)
    # 2^{n^2/2}(64n)^{6n} 2^{-3n^2/4} < 1
    assert 6*n*(64*n).bit_length() < n*n//4
print(f'forest distribution checks={forest_cases}; adaptive Fourier controls={checks}; disjoint-support checks={quotient_checks}; finite counting budgets=3; failures=0')
