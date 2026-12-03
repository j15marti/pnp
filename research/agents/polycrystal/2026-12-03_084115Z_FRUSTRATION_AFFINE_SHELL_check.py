#!/usr/bin/env python3
"""FAS-1 exact planar affine-shell extraction. Requires networkx and FCF-1 backend.
Backend: frustration_cycle_fourier.py (or repository's timestamped FCF checker).
Brute force is used only in the small regression tests, never in extraction.
"""
from collections import defaultdict
from itertools import combinations
from pathlib import Path
import importlib.util
import random
import networkx as nx

p=Path(__file__).with_name('frustration_cycle_fourier.py')
if not p.exists():
    p=Path(__file__).with_name('2026-12-03_0637Z_FRUSTRATION_CYCLE_FOURIER_check.py')
spec=importlib.util.spec_from_file_location('fcf',p)
fcf=importlib.util.module_from_spec(spec);spec.loader.exec_module(fcf)

def parity(x): return x.bit_count()&1
def insert(B,x):
    while x:
        j=x.bit_length()-1
        if j not in B:
            B[j]=x;return True
        x^=B[j]
    return False

def annihilator(B,n):
    out=[]
    for j in range(n):
        if j in B:continue
        h=1<<j
        for k,v in sorted(B.items()):
            if parity(v&h):h^=1<<k
        assert all(not parity(v&h) for v in B.values())
        out.append(h)
    return out

class Grain:
    def __init__(self,triangles):
        self.tris=triangles
        self.labels=sorted({abs(x) for t in triangles for x in t})
        self.n=len(self.labels);self.m=len(triangles);self.B=1<<(self.n+1)
        idx={v:i for i,v in enumerate(self.labels)}
        exps=defaultdict(lambda:[0,0]);self.G=nx.Graph();self.G.add_nodes_from(range(self.n))
        for t in triangles:
            assert len({abs(v) for v in t})==3
            for u,v in combinations(t,2):
                e=tuple(sorted((idx[abs(u)],idx[abs(v)])))
                exps[e][int(u*v>0)]+=1
                self.G.add_edge(*e)
        assert nx.check_planarity(self.G)[0]
        self.weights={e:(self.B**a,self.B**b) for e,(a,b) in exps.items()}
        # Bridges between components are neutral and preserve planarity.
        comps=list(nx.connected_components(self.G))
        for A,B in zip(comps,comps[1:]):
            e=tuple(sorted((min(A),min(B))));self.G.add_edge(*e);self.weights[e]=(1,1)
        self.tree=[tuple(sorted(e)) for e in nx.minimum_spanning_edges(self.G,data=False)]
        self.calls=0
    def marked(self,h,pins):
        w=dict(self.weights)
        for e,b in pins.items():
            p,m=w[e];w[e]=(p,0) if b==0 else (0,m)
        self.calls+=1
        z=fcf.signed_correlation(range(self.n),w,{i for i in range(self.n) if h>>i&1})
        assert z.denominator==1
        return int(z)
    def count(self,t,h=0,b=0,pins=None):
        pins={} if pins is None else pins
        z=self.marked(0,pins);zh=self.marked(h,pins) if h else z
        v=z+(-1 if b else 1)*zh
        assert v>=0 and v%2==0
        v//=2
        # Sum digits in all energy layers <=t. Each digit is at most 2^n < B.
        v//=self.B**(2*(self.m-min(t,self.m)))
        ans=0
        while v:
            v,d=divmod(v,self.B);ans+=d
        return ans
    def minimum(self):
        z=self.marked(0,{})
        D=(z.bit_length()-1)//(self.B.bit_length()-1)
        assert D%2==0
        return self.m-D//2
    def witness(self,t,h=0,b=0):
        assert self.count(t,h,b)>0
        pins={}
        for e in self.tree:
            pins[e]=0
            if not self.count(t,h,b,pins):pins[e]=1
        A=nx.Graph();A.add_nodes_from(range(self.n));A.add_edges_from(self.tree)
        x=0;bits={0:0}
        for u,v in nx.bfs_edges(A,0):bits[v]=bits[u]^pins[tuple(sorted((u,v)))]
        x=sum(bi<<i for i,bi in bits.items())
        if parity(x&h)!=b:x^=(1<<self.n)-1
        assert parity(x&h)==b and self.energy(x)<=t
        return x
    def energy(self,x):
        a={v:(x>>i)&1 for i,v in enumerate(self.labels)}
        return sum(len({a[abs(v)]^(v<0) for v in t})==1 for t in self.tris)
    def hull(self,t):
        C=self.count(t)
        if not C:return None
        x0=self.witness(t);D={};queries=0
        while True:
            H=annihilator(D,self.n)
            for h in H:
                b=parity(h&x0)^1;queries+=1
                if self.count(t,h,b):
                    x=self.witness(t,h,b);assert insert(D,x^x0);break
            else:
                eq=[(h,parity(h&x0)) for h in H]
                return x0,D,eq,C,queries

