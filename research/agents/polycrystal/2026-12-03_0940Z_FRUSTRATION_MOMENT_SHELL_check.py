#!/usr/bin/env python3
"""FMS-1 exact planar shell moment kernel; networkx, sympy and FAS/FCF backends."""
from itertools import combinations, product
from pathlib import Path
import importlib.util
import sympy as sp
import networkx as nx
p=Path(__file__).with_name('frustration_affine_shell.py')
if not p.exists(): p=Path(__file__).with_name('2026-12-03_084115Z_FRUSTRATION_AFFINE_SHELL_check.py')
spec=importlib.util.spec_from_file_location('fas',p)
fas=importlib.util.module_from_spec(spec);spec.loader.exec_module(fas)

def masks(n,d):
    return [sum(1<<i for i in a) for k in range(min(n,d)+1) for a in combinations(range(n),k)]

def shell_gram(grain,boundary,d,t,anchor=None):
    ix={v:i for i,v in enumerate(grain.labels)}
    assert len(set(boundary))==len(boundary) and anchor not in boundary
    basis=masks(len(boundary),d)
    def lift(h):
        r=sum(1<<ix[v] for j,v in enumerate(boundary) if h>>j&1)
        if anchor is not None and h.bit_count()%2:r ^= 1<<ix[anchor]
        return r
    total=grain.count(t);cache={0:total}
    def moment(h):
        if h not in cache:cache[h]=2*grain.count(t,lift(h),0)-total
        return cache[h]
    G=sp.Matrix([[moment(a^b) for b in basis] for a in basis])
    return basis,G,G.nullspace(),len(cache)

def long_clause(b):
    assert b>=3
    if b==3:return [(1,2,3)]
    links=list(range(b+1,2*b-2))
    return [(1,2,links[0])]+[(-links[i-1],i+2,links[i]) for i in range(1,len(links))]+[(-links[-1],b-1,b)]

def compile_cnf(clauses):
    g=max(abs(l) for c in clauses for l in c)+1
    tri=[]
    for i,(a,b,c) in enumerate(clauses,1):
        u=g+i;tri.extend([(a,b,u),(-u,c,g)])
    return tri,g

def brute_gram(grain,boundary,basis,t,anchor=None):
    ix={v:i for i,v in enumerate(grain.labels)}
    moment={h:0 for h in {a^b for a in basis for b in basis}};support=set()
    for x in range(1<<grain.n):
        if grain.energy(x)>t:continue
        z=sum((((x>>ix[v])&1)^(((x>>ix[anchor])&1) if anchor else 0))<<j for j,v in enumerate(boundary))
        support.add(z)
        for h in moment:moment[h]+=(-1)**((z&h).bit_count()%2)
    return sp.Matrix([[moment[a^b] for b in basis] for a in basis]),support

def chain_min(clauses,x,b):
    dp={None:0}
    for i,c in enumerate(clauses):
        nxt={};last=i==len(clauses)-1
        for prev,cost in dp.items():
            for out in ([None] if last else [0,1]):
                def val(l):
                    v=abs(l);bit=((x>>(v-1))&1) if v<=b else (out if l>0 else prev)
                    return bit if l>0 else 1-bit
                e=cost+int(not any(val(l) for l in c));nxt[out]=min(nxt.get(out,e),e)
        dp=nxt
    return dp[None]

def main():
    chain_cases=0;planar_cases=0;moments=0;entries=0
    for b in range(3,13):
        c=long_clause(b);tri,g=compile_cnf(c)
        G=nx.Graph();G.add_edges_from((abs(a),abs(z)) for t in tri for a,z in combinations(t,2))
        assert nx.check_planarity(G)[0];planar_cases+=1
        H=G.copy();H.add_edges_from((g+len(c)+1,v) for v in G)
        assert nx.check_planarity(H)[0]
        for x in range(1<<b):
            assert chain_min(c,x,b)==int(x==0);chain_cases+=1
    for b,d in [(3,1),(3,2),(3,3),(4,2),(4,4)]:
        tri,g=compile_cnf(long_clause(b));G=fas.Grain(tri)
        bs,M,K,q=shell_gram(G,list(range(1,b+1)),d,0,g)
        M2,support=brute_gram(G,list(range(1,b+1)),bs,0,g)
        assert M==M2 and support==set(range(1,1<<b))
        assert len(K)==int(d==b)
        moments+=q;entries+=M.rows*M.cols
        print('b,d,rank,nullity,unique_moments,backend_calls:',b,d,M.rank(),len(K),q,G.calls,flush=True)
    summed=sp.zeros(8,1)
    for signs in product((1,-1),repeat=3):
        tri,g=compile_cnf([tuple((i+1)*s for i,s in enumerate(signs))]);G=fas.Grain(tri)
        bs,M,K,q=shell_gram(G,[1,2,3],3,0,g)
        assert len(K)==1 and K[0][0]!=0
        summed+=K[0]/(8*K[0][0]);moments+=q;entries+=64
    assert summed==sp.Matrix([1]+[0]*7)
    print('chain assignments:',chain_cases,'outerplanar cases:',planar_cases,'unique moment counts:',moments,'Gram entries:',entries,'eight-grain certificate: verified',flush=True)

if __name__=='__main__':main()
