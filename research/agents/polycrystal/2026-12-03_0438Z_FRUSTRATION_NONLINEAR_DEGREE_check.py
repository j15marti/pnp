#!/usr/bin/env python3
"""Exact GF(2) static degree tests. No numerical optimization or SAT solver."""
from itertools import combinations, product
from collections import Counter, defaultdict
from random import Random
from pathlib import Path
import json, sys

def mul(p,q):
    out=set()
    for a in p:
        for b in q:
            out.symmetric_difference_update({a|b})
    return out

def fpoly(clause):
    p={0}
    for l in clause:
        p=mul(p,{1<<(abs(l)-1),0} if l>0 else {1<<(abs(l)-1)})
    return p

def nae(c):
    return fpoly(c)^fpoly(tuple(-l for l in c))

def ranktest(polys,n,d,cert=False):
    masks=[sum(1<<j for j in t) for k in range(d+1) for t in combinations(range(n),k)]
    idx={s:i for i,s in enumerate(masks)}; piv={}; records=[]
    for i,p in enumerate(polys):
        deg=max(s.bit_count() for s in p)
        for k in range(d-deg+1):
            for t in combinations(range(n),k):
                s=sum(1<<j for j in t)
                r=sum(1<<idx[z] for z in mul(p,{s})); h=1<<len(records) if cert else 0
                records.append((i,s))
                while r and r.bit_length()-1 in piv:
                    a,b=piv[r.bit_length()-1];r^=a;h^=b
                if r:piv[r.bit_length()-1]=(r,h)
    r=1;h=0
    while r and r.bit_length()-1 in piv:
        a,b=piv[r.bit_length()-1];r^=a;h^=b
    proof=[records[i] for i in range(len(records)) if h>>i&1] if cert and not r else []
    if proof:
        check=set()
        for i,s in proof:check^=mul(polys[i],{s})
        assert check=={0}
    return len(piv),r==0,proof

def affine_lines(d):
    pts=list(product(range(3),repeat=d));idx={p:i+1 for i,p in enumerate(pts)}
    return sorted({tuple(sorted((i+1,j+1,idx[tuple((-a-b)%3 for a,b in zip(pts[i],pts[j]))]))) for i,j in combinations(range(len(pts)),2)})

def structure(F,n):
    Ts=[frozenset(map(abs,c)) for c in F];assert len(set(Ts))==len(Ts);tset=set(Ts)
    assert all(len(t)==3 for t in Ts)
    pair=Counter(p for t in Ts for p in combinations(sorted(t),2));assert max(pair.values())==1
    by=defaultdict(list)
    for i,c in enumerate(F):
        for l in c:by[abs(l)].append((i,l>0))
    union=set();four=set();same=opp=0
    for v,ls in by.items():
        for (i,s),(j,t) in combinations(ls,2):
            U=Ts[i]|Ts[j];D=Ts[i]^Ts[j];assert len(U)==5 and len(D)==4
            assert U not in union;union.add(U)
            assert D not in four;four.add(D)
            assert not any(frozenset(z) in tset for z in combinations(D,3))
            if s==t:same+=1
            else:opp+=1
    m=len(F);raw=m*(1+n-3+(n-3)*(n-4)//2)
    return dict(n=n,m=m,rows=raw,same_sign_collisions=same,opposite_sign_collisions=opp,predicted_rank=raw-same)

def read_dimacs(p):
    F=[];n=None
    for line in Path(p).read_text().splitlines():
        if line.startswith('p '):n=int(line.split()[2])
        elif line and line[0] not in 'c%':
            a=list(map(int,line.split()));assert a[-1]==0;F.append(tuple(a[:-1]))
    return F,n

def val(p,x):return sum((s&x)==s for s in p)%2

def check_packed_unsat(F,n):
    # Independent direct DPLL with exact unit propagation; not a general polynomial algorithm.
    ix=list(range(len(F)));state=4
    for i in range(len(ix)-1,0,-1):
        state^=(state<<13)&0xffffffff;state^=state>>17;state^=(state<<5)&0xffffffff
        j=state%(i+1);ix[i],ix[j]=ix[j],ix[i]
    def solve(cs):
        nonlocal nodes
        nodes+=1
        while True:
            if any(not c for c in cs):return False
            if not cs:return True
            u=next((c[0] for c in cs if len(c)==1),None)
            if u is None:break
            cs=[tuple(x for x in c if x!=-u) for c in cs if u not in c]
        v=Counter(abs(x) for c in cs for x in c).most_common(1)[0][0]
        for u in (v,-v):
            if solve([tuple(x for x in c if x!=-u) for c in cs if u not in c]):return True
        return False
    for k in range(3):
        nodes=0;assert not solve([F[i] for i in ix[k::3]])
        print('independent disjoint-group UNSAT replay',k,'nodes',nodes)

def main():
    rng=Random(20261203);checks=0
    # Gauge g=0, so the second NAE violation polynomial is u(1+c).
    for signs in product((-1,1),repeat=3):
        a,b,c=[s*(i+1) for i,s in enumerate(signs)];p1=nae((a,b,4));p2=mul({8},fpoly((c,)))
        ab=fpoly((a,b));f=fpoly((a,b,c))
        A=fpoly((-a,));B=fpoly((-b,));q={0}^A^B
        assert mul(fpoly((c,)),p1)^mul(q,p2)==f
        for x in range(8):
            X=x|(val(ab,x)<<3);assert val(p1,X)==0 and val(p2,X)==val(f,x);checks+=1
    print('local gauge lift/substitution assignments',checks)
    L=affine_lines(2)
    for _ in range(100):
        F=[tuple(x*rng.choice((-1,1)) for x in c) for c in L];v=structure(F,9)
        rank,hit,_=ranktest([fpoly(c) for c in F],9,5)
        assert rank==v['predicted_rank'] and not hit
    print('AG(2,3) signed systems: 100 exact static rank comparisons, zero refutations at D=5')
    Fano=[(a,b,a^b) for a,b in combinations(range(1,8),2) if b<a^b];P=[nae(c) for c in Fano]
    for d in range(2,6):
        rank,hit,proof=ranktest(P,7,d,True)
        print('Fano',d,rank,hit,len(proof));assert hit==(d==5)
    energies=[sum(val(p,x) for p in P) for x in range(128)];assert min(energies)==1
    print('Fano exact minimum',min(energies),'certificate',proof)
    if len(sys.argv)>1:
        F,n=read_dimacs(sys.argv[1])
        # The no-Pasch and linearity checks are independent of vertex numbering.
        print('input benchmark',json.dumps(structure(F,n),sort_keys=True))
        if (n,len(F))==(81,1080):check_packed_unsat(F,n)
if __name__=='__main__':main()
