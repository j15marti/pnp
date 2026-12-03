#!/usr/bin/env python3
"""Exact finite checks for rank-reset compiler. Exhaustive mismatch search
stands in for the paid SAT search; this is not a SAT solver benchmark."""
from itertools import product
from random import Random


def inv(a):
    n = len(a)
    if not n:
        return []
    rows = [sum(v << j for j,v in enumerate(row)) | (1 << (n+i)) for i,row in enumerate(a)]
    for j in range(n):
        p = next((i for i in range(j,n) if (rows[i] >> j)&1),None)
        if p is None:
            raise ValueError('singular')
        rows[j],rows[p]=rows[p],rows[j]
        for i in range(n):
            if i!=j and ((rows[i]>>j)&1): rows[i]^=rows[j]
    return [[(v>>(n+j))&1 for j in range(n)] for v in rows]


def mul(v,a):
    return [sum(x*y for x,y in zip(v,col))%2 for col in zip(*a)]


def cross(table,n,j,cap=None):
    rows,cols=[],[]
    nx,ny=1<<j,1<<(n-j)
    f=lambda x,y:table[x*ny+y]
    while True:
        a=[[f(x,y) for y in cols] for x in rows]
        ai=inv(a)
        def predict(x,y):
            u=mul([f(x,c) for c in cols],ai)
            return sum(z*f(r,y) for z,r in zip(u,rows))%2
        bad=next(((x,y) for x in range(nx) for y in range(ny) if f(x,y)!=predict(x,y)),None)
        if bad is None: return rows,cols,ai,True
        x,y=bad
        assert x not in rows and y not in cols
        rows.append(x);cols.append(y)
        if cap is not None and len(rows)>cap:
            ai=inv([[f(x,y) for y in cols] for x in rows])
            return rows,cols,ai,False


def rank(table,n,j):
    ny=1<<(n-j);basis={}
    for x in range(1<<j):
        row=sum(table[x*ny+y]<<y for y in range(ny))
        while row:
            p=row.bit_length()-1
            if p in basis:row^=basis[p]
            else:basis[p]=row;break
    return len(basis)


def train(table,n,cs):
    if not any(table):return None
    gs=[]
    for j in range(1,n+1):
        p=cs[j-1][0]; _,c,ai,_=cs[j]
        ny=1<<(n-j)
        gs.append([ [mul([table[(2*x+b)*ny+y] for y in c],ai) for x in p] for b in (0,1)])
    return gs


def teval(gs,x,n):
    if gs is None:return 0
    v=[1]
    for j,g in enumerate(gs):v=mul(v,g[(x>>(n-1-j))&1])
    return v[0]


def eliminate(t,n,j,universal):
    u=[b^int(universal) for b in t];_,c,_,ok=cross(u,n,j);assert ok
    ny=1<<(n-j)
    return [int(any(u[x*ny+y] for y in c))^int(universal) for x in range(1<<j)]


def check(t,n,counts):
    counts['tables']+=1
    cs=[]
    for j in range(n+1):
        c=cross(t,n,j);r=rank(t,n,j);assert len(c[0])==r and c[3];cs.append(c);counts['rank comparisons']+=1
        if r:
            bad=cross(t,n,j,r-1);assert not bad[3] and len(bad[0])==r;counts['cap witnesses']+=1
        ny=1<<(n-j)
        for a in (False,True):
            actual=eliminate(t,n,j,a)
            expected=[int((all if a else any)(t[x*ny:(x+1)*ny])) for x in range(1<<j)]
            assert actual==expected;counts['quantified row comparisons']+=len(expected)
    gs=train(t,n,cs)
    for x,b in enumerate(t):assert teval(gs,x,n)==b;counts['train entries']+=1


def main():
    counts={k:0 for k in ['tables','rank comparisons','cap witnesses','quantified row comparisons','train entries','selector ranks','selector residual ranks']}
    for n in range(1,4):
        for t in product((0,1),repeat=1<<n):check(t,n,counts)
    rng=Random(20261203)
    for n in range(4,9):
        for _ in range(16):check([rng.randrange(2) for _ in range(1<<n)],n,counts)
    for m in (2,4,8):
        zbits=m.bit_length()-1;n=2*m+zbits
        # Materialize the small controls only; for m=8 this is 524288 bits.
        t=[((x>>(m-1-z))^(y>>(m-1-z)))&1 for x in range(1<<m) for y in range(1<<m) for z in range(m)]
        for j in range(n+1):assert rank(t,n,j)<=2*m;counts['selector ranks']+=1
        r=[int(x!=y) for x in range(1<<m) for y in range(1<<m)]
        for x in range(1<<(2*m)):assert int(any(t[x*m:(x+1)*m]))==r[x]
        assert rank(r,2*m,m)==1<<m and rank([1^b for b in r],2*m,m)==1<<m
        counts['selector residual ranks']+=2
    print(counts);print('All assertions passed.')


if __name__=='__main__':main()
