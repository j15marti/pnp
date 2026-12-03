#!/usr/bin/env python3
"""Exact face-covered planar pinning; dependency: frustration_cycle_fourier.py, networkx."""
from collections import defaultdict
from itertools import product
from fractions import Fraction
import random
import networkx as nx
from frustration_cycle_fourier import compile_grain, signed_correlation, exponent


def interaction(tris):
    G=nx.Graph()
    for a,b,c in tris:
        a,b,c=map(abs,(a,b,c)); G.add_edges_from(((a,b),(b,c),(c,a)))
    return G


def greedy_cover(tris,pins):
    """Greedy set cover on one computed embedding, not optimal over embeddings."""
    G=interaction(tris); ok,emb=nx.check_planarity(G); assert ok
    seen=set(); faces=[]
    for u in emb:
        for v in emb.neighbors_cw_order(u):
            if (u,v) not in seen: faces.append(set(emb.traverse_face(u,v,seen)))
    remain=set(pins); groups=[]
    while remain:
        group=max((f&remain for f in faces),key=len)
        assert group
        groups.append({v:pins[v] for v in sorted(group)});remain-=group
    return groups


def setup(tris,groups,B):
    _,V,w,c=compile_grain(tris,B)
    assert c==1
    hubs=[]; pins={}; W=dict(w); V=list(V); start=max(V,default=0)+1
    for i,group in enumerate(groups):
        assert group
        h=start+i;hubs.append(h); V.append(h)
        for v,s in group.items():
            assert v in V[:len(V)-len(hubs)] and v not in pins and s in (-1,1)
            pins[v]=s; W[tuple(sorted((v,h)))]=(int(s==1),int(s==-1))
    G=nx.Graph();G.add_nodes_from(V);G.add_edges_from(W);assert nx.check_planarity(G)[0]
    return V,W,hubs,pins,G


def count(V,W,hubs):
    if any(p==m==0 for p,m in W.values()): return 0
    if not hubs:
        z=signed_correlation(V,W,set());assert z.denominator==1;return int(z)
    z=Fraction(0)
    for bits in product((0,1),repeat=len(hubs)-1):
        U={h for h,b in zip(hubs[1:],bits) if b}
        if len(U)%2: U.add(hubs[0])
        z+=signed_correlation(V,W,U)
    z/=2**len(hubs) # align hubs (2**(f-1)) and fix absolute orientation (2)
    assert z.denominator==1 and z>=0
    return int(z)


def solve(tris,groups,recover=False):
    n=len(interaction(tris));B=2**(n+1)
    V,W,hubs,pins,G=setup(tris,groups,B)
    Z=count(V,W,hubs);assert Z>0
    D=exponent(Z,B);assert D%2==0
    best=len(tris)-D//2
    if not recover:return Z,best,None
    # Restrict relative products only on edges of a spanning forest of augmented graph.
    forest=nx.minimum_spanning_tree(G)
    rel={}
    for a,b in forest.edges():
        e=tuple(sorted((a,b)));p,m=W[e]
        for s in (1,-1):
            W[e]=(p,0) if s==1 else (0,m)
            if exponent(count(V,W,hubs),B)==D:
                rel[e]=s;break
        else:raise AssertionError('no optimal branch')
    a={}
    for comp in nx.connected_components(forest):
        root=next((h for h in hubs if h in comp),min(comp));a[root]=1
        for u,v in nx.bfs_edges(forest,root):a[v]=a[u]*rel[tuple(sorted((u,v)))]
    assert all(a[h]==1 for h in hubs) and all(a[v]==s for v,s in pins.items())
    a={v:s for v,s in a.items() if v not in hubs}
    assert energy(tris,a)==best
    return Z,best,a


def energy(tris,a):
    return sum(len({a[abs(x)]*(1 if x>0 else -1) for x in t})==1 for t in tris)


def brute(tris,pins):
    V=sorted(interaction(tris));B=2**(len(V)+1);free=[v for v in V if v not in pins]
    Z=0;best=len(tris)+1
    for bits in product((-1,1),repeat=len(free)):
        a=dict(pins);a.update(zip(free,bits));E=energy(tris,a)
        Z+=B**(2*(len(tris)-E));best=min(best,E)
    return Z,best


def split_reference(clauses):
    n=max(abs(x) for c in clauses for x in c);m=len(clauses);tris=[];pins={}
    for i,(a,b,c) in enumerate(clauses):
        u=n+i+1;g=n+m+i+1
        tris.extend(((a,b,u),(-u,c,g)));pins[g]=-1
    return tris,pins


def source_min(clauses):
    n=max(abs(x) for c in clauses for x in c)
    return min(sum(all((a[abs(l)-1]==1)!=(l>0) for l in c) for c in clauses)
               for a in product((-1,1),repeat=n))


def main():
    rng=random.Random(20261203);checks=0;witness=0;maxf=0
    # Local truth table, all signs and all source inputs, fixed or released reference.
    for signs in product((-1,1),repeat=3):
        c=tuple(s*i for i,s in enumerate(signs,1));tris,pins=split_reference([c]);g=next(iter(pins));u=4
        for x in product((-1,1),repeat=3):
            a=dict(zip(range(1,4),x));false=int(all(a[abs(l)]*(1 if l>0 else -1)==-1 for l in c))
            assert min(energy(tris,a|{u:s,g:-1}) for s in (-1,1))==false
            assert min(energy(tris,a|{u:s,g:t}) for s,t in product((-1,1),repeat=2))==0
            checks+=1
    # Random signed fans, triangles on both sides of an edge and disconnected controls.
    templates=[[(1,2,3),(1,3,4),(1,4,5)],[(1,2,3),(1,2,4),(2,3,4),(1,3,4)],[(1,2,3),(4,5,6)]]
    for i in range(30):
        tris=[tuple(v*rng.choice((-1,1)) for v in t) for t in templates[i%3]];V=sorted(interaction(tris));pins={v:rng.choice((-1,1)) for v in V if rng.random()<.65}
        groups=greedy_cover(tris,pins);maxf=max(maxf,len(groups));Z,E,a=solve(tris,groups,recover=i<10)
        assert (Z,E)==brute(tris,pins);witness+=a is not None
    # A proper planar UNSAT CNF: force x and not x with padded binary clauses.
    clauses=[]
    for sign,v,p,q in [(1,2,4,5),(-1,3,6,7)]:
        clauses.extend([(sign,v,p),(sign,v,-p),(sign,-v,q),(sign,-v,-q)])
    tris,pins=split_reference(clauses)
    assert nx.check_planarity(interaction(tris))[0]
    assert source_min(clauses)==1
    groups=greedy_cover(tris,pins);Z,E,_=solve(tris,groups);assert E==1
    _,E0,_=solve(tris,[]);assert E0==0
    print({'local_truth_checks':checks,'exact_partition_comparisons':30,'verified_witnesses':witness,'max_control_faces':maxf,'unsat_source_variables':7,'unsat_clauses':8,'compiled_spins':len(interaction(tris)),'pin_faces':len(groups),'unconditioned_energy':E0,'pinned_energy':E,'assertion_failures':0})

if __name__=='__main__':main()
