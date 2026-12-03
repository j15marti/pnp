#!/usr/bin/env python3
"""Exact multilinear GF(2) polynomial calculus closure; no SAT solver."""
from itertools import combinations, product
from random import Random
from collections import Counter
from pathlib import Path
import hashlib

def poly_mul(a,b):
    r=set()
    for x in a:
        for y in b:r.symmetric_difference_update({x|y})
    return r

def clause(c):
    p={0}
    for l in c:
        bit=1<<(abs(l)-1)
        p=poly_mul(p,{0,bit} if l>0 else {bit})
    return p

def nae(c):return clause(c)^clause(tuple(-x for x in c))

def basis_add(b,r):
    while r:
        k=r.bit_length()-1
        if k not in b:b[k]=r;return True
        r^=b[k]
    return False

def degree_closure(ps,n,D):
    masks=[sum(1<<i for i in t) for d in range(D+1) for t in combinations(range(n),d)]
    ix={s:i for i,s in enumerate(masks)}
    def enc(p):return sum(1<<ix[s] for s in p)
    b={}
    for p in ps:
        d=max(s.bit_count() for s in p)
        for k in range(D-d+1):
            for t in combinations(range(n),k):basis_add(b,enc(poly_mul(p,{sum(1<<i for i in t)})))
    static=len(b);static_ref=0 in b;rounds=0
    # A variable multiplication is admissible iff all degree-D terms
    # missing that variable cancel. Compute the exact kernel on the span,
    # NOT just the admissible individual basis rows.
    bad=[];moves=[]
    for j in range(n):
        bit=1<<j
        bad.append(sum(1<<i for i,s in enumerate(masks) if s.bit_count()==D and not s&bit))
        moves.append([1<<ix[s|bit] if s|bit in ix else 0 for s in masks])
    while 0 not in b:
        old=len(b);rounds+=1
        for j in range(n):
            proj={}
            for r in list(b.values()):
                z=r&bad[j]
                while z:
                    k=z.bit_length()-1
                    if k not in proj:proj[k]=r;break
                    r^=proj[k];z=r&bad[j]
                if z:continue
                v=0
                while r:
                    l=r&-r;i=l.bit_length()-1;r^=l
                    assert moves[j][i];v^=moves[j][i]
                basis_add(b,v)
        if len(b)==old:break
    return static,static_ref,len(b),0 in b,rounds

def girth5(F):
    S=[set(map(abs,c)) for c in F];m=len(S)
    adj=[{} for _ in S]
    for i,j in combinations(range(m),2):
        z=S[i]&S[j]
        if len(z)>1:return False
        if z:adj[i][j]=adj[j][i]=next(iter(z))
    def dfs(start,v,path,labels):
        for w,label in adj[v].items():
            if label in labels:continue
            if w==start and len(path)>=3:return False
            if w not in path and len(path)<4 and not dfs(start,w,path+[w],labels|{label}):return False
        return True
    return all(dfs(i,i,[i],set()) for i in range(m))

def predicted(F,n):
    m=len(F);same=opp=0
    for A,B in combinations(F,2):
        a=set(A);b=set(B)
        if a&b:same+=1
        if a&{-l for l in b}:opp+=1
    # Original static rows minus same-sign collisions; each opposite
    # collision supplies one width-4 resolvent. n-5 further external
    # multipliers (not its parent pivot) have new leading monomials.
    return m*(1+n-3+(n-3)*(n-4)//2)-same,opp*max(0,n-5)

def affine_lines(d):
    pts=list(product(range(3),repeat=d));idx={p:i+1 for i,p in enumerate(pts)}
    return sorted({tuple(sorted((i+1,j+1,idx[tuple((-a-b)%3 for a,b in zip(pts[i],pts[j]))]))) for i,j in combinations(range(len(pts)),2)})

def main():
    rng=Random(20261203)
    F=[(1,2,3),(-3,4,5),(6,7,8)]
    print('strict degree-5 example:',degree_closure([clause(c) for c in F],8,5),'predicted:',predicted(F,8))
    assert degree_closure([clause(c) for c in F],8,5)[:4]==(48,False,51,False)
    checks=0;strict=0
    for i in range(60):
        n=9;F=[];Ts=list(combinations(range(1,n+1),3));rng.shuffle(Ts)
        for t in Ts:
            c=tuple(x*rng.choice((-1,1)) for x in t)
            if girth5(F+[c]):F.append(c)
            if len(F)>=rng.randrange(3,6):break
        assert girth5(F)
        s,ss,d,ds,_=degree_closure([clause(c) for c in F],n,5)
        p,delta=predicted(F,n)
        assert (s,ss,d,ds)==(p,False,p+delta,False),(F,s,ss,d,ds,p,delta)
        strict+=d>s;checks+=1
    print('girth>=5 comparisons:',checks,'strict extensions:',strict)
    hist=Counter();hits=0
    for i in range(30):
        F=[tuple(x*rng.choice((-1,1)) for x in t) for t in affine_lines(2)]
        p=[clause(c) for c in F]
        s,ss,d,ds,_=degree_closure(p,9,4)
        assert (s,ss,d,ds)==(84,False,84,False)
        s,ss,d,ds,_=degree_closure(p,9,5)
        assert not ss and not ds
        hist[d-s]+=1
        hits+=any(all(any(bool(x>>(abs(l)-1)&1)==(l>0) for l in c) for c in F) for x in range(512))
    print('affine-plane degree4 stable / degree5 rank increases:',sorted(hist.items()),'SAT controls:',hits)
    Fano=[(1,2,3),(1,4,5),(1,6,7),(2,4,6),(2,5,7),(3,4,7),(3,5,6)]
    for D in range(2,6): print('Fano D',D,degree_closure([nae(c) for c in Fano],7,D))
    # One connected unsatisfiable implication chain in Boolean gauge.
    # Units and binary clauses are obtained as exact CNF projections.
    for n in (4,8,16):
        F=[(1,),(-n,)]+[(-j,j+1) for j in range(1,n)]
        v=degree_closure([clause(c) for c in F],n,2)
        assert v[3] and (n==4 or not v[1]);print('implication chain',n,v)
    p=Path(__file__).with_name('linear_cnf_81_seed1.cnf')
    if p.exists():
        F=[tuple(map(int,l.split()[:-1])) for l in p.read_text().splitlines() if l and l[0] not in 'cp%']
        cnt=Counter(t for c in F for t in combinations(sorted(map(abs,c)),2))
        assert max(cnt.values())==1
        print('81-variable source SHA256',hashlib.sha256(p.read_bytes()).hexdigest(),'degree4 exact theorem rank',len(F)*(1+81-3))
if __name__=='__main__':main()
