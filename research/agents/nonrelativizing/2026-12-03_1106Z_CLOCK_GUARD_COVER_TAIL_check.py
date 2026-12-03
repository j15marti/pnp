"""Guard-cover tail identities. Exhaustive finite checks, no hypothetical SAT solver."""
from itertools import product, combinations
import random

def values(xs):
    return (dict(zip(xs, b)) for b in product((False, True), repeat=len(xs)))

def sat(cs, vs, fixed=None):
    fixed = fixed or {}
    return any(all(any((a|fixed)[abs(l)] == (l>0) for l in c) for c in cs) for a in values(vs))

def full(cs, us, vs):
    return all(sat(cs, vs, a) for a in values(us))

def components(cs, vs):
    vs=set(vs); rem=list(cs); out=[]
    while rem:
        comp=[rem.pop()]; v={abs(l) for l in comp[0] if abs(l) in vs}
        while True:
            hits=[c for c in rem if any(abs(l) in v for l in c)]
            if not hits: break
            for c in hits:
                rem.remove(c); comp.append(c); v.update(abs(l) for l in c if abs(l) in vs)
        out.append((comp,sorted(v)))
    return out

def local(cs, vs):
    vs=set(vs)
    guards=[{l for l in c if abs(l) not in vs} for c in cs]
    cores=[tuple(l for l in c if abs(l) in vs) for c in cs]
    def compatible(a,b): return not any(-l in b for l in a)
    def good(idx): return sat([cores[i] for i in idx],sorted(vs))
    # Greedy matching endpoints form a vertex cover. Quadratic toy implementation.
    rem=set(range(len(cs))); cover=[]
    while True:
        edge=next(((i,j) for i,j in combinations(sorted(rem),2) if not compatible(guards[i],guards[j])),None)
        if edge is None: break
        cover.extend(edge); rem.difference_update(edge)
    assert all(compatible(guards[i],guards[j]) for i,j in combinations(rem,2))
    masks=[]
    for bits in product((0,1),repeat=len(cover)):
        a=[i for i,b in zip(cover,bits) if b]
        if not all(compatible(guards[i],guards[j]) for i,j in combinations(a,2)): continue
        g=set().union(*(guards[i] for i in a))
        masks.append(set(a)|{i for i in rem if compatible(g,guards[i])})
    # pure universal removal and bipolar enumeration
    signs=set().union(*guards); bipolar=sorted(l for l in signs if l>0 and -l in signs)
    pure={abs(l):l<0 for l in signs if -l not in signs}
    pm=[]
    for a in values(bipolar):
        a.update(pure)
        pm.append({i for i,g in enumerate(guards) if all(a[abs(l)] != (l>0) for l in g)})
    # every actual activation mask is contained in a generated mask in both menus
    for a in values(sorted({abs(l) for l in signs})):
        actual={i for i,g in enumerate(guards) if all(a[abs(l)] != (l>0) for l in g)}
        assert any(actual<=m for m in masks) and any(actual<=m for m in pm)
    return all(good(m) for m in masks), all(good(m) for m in pm)

def check(cs, us, vs):
    expected=full(cs,us,vs)
    pairs=[local(c,v) for c,v in components(cs,vs)]
    assert expected==all(a for a,b in pairs)==all(b for a,b in pairs), (cs,us,vs)

if __name__=='__main__':
    # All non-tautological clauses, including the empty clause.
    pool=[tuple(i*s for i,s in enumerate(signs,1) if s) for signs in product((-1,0,1),repeat=3)]
    exhaustive=0
    for n in range(4):
        for cs in combinations(pool,n):
            check(cs,[1,2],[3]); exhaustive+=1
    rng=random.Random(20261203); random_tests=0
    for _ in range(1000):
        us=[1,2,3]; vs=[4,5,6]; cs=[]
        for _ in range(rng.randrange(0,13)):
            cs.append(tuple(i*s for i in us+vs if (s:=rng.choice((-1,0,0,0,1)))))
        check(cs,us,vs); random_tests+=1
    # Connected one-existential component, disjoint conflicting guard pairs.
    for d in range(1,11):
        cs=[(sgn*i,d+1) for i in range(1,d+1) for sgn in (-1,1)]
        masks={tuple(j for j,c in enumerate(cs) if a[abs(c[0])] != (c[0]>0)) for a in values(range(1,d+1))}
        assert len(masks)==2**d and all(len(m)==d for m in masks)
        assert full(cs,list(range(1,d+1)),[d+1])
    print(f'exhaustive={exhaustive}; random={random_tests}; maximal-mask families=10; discrepancies=0')
