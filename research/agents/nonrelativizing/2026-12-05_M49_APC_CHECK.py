"""Finite checks for M49-APC; standard library, deterministic seed."""
from functools import lru_cache
from random import Random
from collections import Counter, defaultdict
from math import log2
from itertools import product
rng=Random(492026)
def parity(x): return x.bit_count() & 1
def affine(coeff, vals): return parity(coeff & vals)
def evaluate(x, n, gates, outs):
    v=x | (1<<n); b=0
    for j,(a,c) in enumerate(gates):
        l=affine(a,v); r=affine(c,v); b |= l<<j
        v |= (l&r)<<(n+1+j)
    z=sum(affine(o,v)<<j for j,o in enumerate(outs))
    return b,z
def is_flat(xs):
    x=xs[0]; d={u^x for u in xs}
    return len(d)&(len(d)-1)==0 and all(a^b in d for a in d for b in d)
def span(rows):
    v={0}
    for r in rows: v |= {x^r for x in v}
    return v
def orthog(xs,n):
    return {m for m in range(1<<n) if len({parity(m&x) for x in xs})==1}
fibers=0; branch_fibers=0; entropy_cases=0
for n in range(2,8):
    for _ in range(100):
        g=rng.randrange(0,6); s=rng.randrange(0,4)
        gates=[(rng.randrange(1<<(n+1+j)),rng.randrange(1<<(n+1+j))) for j in range(g)]
        outs=[rng.randrange(1<<(n+1+g)) for j in range(s)]
        cells=defaultdict(list); br=defaultdict(list)
        for x in range(1<<n):
            b,z=evaluate(x,n,gates,outs); cells[b,z].append(x); br[b].append(x)
        er=0; h=0
        for xs in br.values():
            assert is_flat(xs) and n-int(log2(len(xs)))<=g; branch_fibers+=1
        for xs in cells.values():
            r=n-int(log2(len(xs))); assert is_flat(xs) and r<=g+s
            p=len(xs)/(1<<n); er+=p*r; h-=p*log2(p); fibers+=1
        assert abs(er-h)<1e-10; entropy_cases+=1
@lru_cache(None)
def depth(xs,m,n):
    if len({parity(x&m) for x in xs})==1: return 0
    best=n+1
    for i in range(n):
        l=tuple(x for x in xs if not (x>>i)&1); r=tuple(x for x in xs if (x>>i)&1)
        if l and r: best=min(best,1+max(depth(l,m,n),depth(r,m,n)))
    return best
probe_checks=0
for n in range(2,7):
    for _ in range(25):
        v=span([rng.randrange(1<<n) for _ in range(rng.randrange(n+1))]); a=rng.randrange(1<<n)
        xs=tuple(sorted(x^a for x in v)); w=orthog(xs,n)
        for m in range(1<<n):
            t=min((m^b).bit_count() for b in w)
            assert depth(xs,m,n)==t; probe_checks+=1
forest_checks=0
for n in (1,2,3):
    for edges in [((0,1),(1,2)),((0,1),(2,3)),((0,1),(1,2),(1,3))]:
        k=1+max(max(e) for e in edges)
        c=Counter(tuple(v[i]^v[j] for i,j in edges) for v in product(range(1<<n),repeat=k))
        assert len(c)==2**(n*len(edges)) and len(set(c.values()))==1; forest_checks+=1
print(dict(branch_fibers=branch_fibers,cache_fibers=fibers,entropy_cases=entropy_cases,exact_probe_checks=probe_checks,forest_checks=forest_checks,failures=0))
