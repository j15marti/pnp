from itertools import product, combinations
from random import Random
rng = Random(37)
forms = leaves = internal = mutations = fieldchecks = 0

def true(c, a):
    return any(a[abs(l)-1] == (l > 0) for l in c)

def blocker(a):
    return frozenset(-(i+1) if b else i+1 for i,b in enumerate(a))

def selector(F, a):
    return next((c for c in F if not true(c,a)), F[0])

def verify(F, n):
    global forms, leaves, internal
    forms += 1
    bad = sat = 0
    for a in product((0,1), repeat=n):
        sat += all(true(c,a) for c in F)
        bad += not set(selector(F,a)) <= blocker(a)
        leaves += 1
    assert bad == sat
    for d in range(n):
        for a in product((0,1), repeat=d):
            x,y = blocker(a+(0,)), blocker(a+(1,))
            assert (x-{d+1}) | (y-{-d-1}) == blocker(a)
            internal += 1

for n in range(1,4):
    clauses = [tuple(s*i for i,s in zip(v,signs))
        for k in range(1,min(n,3)+1)
        for v in combinations(range(1,n+1),k)
        for signs in product((-1,1),repeat=k)]
    for a in clauses:
        verify([a],n)
    for a,b in combinations(clauses,2):
        verify([a,b],n)
    for _ in range(1000):
        verify([rng.choice(clauses) for _ in range(rng.randint(1,10))],n)

# GF(4) with z^2=z+1, bit encoding 0,1,z,z+1.
def mul(a,b):
    v=0
    while b:
        if b&1: v^=a
        b>>=1
        a<<=1
        if a&4: a^=7
    return v

for n in range(1,10):
    for a in product((0,1),repeat=n):
        F=[(1,),(-1,)]+[(i,) for i in range(2,n+1)]
        original=(-1,) if a[0] else (1,)
        corrupt=(1,) if a[0] else (-1,)
        assert set(original)<=blocker(a) and not set(corrupt)<=blocker(a)
        mutations+=1
        v=1
        for bit in a:
            v=mul(v,2 if bit else 3)
        assert v!=0
        fieldchecks+=1
print(dict(forms=forms,leaves=leaves,internal=internal,
           mutations=mutations,fieldchecks=fieldchecks))
