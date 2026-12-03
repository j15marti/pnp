"""WSC-1 independent exact Walsh-star synthesis checker, standard library only."""
from fractions import Fraction as F
from itertools import product, combinations
from math import prod, comb
from random import Random

def rows(b):
    return list(product((-1,1), repeat=b))

def transform(table,b):
    return {S:sum((v*prod(x[i] for i in S) for x,v in table.items()),F(0))/2**b
            for k in range(0,b+1,2) for S in combinations(range(b),k)}

def synth(table,b):
    residual=transform(table,b)
    stars=[]
    for S in sorted(residual,key=lambda S:(-len(S),S)):
        if len(S)<4 or residual[S]==0:continue
        k=len(S)//2
        top=F((-1)**k*comb(2*k-2,k-1),2**(2*k-2))
        w=abs(residual[S]/top)
        sign=[1]*len(S)
        if residual[S]/top<0:sign[0]=-1
        stars.append((S,w,sign))
        h=transform({x:-w*abs(sum(a*b for a,b in zip(sign,x))) for x in rows(len(S))},len(S))
        for T,c in h.items():residual[tuple(S[j] for j in T)]-=c
        assert residual[S]==0
    return residual[()],{S:c for S,c in residual.items() if len(S)==2},stars

def eval_synth(x,c,pairs,stars):
    return c+sum(w*prod(x[i] for i in S) for S,w in pairs.items())-sum(w*abs(sum(s*x[i] for s,i in zip(sign,S))) for S,w,sign in stars)

def main():
    r=Random(3120541);count=0
    for k in range(1,7):
        n=2*k
        top=sum(-abs(sum(x))*prod(x) for x in rows(n))
        assert F(top,2**n)==F((-1)**k*comb(2*k-2,k-1),2**(2*k-2))
    for b in range(1,9):
        for _ in range(16):
            table={}
            for x in rows(b):
                if x not in table:table[x]=table[tuple(-v for v in x)]=F(r.randint(-100,100),r.randint(1,11))
            c,pairs,stars=synth(table,b)
            assert len(stars)<=max(0,2**(b-1)-1-comb(b,2))
            for x,v in table.items():
                assert eval_synth(x,c,pairs,stars)==v
                count+=1
    print(f'6 top-coefficient identities; {count} exact boundary rows; zero discrepancies')
if __name__=='__main__':main()
