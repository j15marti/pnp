#!/usr/bin/env python3
"""M49-BFE: exact finite checks for trace-product canonical LDE adversaries.
No dependencies. Tests are finite controls, not asymptotic/physical benchmarks.
"""
from itertools import product
from random import Random
from collections import Counter
from math import prod

class Field:
    def __init__(self,d,mod):
        self.d,self.mod,self.q=d,mod,1<<d
        self.gamma=next(a for a in range(self.q) if self.trace(a)==1)
    def mul(self,a,b):
        z=0
        while b:
            if b&1:z^=a
            b>>=1;a<<=1
            if a&self.q:a^=self.mod
        return z
    def pow(self,a,k):
        z=1
        while k:
            if k&1:z=self.mul(z,a)
            a=self.mul(a,a);k>>=1
        return z
    def trace(self,a):
        z=0
        for _ in range(self.d):z^=a;a=self.mul(a,a)
        return z
    def inv(self,a):
        assert a
        return self.pow(a,self.q-2)
    def times(self,values):
        z=1
        for v in values:z=self.mul(z,v)
        return z
    def orbit(self,p):
        p=tuple(p);o=[p];r=tuple(self.mul(x,x) for x in p)
        while r!=p:
            o.append(r);r=tuple(self.mul(x,x) for x in r)
            assert len(o)<=self.d
        return o
    def trace_product(self,a,p):
        # COEFFICIENTWISE trace, not the trace of the evaluation at p.
        c=self.gamma;aa=tuple(a);z=0
        for _ in range(self.d):
            z^=self.mul(c,self.times(x^y for x,y in zip(p,aa)))
            c=self.mul(c,c);aa=tuple(self.mul(v,v) for v in aa)
        return z
    def lde(self,table,p):
        z=0
        for bits,v in zip(product((0,1),repeat=len(p)),table):
            if v:z^=self.times(t if b else (1^t) for b,t in zip(bits,p))
        return z

def binary_rows(F,p):
    coeff=[F.times(t if b else (1^t) for b,t in zip(bits,p))
           for bits in product((0,1),repeat=len(p))]
    return [sum(((v>>j)&1)<<i for i,v in enumerate(coeff)) for j in range(F.d)]

def span_contains(rows,v):
    basis={}
    for x in rows:
        while x:
            b=x.bit_length()-1
            if b in basis:x^=basis[b]
            else:basis[b]=x;break
    while v:
        b=v.bit_length()-1
        if b not in basis:return False
        v^=basis[b]
    return True

def weight(F,points,t):
    return F.inv(F.times(t^u for u in points if u!=t))

def block_interpolate(F,table,blocks):
    nodes=[tuple(range(k+1)) for k in blocks]
    weights=[{t:weight(F,ts,t) for t in ts} for ts in nodes]
    z=0
    for ts in product(*nodes):
        p=tuple(t for t,k in zip(ts,blocks) for _ in range(k))
        z^=F.mul(F.times(w[t] for w,t in zip(weights,ts)),F.lde(table,p))
    return z