def faithful(clauses):
    n=max(abs(v) for c in clauses for v in c);g=n+1
    return [t for i,(a,b,c) in enumerate(clauses) for t in [(a,b,g+i+1),(-(g+i+1),c,g)]]

def test(g,levels,counts):
    E=[g.energy(x) for x in range(1<<g.n)]
    assert g.minimum()==min(E)
    for t in levels:
        sol=[x for x,e in enumerate(E) if e<=t];a=g.hull(t)
        assert a is not None and a[3]==len(sol)
        x0,D,H,C,q=a
        true={};[insert(true,x^x0) for x in sol]
        assert len(true)==len(D) and all(all(parity(h&x)==b for h,b in H) for x in sol)
        assert (C==1<<len(D))==(len(sol)==len([x for x in range(1<<g.n) if all(parity(h&x)==b for h,b in H)]))
        for h in range(1<<g.n):
            # Verify the extracted annihilator against all parity characters by brute force.
            assert (len({parity(h&x) for x in sol})==1)==all(not parity(h&v) for v in D.values())
            counts['parity_checks']+=1
        counts['shells']+=1;counts['discovery_queries']+=q
    counts['pfaffian_calls']+=g.calls

if __name__=='__main__':
    rng=random.Random(20261203);stats=defaultdict(int)
    tetra=list(combinations(range(1,5),3));g=Grain(tetra);h=Grain([tuple(-v if v==1 else v for v in t) for t in tetra])
    for G in (g,h):test(G,[0,1,4],stats)
    assert g.hull(0)[2]==[(15,0)] and h.hull(0)[2]==[(15,1)]
    assert min(g.energy(x)+h.energy(x) for x in range(16))==1
    print('tetrahedral parity conflict: exact energy 1, no forced pairwise parity')
    for i in range(18):
        # Triangular fans, sometimes disconnected; arbitrary signs and duplicate faces.
        n=3+i%4;ts=[(1,j,j+1) for j in range(2,n)]
        if i%4==0:ts.append((n+1,n+2,n+3))
        ts=[tuple(v*rng.choice([-1,1]) for v in t) for t in ts]
        if i%3==0:ts.append(tuple(v*rng.choice([-1,1]) for v in ts[0]))
        G=Grain(ts);e=G.minimum();test(G,sorted({e,min(e+1,G.m)}),stats)
    for i in range(12):
        # Faithful proper 3-SAT, small planar source grains (two clauses sharing a triple).
        c=[tuple(v*rng.choice([-1,1]) for v in (1,2,3)) for j in range(2)]
        G=Grain(faithful(c));test(G,[0,1],stats)
    print(dict(stats))
    # Test partition-independent blindness directly on original faithful triangles.
    def planar(ts):
        A=nx.Graph();A.add_edges_from(tuple(map(abs,e)) for t in ts for e in combinations(t,2))
        return nx.check_planarity(A)[0]
    partitions=0;regions=0;states=0;ports=0
    for rep in range(80):
        if rep<40:
            clauses=[tuple(v*(-1 if mask>>(v-1)&1 else 1) for v in (1,2,3)) for mask in range(8)]
        else:
            clauses=[tuple(v*rng.choice([-1,1]) for v in rng.sample(range(1,6),3)) for j in range(7)]
        ts=faithful(clauses);rng.shuffle(ts);groups=[]
        for tri in ts:
            candidates=[i for i,R in enumerate(groups) if planar(R+[tri])]
            if candidates and rng.random()<.8:groups[rng.choice(candidates)].append(tri)
            else:groups.append([tri])
        vs=[{abs(v) for t in R for v in t} for R in groups]
        for i,R in enumerate(groups):
            G=Grain(R);boundary=vs[i]&set().union(*(vs[:i]+vs[i+1:]))
            mask=sum(1<<j for j,v in enumerate(G.labels) if v in boundary)
            A=[x&mask for x in range(1<<G.n) if G.energy(x)==0]
            assert A
            D={};[insert(D,x^A[0]) for x in A]
            assert len(D)==len(boundary)
            regions+=1;states+=1<<G.n;ports+=len(boundary)
        partitions+=1
    print(dict(partitions=partitions,regions=regions,enumerated_assignments=states,boundary_coordinates=ports))
