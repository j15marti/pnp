#!/usr/bin/env python3
"""Finite controls for range-preserving degree frontier and trace/Add bypass."""
from itertools import product
from collections import defaultdict

checks=0
def check(x):
    global checks
    assert x
    checks+=1

def red(a,k):
    return 0 if not a else 1+(a-1)%(k-1)
def rotate(a,k,q):
    return 0 if not a else 1+(k*a-1)%(q-1)
def orbit(a,k,e):
    q=k**e
    out=[]
    for _ in range(e):
        out.append(a)
        a=tuple(rotate(x,k,q) for x in a)
    return out

def frontier(k,e,d):
    q=k**e
    best={}
    for b in product(range(q),repeat=d):
        a=tuple(red(x,k) for x in b)
        deg=max(map(sum,orbit(b,k,e)))
        best[a]=min(deg,best.get(a,d*q))
        check(e*(k-1)*deg >= (q-1)*sum(a))
    for a,deg in best.items():
        check((deg<q-1)==(sum(a)<e*(k-1)))
        if sum(a)%(e*(k-1))==0:
            check(deg*e*(k-1)==sum(a)*(q-1))
    return len(best)

# Polynomial-basis binary finite fields; mod includes leading term.
class GF:
    def __init__(self,e,mod): self.e=e; self.q=1<<e; self.mod=mod
    def mul(self,a,b):
        z=0
        while b:
            if b&1: z^=a
            b>>=1; a<<=1
            if a&self.q: a^=self.mod
        return z
    def pow(self,a,n):
        z=1
        while n:
            if n&1:z=self.mul(z,a)
            a=self.mul(a,a);n>>=1
        return z
    def trace(self,x,k,e):
        z=0
        for _ in range(e):
            z^=x; x=self.pow(x,k)
        return z
    def mon(self,point,exps):
        z=1
        for x,n in zip(point,exps):z=self.mul(z,self.pow(x,n))
        return z

def trace_controls(g,k,e,d):
    q=g.q
    S=[x for x in range(q) if g.pow(x,k)==x]
    check(len(S)==k)
    c=next(x for x in range(q) if g.trace(x,k,e)==1)
    rho=lambda x:g.trace(g.mul(c,x),k,e)
    for x in range(q):
        check(rho(x) in S)
        if x in S:check(rho(x)==x)
        for y in range(q):check(rho(x^y)==rho(x)^rho(y))
    # Trace orbit construction for each admissible grid monomial.
    for a in product(range(k),repeat=d):
        if sum(a)>=e*(k-1): continue
        loads=[0]*e; beta=[]
        for ai in a:
            bi=0
            for _ in range(ai):
                j=next(j for j in range(e) if loads[j]<k-1)
                loads[j]+=1; bi+=k**j
            beta.append(bi)
        check(max(map(sum,orbit(tuple(beta),k,e)))<q-1)
        for v in product(S,repeat=d):check(rho(g.mon(v,beta))==g.mon(v,a))
    # All low-degree monomials, every point and direction.
    pts=list(product(range(q),repeat=d))
    for a in product(range(q),repeat=d):
        if sum(a)>=q-1:continue
        vals={v:g.mon(v,a) for v in pts}
        for v in pts:
            for direction in pts:
                total=0; projected=0
                for lam in range(1,q):
                    u=tuple(x^g.mul(lam,y) for x,y in zip(v,direction))
                    total^=vals[u];projected^=rho(vals[u])
                check(total==vals[v]);check(projected==rho(vals[v]))
    return c

def allowed(beta,q):
    # Nonempty subset of binary digits with sum 0 mod q-1 is forbidden.
    m=q-1; seen=set()
    for x in beta:
        for j in range(q.bit_length()-1):
            if x>>j&1:
                w=(1<<j)%m
                seen |= {w}|{(v+w)%m for v in seen}
                if 0 in seen:return False
    return True

def line_frontier(q,d):
    best=set()
    for b in product(range(q),repeat=d):
        if allowed(b,q):
            support=sum(x>0 for x in b)
            check(support<q-1)
            best.add(tuple(int(x>0) for x in b))
    for a in product(range(2),repeat=d):
        check((a in best)==(sum(a)<q-1))
    # Direct check of every possible choice of one binary digit per q-1 variables.
    e=q.bit_length()-1
    if q<=8:
        for b in product([1<<j for j in range(e)],repeat=q-1):check(not allowed(b,q))
    return len(best)

if __name__=='__main__':
    for k,e,d in [(2,1,4),(2,2,5),(2,3,4),(2,4,3),(3,2,3),(4,2,3),(3,3,2)]:
        print('frontier',k,e,d,frontier(k,e,d))
    for g,k,e,d in [(GF(2,0b111),2,2,2),(GF(3,0b1011),2,3,2),(GF(4,0b10011),4,2,1)]:
        print('trace/add',g.q,k,e,d,trace_controls(g,k,e,d))
    # AND_2 in F4 has no Boolean-valued extension of degree <3;
    # trace postprojection of xy has degree 4 and satisfies Add.
    g=GF(2,0b111);c=2
    check(g.trace(c,2,2)==1)
    check(max(map(sum,orbit((1,1),2,2)))==4)
    for q,d in [(2,5),(4,6),(8,5),(16,3)]:
        print('line frontier',q,d,line_frontier(q,d))
    print('assertions',checks)
