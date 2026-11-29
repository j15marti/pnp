"""Exact contained-span absorption over GF(2); integer bitmask row encoding."""
from collections import Counter

def tag(rows,x):
    return sum(((r&x).bit_count()&1)<<j for j,r in enumerate(rows))

def coords(rows,B):
    piv={}
    for j,w in enumerate(B):
        a=1<<j
        while w and w.bit_length()-1 in piv:
            r,b=piv[w.bit_length()-1];w^=r;a^=b
        if not w:raise ValueError('dependent basis')
        piv[w.bit_length()-1]=(w,a)
    out=[]
    for w in rows:
        a=0
        while w:
            if w.bit_length()-1 not in piv:return None
            r,b=piv[w.bit_length()-1];w^=r;a^=b
        out.append(a)
    return tuple(out)

def absorb(R,S,B,T):
    """Return None on failed containment; otherwise exact same-basis intersection."""
    D=coords(R,B)
    if D is None:return None
    return frozenset(w for w in T if tag(D,w) in S)

def solve_low(equations):
    piv={}
    for r,b in equations:
        while r:
            p=(r&-r).bit_length()-1
            if p not in piv:piv[p]=(r,b);break
            s,c=piv[p];r^=s;b^=c
        if not r and b:raise ValueError('inconsistent')
    x=0
    for p,(r,b) in sorted(piv.items(),reverse=True):
        if ((r&x).bit_count()&1)!=b:x^=1<<p
    return x

def rank(rows):
    D={}
    for r in rows:
        while r:
            p=(r&-r).bit_length()-1
            if p not in D:D[p]=r;break
            r^=D[p]
    return len(D)

def check(R,S,B,T,H,V):
    """Independent primal section and exact fiber cardinality, no ambient enumeration."""
    k=len(B);h=len(H)
    assert rank(B)==k and rank(list(B)+list(R)+list(H))==k and rank(H)==h
    assert rank(R)==len(R)
    assert all(0<=w<1<<len(R) for w in S)
    assert all(0<=w<1<<k for w in T) and all(0<=w<1<<h for w in V)
    X=[solve_low([(r,int(i==j)) for i,r in enumerate(B)]) for j in range(k)]
    D=[sum(((r&x).bit_count()&1)<<j for j,x in enumerate(X)) for r in R]
    P=[sum(((r&x).bit_count()&1)<<j for j,x in enumerate(X)) for r in H]
    U={w for w in T if tag(D,w) in S}
    assert {tag(P,w) for w in U}==set(V)
    assert len(U)==len(V)*(1<<(k-h))
    return True

if __name__=='__main__':
    for k in (16,32,64,128,256):
        B=tuple(1<<j for j in range(k));T=frozenset([0]+list(B));R=B[:3]
        for unsat in (False,True):
            S=frozenset([3,5,6,7] if unsat else [1,3,5,6])
            U=absorb(R,S,B,T)
            assert len(U)==(0 if unsat else 1) and check(R,S,B,T,B,U)
            print(k,'UNSAT' if unsat else 'SAT',len(T),len(U))
