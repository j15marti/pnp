#!/usr/bin/env python3
"""Exact GF(2) parity certificates; no SAT/SDP oracle. Python standard library."""
import argparse
import itertools as it
import random
from collections import Counter
from pathlib import Path

class Ring:
    def __init__(self):
        self.index = {(): 0}
    def bit(self, monomial):
        key = tuple(sorted(set(monomial)))
        if key not in self.index:
            self.index[key] = len(self.index)
        return 1 << self.index[key]
    def nae(self, clause):
        v = list(map(abs, clause)); s = [int(x < 0) for x in clause]
        assert len(set(v)) == 3
        p = int(s[0] == s[1] == s[2])
        for i in range(3):
            if 1 ^ s[(i+1)%3] ^ s[(i+2)%3]:
                p ^= self.bit((v[i],))
        for i,j in it.combinations(v,2):
            p ^= self.bit((i,j))
        return p
    def or_violation(self, clause):
        # Product of (1 + literal bit), with x_i^2 = x_i.
        terms = {()}
        for lit in clause:
            nxt = set()
            for t in terms:
                for z in ([t,tuple(sorted(set(t+(abs(lit),))))] if lit>0 else [tuple(sorted(set(t+(abs(lit),))))]):
                    if z in nxt: nxt.remove(z)
                    else: nxt.add(z)
            terms = nxt
        return sum(self.bit(t) for t in terms)
    def value(self, p, x):
        return sum(bool(p>>i&1) and all(x>>(v-1)&1 for v in t) for t,i in self.index.items())%2
    def allowed(self, boundary):
        return sum(1<<i for t,i in self.index.items() if set(t)<=boundary)

def eliminate(rows, key):
    """Return basis of row span projected on key and kernel combinations.
    Each row is (polynomial, source-ID bitmask); retain full rows in both outputs."""
    piv={}; ker=[]
    for p,w in rows:
        k=p&key
        while k:
            j=k.bit_length()-1
            if j not in piv:
                piv[j]=(p,w); break
            a,b=piv[j]; p^=a;w^=b;k=p&key
        else:
            ker.append((p,w))
    return list(piv.values()),ker

def parity_checks(polys):
    rows=[(p,1<<i) for i,p in enumerate(polys)]
    piv,ker=eliminate(rows,~1)
    return len(piv), [(w,p&1) for p,w in ker]

def syndrome_bound(polys,weights=None,cap=16):
    if weights is None: weights=[1]*len(polys)
    rank, checks=parity_checks(polys); q=len(checks)
    target=sum(b<<j for j,(w,b) in enumerate(checks))
    if target==0:return 0,rank,q
    if q>cap:return min(weights,default=0),rank,q # only odd-parity certificate, not exact decoding
    columns=[sum(((w>>i)&1)<<j for j,(w,b) in enumerate(checks)) for i in range(len(polys))]
    inf=sum(weights)+1; D=[inf]*(1<<q);D[0]=0
    for col,wt in zip(columns,weights):
        D=[min(D[s],D[s^col]+wt) for s in range(1<<q)]
    assert D[target]<inf
    return D[target],rank,q

def energy(clause,x):
    bits=[((x>>(abs(a)-1))&1)^(a<0) for a in clause]
    return int(bits[0]==bits[1]==bits[2])

def refine(clause,z):
    a,b,c=clause
    return [(a,b,z),(b,-c,z),(a,c,-z)]

TETRA=[(1,2,3),(1,-2,4),(1,-3,-4),(2,-3,4)]

def sphere(t):
    F=list(TETRA)
    for k in range(t):
        F=F[1:]+refine(F[0],5+k)
    return F

def span_equal(A,B):
    a=len(eliminate(A,~0)[0]);b=len(eliminate(B,~0)[0]);c=len(eliminate(A+B,~0)[0])
    return a==b==c

