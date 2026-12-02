from itertools import product
from random import Random
rng = Random(20261202)

def normalize(F):
    return frozenset(frozenset(c) for c in F)

def taut(c):
    return any(-l in c for l in c)

def image(F, mapping):
    return normalize([[(1 if l>0 else -1)*mapping[abs(l)-1] for l in c] for c in F])

def covers(root, target, mapping):
    return all(taut(c) or any(d <= c for d in target) for c in image(root,mapping))

def evalf(F, a):
    return all(any(a[abs(l)-1] == (l>0) for l in c) for c in F)

def sat(F,n):
    return any(evalf(F,a) for a in product((False,True),repeat=n))

def random_formula(n):
    return normalize([rng.sample([*range(1,n+1),*range(-n,0)],rng.randint(1,3)) for _ in range(rng.randint(1,10))])

checks=valid=negative=0
for _ in range(3000):
    root=random_formula(3)
    mapping=tuple(rng.choice([1,2,3,-1,-2,-3]) for _ in range(3))
    target=random_formula(3)
    if rng.randrange(2):
        target=target | frozenset(c for c in image(root,mapping) if not taut(c))
    if covers(root,target,mapping):
        valid+=1
        for a in product((False,True),repeat=3):
            b=tuple(a[abs(l)-1] == (l>0) for l in mapping)
            assert not evalf(target,a) or evalf(root,b)
            checks+=1
        if not sat(root,3):
            assert not sat(target,3)
            negative+=1

# Odd-signed equality cycle: all edges equal except the final edge.
deletions=0
for n in range(3,13):
    F=normalize([c for i in range(1,n) for c in ((-i,i+1),(i,-i-1))]+[(n,1),(-n,-1)])
    assert len(F)==2*n and not sat(F,n)
    for c in F:
        assert sat(F-{c},n)
        deletions+=1

# Many distinct queries covered by a single constant-size contradictory core.
root=normalize([(1,),(-1,)])
for i in range(2,1002):
    F=normalize([(1,),(-1,),(i,)])
    assert covers(root,F,(1,))
print(dict(random_pairs=3000,valid_covers=valid,assignment_implications=checks,unsat_transfers=negative,cycle_deletions=deletions,shared_core_queries=1000,discrepancies=0))
