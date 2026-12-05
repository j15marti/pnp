"""Finite semantic test for exact linear-interface Fourier merge; not a timing benchmark."""
import random
from itertools import product


def span(bs):
    out={0}
    for b in bs: out |= {x^b for x in out}
    return out

def extend(bs, vs):
    bs=list(bs); s=span(bs)
    for v in sorted(vs):
        if v not in s:
            bs.append(v); s |= {x^v for x in s}
    return bs

def basis(vs): return extend([],vs)

def dot(x,y): return (x&y).bit_count()&1

def label(x,bs): return sum(dot(x,b)<<i for i,b in enumerate(bs))

def xor_sum(mask,bs):
    z=0
    for i,b in enumerate(bs):
        if mask>>i&1: z^=b
    return z

def fwht(a):
    a=list(a); h=1
    while h<len(a):
        for i in range(0,len(a),2*h):
            for j in range(i,i+h):
                x,y=a[j],a[j+h]; a[j]=x+y; a[j+h]=x-y
        h*=2
    return a

def conv(a,b):
    z=fwht([x*y for x,y in zip(fwht(a),fwht(b))]); n=len(a)
    assert all(x%n==0 for x in z)
    return [x//n for x in z]

def check(rng,d):
    A=span([rng.randrange(1<<d) for _ in range(rng.randrange(d+1))]); B=span([rng.randrange(1<<d) for _ in range(rng.randrange(d+1))]); C=A&B
    P=span([rng.choice(sorted({a^b for a in A for b in B})) for _ in range(rng.randrange(d+1))]);
    C0=basis(P&C); cb=extend(C0,C); ca=len(cb); dd=len(C0)
    # P first includes P∩A and P∩B, then diagonal directions.
    pa=extend(C0,P&A)[dd:]; pb=extend(C0,P&B)[dd:];
    pbase=C0+pa+pb; diag=extend(pbase,P)[len(pbase):]
    xa=[]; xb=[]
    for z in diag:
        x=next(a for a in sorted(A) if a^z in B); xa.append(x); xb.append(x^z)
    ab=extend(cb+pa+xa,A); bb=extend(cb+pb+xb,B); pp=pbase+diag
    assert len(span(ab))==1<<len(ab) and span(ab)==A
    assert len(span(bb))==1<<len(bb) and span(bb)==B
    assert len(span(pp))==1<<len(pp) and span(pp)==P
    u,v,z=len(pa),len(pb),len(diag); w=max(len(ab),len(bb),len(pp))
    assert 2*(ca+u+v+z)<=3*w
    L=[rng.randrange(2) for _ in range(1<<len(ab))]; R=[rng.randrange(2) for _ in range(1<<len(bb))]
    lp=[0]*(1<<(ca+u+z)); rp=[0]*(1<<(ca+v+z))
    for i,bit in enumerate(L): lp[i%len(lp)]|=bit
    for i,bit in enumerate(R): rp[i%len(rp)]|=bit
    out=[0]*(1<<len(pp)); calls=0
    for c,a,b in product(range(1<<ca),range(1<<u),range(1<<v)):
        ll=[lp[c|(a<<ca)|(x<<(ca+u))] for x in range(1<<z)]
        rr=[rp[c|(b<<ca)|(y<<(ca+v))] for y in range(1<<z)]
        vals=conv(ll,rr); calls+=1
        for t,count in enumerate(vals):
            ix=(c&((1<<dd)-1))|(a<<dd)|(b<<(dd+u))|(t<<(dd+u+v))
            out[ix]|=int(count>0)
    # Independent spectral matrix contraction (ordinary exact matmul here).
    spectral=[0]*len(out)
    for c0 in range(1<<dd):
        for a,b in product(range(1<<u),range(1<<v)):
            f=[0]*(1<<z)
            for cp in range(1<<(ca-dd)):
                c=c0|(cp<<dd)
                ll=fwht([lp[c|(a<<ca)|(x<<(ca+u))] for x in range(1<<z)])
                rr=fwht([rp[c|(b<<ca)|(y<<(ca+v))] for y in range(1<<z)])
                for j in range(1<<z): f[j]+=ll[j]*rr[j]
            values=fwht(f)
            assert all(x%(1<<z)==0 and x>=0 for x in values)
            for t,value in enumerate(values): spectral[c0|(a<<dd)|(b<<(dd+u))|(t<<(dd+u+v))]=int(value>0)
    assert spectral==out
    expected=[0]*len(out)
    for x in range(1<<d): expected[label(x,pp)]|=L[label(x,ab)]&R[label(x,bb)]
    assert out==expected
    return len(out),calls,z

if __name__=='__main__':
    rng=random.Random(20261204); n=entries=calls=nonzero=0
    for d in range(1,9):
        for _ in range(250):
            e,c,z=check(rng,d); n+=1; entries+=e; calls+=c; nonzero+=bool(z)
    print(f'{n} random triples, {entries} output entries, {calls} convolutions, {nonzero} nonzero diagonal cases; zero failures')