def hierarchical(F, ring, polys, rng):
    # A variable is internal exactly when all its source occurrences lie in region.
    scopes=[set(map(abs,c)) for c in F]; universe=Counter(v for s in scopes for v in s)
    checks=0
    def compress(rows,ids):
        counts=Counter(v for i in ids for v in scopes[i]); B={v for v,c in counts.items() if c<universe[v]}
        allowed=ring.allowed(B)
        out=eliminate(eliminate(rows,~allowed)[1],~0)[0]
        exact=eliminate(eliminate([(polys[i],1<<i) for i in ids],~allowed)[1],~0)[0]
        assert span_equal(out,exact)
        for p,w in out:
            z=0
            for i in ids:
                if w>>i&1:z^=polys[i]
            assert z==p and p&~allowed==0
        return out
    nodes=[([i],compress([(p,1<<i)],[i])) for i,p in enumerate(polys)]
    while len(nodes)>1:
        rng.shuffle(nodes); new=[]
        for j in range(0,len(nodes)-1,2):
            a,A=nodes[j];b,B=nodes[j+1]; ids=a+b
            new.append((ids,compress(A+B,ids)));checks+=1
        if len(nodes)%2:new.append(nodes[-1])
        nodes=new
    return bool(nodes[0][1]),checks

def test(dimacs=None):
    rng=random.Random(20261203); counts=Counter()
    for signs in it.product([-1,1],repeat=3):
        c=tuple((i+1)*s for i,s in enumerate(signs));R=Ring();old=R.nae(c);new=[R.nae(f) for f in refine(c,4)]
        assert old==new[0]^new[1]^new[2]
        for x in range(8):
            es=[sum(energy(f,x|(z<<3)) for f in refine(c,4)) for z in (0,1)]
            assert min(es)==energy(c,x) and all(e%2==energy(c,x) for e in es)
            counts['refinement_boundary_cases']+=1
    for t in (0,1,2,4,8,16,32,64,128,256):
        F=sphere(t);R=Ring();P=[R.nae(c) for c in F];r,H=parity_checks(P)
        assert r==len(F)-1 and H==[((1<<len(F))-1,1)]
        assert syndrome_bound(P)[0]==1
        counts['surface_cases']+=1
        if t<=8:
            assert min(sum(energy(c,x) for c in F) for x in range(1<<(4+t)))==1
            counts['surface_exhaustive_assignments']+=1<<(4+t)
        if t<=64:
            cert,c=hierarchical(F,R,P,rng);assert cert;counts['hierarchy_merges']+=c
    for _ in range(600):
        n=rng.randrange(3,8);m=rng.randrange(1,13)
        F=[tuple(v*rng.choice([-1,1]) for v in rng.sample(range(1,n+1),3)) for i in range(m)]
        R=Ring();P=[R.nae(c) for c in F];weights=[rng.randrange(1,8) for i in F]
        lb,r,q=syndrome_bound(P,weights);_,H=parity_checks(P)
        exact_relax=min(sum(w for i,w in enumerate(weights) if y>>i&1) for y in range(1<<m) if all((y&mask).bit_count()%2==b for mask,b in H))
        assert lb==exact_relax
        true_min=10**9
        for x in range(1<<n):
            e=[energy(c,x) for c in F]
            assert e==[R.value(p,x) for p in P]
            true_min=min(true_min,sum(a*b for a,b in zip(e,weights)))
            counts['assignment_checks']+=1
        assert lb<=true_min
        cert,c=hierarchical(F,R,P,rng);assert cert==bool(lb);counts['hierarchy_merges']+=c
        counts['random_systems']+=1
        counts['positive_parity_bound']+=lb>0
        counts['zero_bound_positive_true_energy']+=lb==0 and true_min>0
        counts['strict_bound_gap']+=lb<true_min
    print(dict(counts))
    if dimacs:
        F=[]; n=None
        for line in Path(dimacs).read_text().splitlines():
            if line.startswith('p '): n=int(line.split()[2])
            elif line and not line.startswith('c'): F.append(tuple(map(int,line.split()[:-1])))
        assert n and all(len(c)==3 and len(set(map(abs,c)))==3 for c in F)
        g=n+1;G=[]
        for i,(a,b,c) in enumerate(F):
            u=n+2+i;G.extend([(a,b,u),(-u,c,g)])
        R=Ring();P=[R.nae(c) for c in G];r,H=parity_checks(P)
        S=Ring();Q=[S.or_violation(c) for c in F];r2,H2=parity_checks(Q)
        assert r==len(G) and r2==len(F)
        print({'DIMACS_variables':n,'clauses':len(F),'raw_NAE_rank':r,'raw_NAE_nullity':len(H),'contracted_OR_rank':r2,'contracted_OR_nullity':len(H2)})

if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--dimacs');args=ap.parse_args();test(args.dimacs)
