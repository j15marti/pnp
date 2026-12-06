#!/usr/bin/env python3
"""Check M49-CAC: chronological affine and reachable-pattern cut compilers.
Small circuits only; truth tables for acquisition are deliberate test oracles.
No external dependencies. GF(256), modulus x^8+x^4+x^3+x+1.
"""
import random, itertools
from collections import Counter
R=random.Random(490611)
N=Counter()

def mul(a,b):
    v=0
    while b:
        if b&1:v^=a
        b>>=1;a<<=1
        if a&256:a^=0x11b
    return v
M=[[mul(i,j) for j in range(256)] for i in range(256)]

def simulate(n,gates,x,cut=None):
    v=[1,*x]; checks={}
    for j,(op,i,k) in enumerate(gates,n+1):
        y=v[i]^v[k] if op=='X' else M[v[i]][v[k]]
        if cut is not None and j in cut: checks[j]=y^cut[j];y=cut[j]
        v.append(y)
    return v[-1],v,checks

def acquire(n,gates,C):
    rows=[simulate(n,gates,x)[1] for x in itertools.product((0,1),repeat=n)]
    basis={}; piv=[]; relations={}
    for j in [*range(n+1),*C]:
        col=sum(row[j]<<i for i,row in enumerate(rows));comb=1<<j
        while col:
            k=col.bit_length()-1
            if k not in basis: basis[k]=(col,comb);break
            b,c=basis[k];col^=b;comb^=c
        if col:
            if j in C:piv.append(j)
        else:
            assert j in C
            relations[j]=[i for i in range(j) if (comb>>i)&1]
    patterns=sorted(set(tuple(row[j] for j in C) for row in rows))
    return piv,relations,patterns

def compile_aff(n,gates,C,piv,rel,z):
    out=0;valid=0
    for p in itertools.product((0,1),repeat=len(piv)):
        guesses=dict(zip(piv,p));v=[1,*z];weight=1
        for j,(op,i,k) in enumerate(gates,n+1):
            y=v[i]^v[k] if op=='X' else M[v[i]][v[k]]
            if j in guesses:
                weight=M[weight][1^guesses[j]^y];y=guesses[j]
            elif j in rel:
                y=0
                for h in rel[j]:y^=v[h]
            v.append(y)
        out^=M[weight][v[-1]];valid+=weight==1
    return out,valid

def branching_positions(patterns):
    choices={}
    for p in patterns:
        for j,b in enumerate(p): choices.setdefault(p[:j],set()).add(b)
    return {p:[j for j in range(len(p)) if len(choices[p[:j]])==2] for p in patterns}

def compile_reach(n,gates,C,patterns,branch,z):
    out=0;valid=0
    for p in patterns:
        o,_,checks=simulate(n,gates,z,dict(zip(C,p)));weight=1
        for j in branch[p]: weight=M[weight][1^checks[C[j]]]
        out^=M[weight][o];valid+=weight==1
    return out,valid

def degrees(n,gates,C,rel=None):
    dep=[0,*([0]*n)];checks={}
    # depth, not degree: a field input has degree 1, so depth 0 upper bound 1.
    for j,(op,i,k) in enumerate(gates,n+1):
        d=max(dep[i],dep[k])+(op=='A')
        if j in C:
            checks[j]=d;d=0
        dep.append(d)
    return dep[-1],checks

def test(n,gates,C,line=True):
    piv,rel,patterns=acquire(n,gates,C); branch=branching_positions(patterns)
    d,checks=degrees(n,gates,C)
    Da=2**d+sum(2**checks[j] for j in piv)
    Dr=2**d+max(sum(2**checks[C[j]] for j in branch[p]) for p in patterns)
    for x in itertools.product((0,1),repeat=n):
        y=simulate(n,gates,x)[0]
        assert compile_aff(n,gates,C,piv,rel,x)==(y,1)
        assert compile_reach(n,gates,C,patterns,branch,x)==(y,1)
        N['Boolean agreement and unique selector']+=2
    for compiler,D in [(lambda z:compile_aff(n,gates,C,piv,rel,z)[0],Da),(lambda z:compile_reach(n,gates,C,patterns,branch,z)[0],Dr)]:
        if line and D<=254:
            a=[R.randrange(256) for _ in range(n)];x=[R.randrange(256) for _ in range(n)]
            val=0
            for t in range(256):val^=compiler([u^M[t][v] for u,v in zip(a,x)])
            assert val==0
            N['GF256 full line identity']+=1
    return len(piv),len(patterns),max(map(len,branch.values())),Da,Dr

for _ in range(200):
    n=4;g=[]
    for j in range(n+1,n+10):g.append((R.choice('AX'),R.randrange(j),R.randrange(j)))
    C=[j for j in range(n+1,n+10) if g[j-n-1][0]=='A' and R.random()<.7]
    test(n,g,C,line=_<40)
# AND chain. Every prefix AND is independent modulo affine inputs; only n patterns.
for n in range(2,10):
    g=[]
    prev=1
    for i in range(2,n+1):g.append(('A',prev,i));prev=n+len(g)
    C=list(range(n+1,n+len(g)+1))
    r,H,beta,Da,Dr=test(n,g,C,line=n<=6)
    assert (r,H,beta)==(n-1,n,n-1)
    N['chain rank/pattern/frontier']+=1
# Unsound pivot-only checking without replacing dependent cut values:
# g1=x1*x2, g2=g1*1 (=g1), g3=g2*x3, out=g3. Guess g1,g2 wrong only g2.
g=[('A',1,2),('A',4,0),('A',5,3)]
y,_,c=simulate(3,g,(1,1,1),{4:1,5:0,6:0})
assert c[4]==0 and c[6]==0 and c[5]==1 and y==0
assert simulate(3,g,(1,1,1))[0]==1
N['unsafe skipped-check counterexample']+=1
# A reachable guess can still violate a dependent gate relation involving x.
g=[('A',1,2),('X',5,3),('A',6,0),('A',7,4)]
C=[5,7,8];piv,rel,patterns=acquire(4,g,C)
assert piv==[5,8] and 7 in rel and (1,1,1) in patterns
out,_,ch=simulate(4,g,(1,1,1,1),dict(zip(C,(1,1,1))))
assert out==1 and ch[5]==ch[8]==0 and ch[7]==1
assert simulate(4,g,(1,1,1,1))[0]==0
N['reachable guess unsafe skipped-check counterexample']+=1
print(dict(N));print('total',sum(N.values()))
