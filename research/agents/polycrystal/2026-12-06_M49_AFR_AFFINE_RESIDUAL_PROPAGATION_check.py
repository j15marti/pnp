#!/usr/bin/env python3
"""Finite regression tests for M49-AFR (not a proof or SAT benchmark)."""
import itertools, random
from collections import Counter
from math import sqrt

def dot(a,b): return (a&b).bit_count()&1

def basis(vs):
    piv={}
    for x in vs:
        while x:
            j=x.bit_length()-1
            if j in piv:x^=piv[j]
            else:piv[j]=x;break
    return list(piv.values())

def coords(v,bs):
    # small exhaustive independent-basis decoder, for tests only
    for mask in range(1<<len(bs)):
        if lin(bs,mask)==v:return mask
    raise AssertionError('not spanned')

def lin(cols,x):
    y=0
    for i,c in enumerate(cols):
        if x>>i&1:y^=c
    return y

def derive(f,n):
    P=[d for d in range(1<<n) if all((f[x^d]^f[x])==(f[d]^f[0]) for x in range(1<<n))]
    B=basis(P); p=len(B)
    assert len(P)==1<<p
    for i in range(n):
        if len(basis(B+[1<<i]))>len(B):B.append(1<<i)
    k=n-p
    Acols=[];Qcols=[]
    for i in range(n):
        z=coords(1<<i,B)
        Acols.append(f[lin(B[:p],z&((1<<p)-1))]^f[0])
        Qcols.append(z>>p)
    G=[f[lin(B[p:],z)] for z in range(1<<k)]
    return k,Acols,Qcols,G

def quadratic(n,x): return sum(((x>>i)&1)*((x>>(i+1))&1) for i in range(0,n,2))&1

def main():
    cnt=Counter();rng=random.Random(4919)
    for n,m in [(1,1),(2,1),(3,1),(2,2)]:
        for f in itertools.product(range(1<<m),repeat=1<<n):
            k,A,Q,G=derive(f,n)
            signatures={tuple(f[x^y]^f[x] for y in range(1<<n)) for x in range(1<<n)}
            assert len(signatures)==1<<k;cnt['exact message classes']+=1
            for x in range(1<<n):
                assert f[x]==lin(A,x)^G[lin(Q,x)];cnt['affine residual agreement']+=1
                for a in range(1<<n):
                    y=x^a
                    assert f[a]==lin(A,x)^lin(A,y)^G[lin(Q,y)^lin(Q,x)];cnt['one-view mask identities']+=1
    # vector-valued full binary trees; each node chosen from arbitrary small tables
    for case in range(400):
        h=rng.randrange(1,5);m=rng.randrange(1,3);N=(1<<(h+1))-1
        leaves={v:rng.randrange(1<<m) for v in range(1<<h,N+1)}
        fs={v:[rng.randrange(1<<m) for _ in range(1<<(2*m))] for v in range(1,1<<h)}
        # half the tables built from low nonlinear rank, including affine maps
        for v in fs:
            if rng.randrange(2)==0:
                ac=[rng.randrange(1<<m) for _ in range(2*m)];k0=rng.randrange(3)
                qc=[rng.randrange(1<<k0) for _ in range(2*m)];g=[rng.randrange(1<<m) for _ in range(1<<k0)]
                fs[v]=[lin(ac,x)^g[lin(qc,x)] for x in range(1<<(2*m))]
        D={v:derive(f,2*m) for v,f in fs.items()}
        def ordinary(v):
            if v in leaves:return leaves[v]
            return fs[v][ordinary(2*v)|(ordinary(2*v+1)<<m)]
        sy={};root=0;emissions=0
        def emit(v,z):
            nonlocal root,emissions
            emissions+=1
            while v>1:
                parent=v//2;_,A,Q,_=D[parent];offset=(v%2)*m
                sy[parent]^=lin(Q[offset:offset+m],z)
                z=lin(A[offset:offset+m],z);v=parent
            root^=z
        def visit(v):
            if v in leaves:emit(v,leaves[v]);return
            sy[v]=0;visit(2*v);visit(2*v+1)
            k,A,Q,G=D[v]
            assert sy[v]==lin(Q,ordinary(2*v)|(ordinary(2*v+1)<<m));cnt['native syndrome checks']+=1
            z=G[sy.pop(v)];emit(v,z)
        visit(1)
        assert root==ordinary(1) and emissions==N and not sy;cnt['single-visit trees']+=1
    for n in (2,4,6):
        f=[quadratic(n,x) for x in range(1<<n)]
        k,*_=derive(f,n);assert k==n
        for a in range(1<<n):
            for b in range(1<<n):
                cross=0
                for i in range(0,n,2):cross^=((a>>i)&1)*((b>>(i+1))&1)^((a>>(i+1))&1)*((b>>i)&1)
                assert f[a^b]==f[a]^f[b]^cross;cnt['one affine-reply bypass']+=1
        # arbitrary nonlinear message and output correction, exact orthogonality bound
        for j in range(100):
            s=rng.randrange(n+1);K=1<<s;msg=[rng.randrange(K) for _ in f];c=[rng.randrange(2) for _ in f]
            signed=sum(abs(sum((-1)**(f[x^y]^c[x]) for x in range(1<<n) if msg[x]==a)) for a in range(K) for y in range(1<<n))/(1<<2*n)
            assert signed<=sqrt(K/(1<<n))+1e-12;cnt['bent noisy mask bound']+=1
    print(dict(cnt));print('TOTAL',sum(cnt.values()),'assertion failures 0')
if __name__=='__main__':main()