def main():
    rng=Random(49);counts=Counter()
    f2=Field(1,0b11);f4=Field(2,0b111);f8=Field(3,0b1011);f64=Field(6,0b1000011)
    for F in (f2,f4,f8,f64):
        for a in range(1,F.q):
            assert F.mul(a,F.inv(a))==1 and F.trace(a) in (0,1)
            counts['field inverse/trace']+=1
    cases=[(f2,(1,),4),(f4,(2,),3),(f8,(3,),2),(f64,(2,3),2)]
    for F,degs,nmax in cases:
        U=tuple(a for a in range(F.q) if any(F.pow(a,1<<d)==a for d in degs))
        assert all(F.mul(a,a) in U for a in U)
        for n in range(1,nmax+1):
            seeds=list(product(U,repeat=n))
            points=sorted(set(p for d in degs for p in product(
                [a for a in U if F.pow(a,1<<d)==a],repeat=n)))
            hits=Counter()
            for a in seeds:
                table=[F.trace(F.mul(F.gamma,F.times(x^y for x,y in zip(b,a))))
                       for b in product((0,1),repeat=n)]
                assert all(v in (0,1) for v in table) and sum(table)%2==1
                counts['odd compact tables']+=1
                for p in points:
                    val=F.trace_product(a,p)
                    assert val==F.lde(table,p)
                    counts['canonical evaluations']+=1
                    if val:hits[p]+=1
            for p in points:
                assert hits[p]<=len(F.orbit(p))*(len(U)-1)**n
                counts['nonzero probability bounds']+=1
            # Choose query lists satisfying either covering condition; rank and witness checks.
            for _ in range(100):
                ps=[rng.choice(points) for _ in range(rng.randrange(0,min(8,len(points))+1))]
                cost=sum(len(F.orbit(p)) for p in ps)
                if cost<=n or cost*(len(U)-1)**n<len(U)**n:
                    assert any(all(F.trace_product(a,p)==0 for p in ps) for a in seeds)
                    rows=[r for p in ps for r in binary_rows(F,p)]
                    assert not span_contains(rows,(1<<(1<<n))-1)
                    counts['null witnesses/rank']+=1
    # Coordinate Hasse jets: trace-product derivative equals derivative of
    # the canonical multilinear polynomial, with the chosen factors omitted.
    F=f4
    for n in range(1,4):
        seeds=list(product(range(F.q),repeat=n)); pts=seeds
        for mask in range(1<<n):
            keep=[i for i in range(n) if not ((mask>>i)&1)]
            rem=len(keep);hits=Counter()
            for a in seeds:
                table=[F.trace(F.mul(F.gamma,F.times(x^y for x,y in zip(b,a))))
                       for b in product((0,1),repeat=n)]
                # XOR over Boolean variables differentiated, fixing the rest.
                reduced=[]
                for b in product((0,1),repeat=rem):
                    v=0
                    for x in product((0,1),repeat=n):
                        if tuple(x[i] for i in keep)==b:
                            v^=table[sum(bit<<(n-1-j) for j,bit in enumerate(x))]
                    reduced.append(v)
                for p in pts:
                    ap=tuple(a[i] for i in keep);pp=tuple(p[i] for i in keep)
                    val=F.trace_product(ap,pp)
                    assert val==F.lde(reduced,pp)
                    if val:hits[p]+=1
                    counts['coordinate Hasse jets']+=1
            for p in pts:
                # Number of original seeds with each omitted-factor seed.
                assert hits[p]<=len(F.orbit(tuple(p[i] for i in keep)))*(F.q-1)**rem*F.q**(n-rem)
                counts['jet nonzero probability bounds']+=1
    # Exact large-field and small-field block interpolation upper bounds.
    for F in (f2,f4,f8):
        for n in range(1,8):
            k=F.q-1;blocks=[k]*(n//k)+([n%k] if n%k else [])
            for _ in range(8):
                table=[rng.randrange(2) for _ in range(1<<n)]
                assert block_interpolate(F,table,blocks)==sum(table)%2
                counts['block interpolation']+=1
    # Antipodal re-encoding: one F4 evaluation equals parity of arbitrary original table.
    omega=2
    for n in range(1,5):
        for _ in range(24):
            table=[rng.randrange(2) for _ in range(1<<n)]
            G=[]
            for xz in product((0,1),repeat=2*n):
                x,z=xz[:n],xz[n:]
                idx=sum(b<<(n-1-j) for j,b in enumerate(x))
                G.append(table[idx] if all(a^b==1 for a,b in zip(x,z)) else 0)
            assert f4.lde(G,(omega,)*(2*n))==sum(table)%2
            counts['antipodal re-encodings']+=1
    # Verify exact query cost lower-bound threshold under finite oracle spans
    # for every single query in F4^n when n>=2, and every subset of F2^3.
    for n in (2,3,4):
        for p in product(range(4),repeat=n):
            assert not span_contains(binary_rows(f4,p),(1<<(1<<n))-1)
            counts['single-query span']+=1
    p2=list(product((0,1),repeat=3))
    for mask in range((1<<len(p2))-1):
        rows=[r for i,p in enumerate(p2) if (mask>>i)&1 for r in binary_rows(f2,p)]
        assert not span_contains(rows,255)
        counts['proper Boolean query subsets']+=1
    print('\n'.join(f'{key}: {value}' for key,value in sorted(counts.items())))
    print('TOTAL:',sum(counts.values()),'assertion failures: 0')

if __name__=='__main__':main()
