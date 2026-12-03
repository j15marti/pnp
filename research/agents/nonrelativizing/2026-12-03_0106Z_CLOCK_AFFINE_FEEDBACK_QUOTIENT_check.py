"""Finite exact controls for affine-feedback clock jumps (Python 3, no dependencies).
Brute force period discovery is only a test oracle, not the claimed production algorithm.
"""
from itertools import product
from random import Random

def lin(A,x):
    y=0
    for i,a in enumerate(A):
        if x>>i&1:y^=a
    return y

def comp(A,B):return tuple(lin(A,b) for b in B)
def power(A,h):
    R=tuple(1<<i for i in range(len(A)))
    while h:
        if h&1:R=comp(A,R)
        A=comp(A,A);h>>=1
    return R

def affine_power(A,b,h,x):
    while h:
        if h&1:x=lin(A,x)^b
        b=lin(A,b)^b;A=comp(A,A);h>>=1
    return x

def kernel(A,g):
    n=len(A); states=range(1<<n)
    V={v for v in states if all(g[x]==g[x^v] for x in states)}
    K=set(V)
    for _ in range(n):K={v for v in K if lin(A,v) in K}
    assert all(lin(A,v) in K for v in K)
    assert all(x^y in K for x in K for y in K)
    return K

def jump(A,g,v,b,K,x,H):
    def T(x):return lin(A,x)^b^(v if g[x] else 0)
    def rep(x):return min(x^k for k in K)
    def F(c):return rep(T(c))
    # Floyd: constant number of quotient states, no history table.
    c=rep(x); a=F(c);d=F(F(c))
    while a!=d:a=F(a);d=F(F(d))
    mu=0;a=c
    while a!=d:a=F(a);d=F(d);mu+=1
    lam=1;d=F(a)
    while a!=d:d=F(d);lam+=1
    for _ in range(min(H,mu)):x=T(x)
    if H<=mu:return x
    H-=mu; loops,tail=divmod(H,lam)
    if loops:
        y=x
        for _ in range(lam):y=T(y)
        M=power(A,lam);offset=y^lin(M,x)
        x=affine_power(M,offset,loops,x)
    for _ in range(tail):x=T(x)
    return x

def ring_step(data,phase,T,s):
    # At phase j, physical position i is logical address (i+j) mod 2s.
    m=2*s; mask=(1<<m)-1
    j=phase.bit_length()-1
    logical=((data<<j)|(data>>(m-j)))&mask
    if j<s: wanted=(T[logical>>s]>>j)&1
    else: wanted=(T[logical&((1<<s)-1)]>>(j-s))&1
    base=(data>>1)|((data&1)<<(m-1))
    updated=(data>>1)|(wanted<<(m-1))
    assert (base^updated).bit_count()<=1
    return updated,(phase>>0<<1)&mask | (phase>>(m-1))

def main():
    systems=checks=ring_checks=0
    rng=Random(328)
    cases=[]
    for A in product(range(4),repeat=2):
        for g in product(range(2),repeat=4):
            for v in (1,2,3):cases.append((A,g,v,0))
    for _ in range(200):
        n=rng.randrange(3,7);a=1<<n
        A=tuple(rng.randrange(a) for _ in range(n))
        # Generate control functions with varying dependency dimensions.
        k=rng.randrange(n+1); table=[rng.randrange(2) for _ in range(1<<k)]
        g=tuple(table[x&((1<<k)-1)] for x in range(a))
        cases.append((A,g,rng.randrange(a),rng.randrange(a)))
    for A,g,v,b in cases:
        K=kernel(A,g);n=len(A);systems+=1
        for x in range(1<<n):
            y=x
            for h in range(25):
                if h in (0,1,2,3,7,12,24):
                    assert jump(A,g,v,b,K,x,h)==y,(A,g,v,b,K,x,h)
                    checks+=1
                y=lin(A,y)^b^(v if g[y] else 0)
    for s in (1,2,3):
        maps=product(range(1<<s),repeat=1<<s) if s<=2 else (tuple(rng.randrange(8) for _ in range(8)) for _ in range(200))
        for T in maps:
            for u in range(1<<s):
                data=u<<s;phase=1;expected=u
                for cycle in range(5):
                    for _ in range(2*s):data,phase=ring_step(data,phase,T,s)
                    expected=T[T[expected]]
                    assert phase==1 and data>>s==expected
                    ring_checks+=1
    print(f'{systems=}, {checks=}, {ring_checks=}, discrepancies=0')
if __name__=='__main__':main()
