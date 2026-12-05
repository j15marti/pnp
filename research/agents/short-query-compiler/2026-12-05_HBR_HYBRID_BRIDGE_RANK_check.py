"""Finite semantics checks for HBR-1/2/3. No asymptotic benchmark."""
from itertools import combinations, product
from math import comb
from random import Random


def rank(rows):
    basis = {}
    for x in rows:
        while x:
            b = x.bit_length()-1
            if b in basis: x ^= basis[b]
            else:
                basis[b] = x
                break
    return len(basis)


def mul(a,b):
    # GF(256), irreducible AES polynomial x^8+x^4+x^3+x+1
    c=0
    while b:
        if b&1: c ^= a
        b >>= 1
        a <<= 1
        if a&256: a ^= 0x11b
    return c


def pw(a,k):
    b=1
    while k:
        if k&1: b=mul(b,a)
        a=mul(a,a); k >>= 1
    return b


def direct(edges,z,d):
    a=0
    for i,j in edges: a ^= pw(z,i*d+j)
    return a


def stream(colors,z):
    d=len(colors); pref=[0,0]; a=0; zd=pw(z,d); left=right=1
    for c in colors:
        a ^= mul(pref[c],right)
        pref[c] ^= left
        left=mul(left,zd); right=mul(right,z)
    return a


def moments(edges,t,d):
    a=0
    # pack i,j into separate bit fields, not ordinary multiplication
    shift=(d-1).bit_length()
    for i,j in edges: a ^= pw((i<<shift)^j,t)
    return a


def stream_moment(colors,t):
    d=len(colors); shift=(d-1).bit_length(); total=0
    s=t
    while True:
        pref=[0,0]
        for j,c in enumerate(colors):
            total ^= mul(pref[c],pw(j,t-s))
            pref[c] ^= pw(j<<shift,s)
        if s==0: break
        s=(s-1)&t
    return total


def main():
    checks=0; sparse=0; hybrid=0; evals=0; roots=0; momentchecks=0
    for m in range(1,5):
        for q in range(4):
            for rows in product(range(1<<m),repeat=q):
                ker=[x for x in range(1,1<<m) if all((r&x).bit_count()%2==0 for r in rows)]
                assert len(ker)==(1<<(m-rank(rows)))-1
                checks+=1
                for k in range(1,m+1):
                    if not any(x.bit_count()<=k for x in ker):
                        assert 2**q>=sum(comb(m,i) for i in range(k//2+1))
                        assert q>=min(k,m)
                    sparse+=1
    rng=Random(20261205)
    for d in range(2,10):
        for _ in range(30):
            colors=[rng.randrange(2) for _ in range(d)]
            edges=list(combinations(range(d),2)); base=[e for e in edges if colors[e[0]]==colors[e[1]]]
            cross=[e for e in edges if e not in base]
            if not cross: continue
            bridge=rng.sample(cross,rng.randrange(1,len(cross)+1))
            rootcount=0
            for z in range(256):
                b=stream(colors,z); assert b==direct(base,z,d)
                diff=direct(base+bridge,z,d)^b
                assert diff==direct(bridge,z,d)
                rootcount+=diff==0; evals+=1
            assert rootcount<=max(i*d+j for i,j in bridge); roots+=1
            for t in range(min(8,len(bridge)+1)):
                assert stream_moment(colors,t)==moments(base,t,d); momentchecks+=1
            for k in range(1,min(6,len(cross))+1):
                bs=rng.sample(cross,k)
                assert any(moments(bs,t,d)!=0 for t in range(k)); momentchecks+=1
            # Adaptive query transcript on base: positive OR masks never change;
            # negative OR masks exclude coordinates. Parity rows on remainder.
            m=len(cross)
            if m>12: continue
            basebits=sum(1<<i for i,e in enumerate(edges) if e in base)
            crossidx=[edges.index(e) for e in cross]
            masks=[rng.randrange(1<<len(edges)) for _ in range(6)]
            pars=[rng.randrange(1<<len(edges)) for _ in range(3)]
            neg=[a for a in masks if not(a&basebits)]
            remain=[i for i in crossidx if all(not(a>>i&1) for a in neg)]
            rows=[sum(((a>>i)&1)<<j for j,i in enumerate(remain)) for a in pars]
            identical=0
            for x in range(1<<m):
                add=sum(((x>>j)&1)<<i for j,i in enumerate(crossidx)); alt=basebits|add
                if all(bool(a&basebits)==bool(a&alt) for a in masks) and all(((a&add).bit_count()%2)==0 for a in pars): identical+=1
            assert identical==1<<(len(remain)-rank(rows)); hybrid+=1
    print(dict(rank_checks=checks,sparse_bounds=sparse,hybrid_fibers=hybrid,field_evaluations=evals,root_bounds=roots,moment_checks=momentchecks))


if __name__=='__main__': main()
