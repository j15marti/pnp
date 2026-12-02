#!/usr/bin/env python3
"""Exact finite regression for CAP-1. No SAT solver or asymptotic claim."""
from itertools import product
from random import Random

def anf(table, m):
    a = list(table)
    for j in range(m):
        for s in range(1 << m):
            if s & (1 << j):
                a[s] ^= a[s ^ (1 << j)]
    return {s for s,v in enumerate(a) if v}

def evaluate(terms, x):
    return sum((x & s) == s for s in terms) & 1

def prefix_terms(terms,m):
    full = (1 << m)-1
    out=set()
    for s in terms-{full}:
        j=((~s)&(s+1)).bit_length()-1
        out.add((1<<j)|(s & ~((1<<(j+1))-1)))
    return out,int(full in terms)

def inverse(terms,period,m):
    out=set()
    for t in terms:
        assert t
        j=(t & -t).bit_length()-1
        out.add((t ^ (1<<j))|((1<<j)-1))
    if period: out.add((1<<m)-1)
    return out

def low_degree_prefix(table,t,d):
    p=0
    for j in range(t.bit_length()):
        if t & (1<<j) and j<=d:
            base=(t>>(j+1))<<(j+1)
            for y in range(base,base+(1<<j)): p^=table[y]
    return p

def jump(terms, period, u,h,m):
    wraps,t=divmod(u+h,1<<m)
    return evaluate(terms,u)^evaluate(terms,t)^((wraps&1)*period)

def discover(table,m):
    # Exhaustive lexicographic search stands in for paid SAT self-reduction.
    residual=list(table); terms=set()
    while any(residual):
        s=residual.index(1)
        assert s not in terms
        terms.add(s)
        for x in range(1<<m):
            residual[x]^=int(x&s==s)
    return terms

def check(table,m,counts,rng,exhaustive):
    M=1<<m; a=anf(table,m); b,period=prefix_terms(a,m)
    assert inverse(b,period,m)==a and len(b)+period==len(a)
    assert discover(table,m)==a
    counts['tables']+=1
    q=0; d=max((s.bit_count() for s in a),default=0)
    for t,v in enumerate(table):
        assert evaluate(b,t)==q==low_degree_prefix(table,t,d)
        q^=v; counts['prefix']+=1
    assert q==period
    assert d==m or period==0
    if exhaustive:
        pairs=product(range(M),range(2*M+1))
    else:
        pairs=((rng.randrange(M),rng.randrange(4*M+1)) for _ in range(100))
    for u,h in pairs:
        expect=0
        for i in range(h): expect ^= table[(u+i)%M]
        assert jump(b,period,u,h,m)==expect
        counts['jumps']+=1

def main():
    counts=dict(tables=0,prefix=0,jumps=0,monomials=0);rng=Random(20261202)
    for m in range(1,4):
        for table in product((0,1),repeat=1<<m): check(table,m,counts,rng,True)
    for m in range(4,9):
        for _ in range(40): check([rng.randrange(2) for _ in range(1<<m)],m,counts,rng,False)
    for m in range(1,12):
        images=set()
        for s in range(1<<m):
            b,p=prefix_terms({s},m)
            image=(tuple(b),p)
            assert image not in images
            images.add(image)
            assert inverse(b,p,m)=={s}
            counts['monomials']+=1
    print(counts, 'discrepancies=0')
if __name__=='__main__':main()
