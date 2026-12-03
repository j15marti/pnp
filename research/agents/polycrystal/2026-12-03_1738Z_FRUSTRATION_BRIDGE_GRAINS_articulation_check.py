"""Canonical finest forest-coupled clause partition; requires frustration_bridge_grains.py."""
import itertools as it
from collections import defaultdict
import json
import networkx as nx
from frustration_bridge_grains import chain, solve, energy, brute


def incidence(F):
    G=nx.Graph();G.add_nodes_from(('c',i) for i in range(len(F)))
    for i,C in enumerate(F):
        for l in C:G.add_edge(('c',i),('v',abs(l)))
    return G


def canonical(F):
    G=incidence(F);blocks=list(nx.biconnected_components(G));U=nx.utils.UnionFind(range(len(blocks)))
    owners=defaultdict(list)
    for j,B in enumerate(blocks):
        for t,x in B:
            if t=='c':owners[x].append(j)
    for ids in owners.values():U.union(*ids)
    groups=defaultdict(list)
    for i in range(len(F)):
        ids=owners[i];key=('block',U[ids[0]]) if ids else ('isolated',i);groups[key].append(i)
    R=list(groups.values())
    assert not R or nx.is_forest(hub_graph(F,R))
    return R


def hub_graph(F,R):
    G=nx.Graph();G.add_nodes_from(('g',i) for i in range(len(R)));by=defaultdict(set)
    for a,Cs in enumerate(R):
        for i in Cs:
            for l in F[i]:by[abs(l)].add(a)
    for x,ids in by.items():
        if len(ids)>1:
            for a in ids:G.add_edge(('g',a),('v',x))
    return G


def mixed(F,R):
    vals=[]
    for Cs in R:
        L={l for i in Cs for l in F[i]};vals.append(sum(l>0 and -l in L for l in L))
    return max(vals,default=0)


def partitions(n):
    R=[]
    def rec(i):
        if i==n:yield [list(C) for C in R];return
        for C in R:
            C.append(i);yield from rec(i+1);C.pop()
        R.append([i]);yield from rec(i+1);R.pop()
    yield from rec(0)


def ring(k):
    F=[];R=[];n=k
    for i in range(k):
        x=i+1;y=(i+1)%k+1;a=n+1;b=n+2;n+=2
        off=len(F);F.extend([[x,a,-b],[y,a,b],[-x,-a,b],[-y,-a,-b]]);R.append(list(range(off,off+4)))
    # Internal a,b each meet all four clause vertices. Port x appears once per sign in each adjacent grain.
    assert nx.is_biconnected(incidence(F))
    return F,n,R


def rank(F,R):
    G=hub_graph(F,R);return G.number_of_edges()-G.number_of_nodes()+nx.number_connected_components(G)


def remove(F,X):return [[l for l in C if abs(l) not in X] for C in F]


def compare_parameters(F):
    xs=sorted({abs(l) for C in F for l in C})
    D=min(len(X)+mixed(H,canonical(H)) for mask in range(1<<len(xs)) for X in [{x for j,x in enumerate(xs) if mask>>j&1}] for H in [remove(F,X)])
    P=min(rank(F,R)+mixed(F,R) for R in partitions(len(F)))
    assert D<=P<=4*D
    return D,P


def torus(L):
    G=nx.grid_2d_graph(L,L,periodic=True);ports={frozenset(e):j+1 for j,e in enumerate(G.edges())};n=len(ports);F=[];R=[];witness={x:1 for x in ports.values()}
    for u in G:
        ps=[ports[frozenset((u,v))] for v in G[u]];d=len(ps);off=len(F);F.extend([[x] for x in ps]+[[-x] for x in ps]);R.append(list(range(off,off+2*d)))
        for j in range(d):
            n+=1;witness[n]=0
            for i,l in ((j,n),(j+d,-n)):
                F[off+i].append(l);F[off+(i+1)%(2*d)].append(l)
    assert n==6*L*L and len(F)==8*L*L and energy(F,[1]*len(F),witness)==0
    from collections import Counter
    counts=Counter(l for C in F for l in C);assert all(counts[x]==counts[-x]==2 for x in range(1,n+1));assert nx.is_biconnected(incidence(F))
    return F,n,R,list(G)

def main():
    # Enumerate every partition of 6 clauses for 24 small random proper systems.
    import random
    rng=random.Random(449);count=0;forest=0
    for _ in range(24):
        F=[[x*rng.choice((-1,1)) for x in rng.sample(range(1,7),3)] for i in range(6)]
        R=canonical(F);bound=mixed(F,R)
        for P in partitions(len(F)):
            count+=1
            if not nx.is_forest(hub_graph(F,P)):continue
            forest+=1;owner={i:a for a,C in enumerate(P) for i in C}
            assert all(len({owner[i] for i in C})==1 for C in R)
            assert bound<=mixed(F,P)
    # Sparse structured systems make refinement checks nonvacuous.
    for base in (
        [[1,2,3],[1,2,4],[5,6,4],[5,6,7],[8,9,7],[8,9,10]],
        [[1,2,3],[3,4,5],[5,6,7],[7,8,9],[9,10,11],[11,12,13]],
        [[1,2,3],[1,4,5],[2,6,7],[3,8,9],[4,5,10],[6,7,11]],
    ):
        F=[[l*rng.choice((-1,1)) for l in C] for C in base];R=canonical(F);bound=mixed(F,R)
        for P in partitions(len(F)):
            count+=1
            if not nx.is_forest(hub_graph(F,P)):continue
            forest+=1;owner={i:a for a,C in enumerate(P) for i in C}
            assert all(len({owner[i] for i in C})==1 for C in R) and bound<=mixed(F,P)
    params=[]
    for _ in range(4):
        while True:
            p=[l for x in range(1,7) for l in (x,x,-x,-x)];rng.shuffle(p);F=[p[i:i+3] for i in range(0,len(p),3)]
            if all(len(set(map(abs,C)))==3 for C in F):break
        params.append(compare_parameters(F))
    rows=[]
    for k in (1,4,16):
        for bad in (False,True):
            F,n,_,_=chain(k,bad);R=canonical(F);v,a,m=solve(F,[1]*len(F),R);assert v==(5*k-2 if bad else 0);assert m['rank_total']==0
            rows.append(dict(k=k,bad=bad,n=n,m=len(F),optimum=v,grains=len(R),max_clauses=max(map(len,R)),**m))
    rings=[]
    for k in (3,8,32):
        F,n,P=ring(k);R=canonical(F);assert len(R)==1 and mixed(F,R)==n;v,a,m=solve(F,[1]*len(F),P);assert v==0 and m['rank_total']==1
        rings.append(dict(k=k,n=n,m=len(F),canonical_max_mixed=n,supplied_max_mixed=m['mixed_max'],supplied_rank=m['rank_total'],optimum=v))
    toroids=[];deletion_checks=0;tile_checks=0
    for L in (4,8,16,32):
        F,n,P,coords=torus(L);R=canonical(F);assert len(R)==1 and mixed(F,R)==n
        min_observed=n;max_k=L-1
        for j in range(10):
            k=rng.randint(0,max_k);X=set(rng.sample(range(1,n+1),k));H=remove(F,X);b=mixed(H,canonical(H));assert b>=4*L*(L-k);min_observed=min(min_observed,b);deletion_checks+=1
        # For an s-square tile, fewer than ceil(s/2) deletions leave at least
        # floor(s/2)+1 intact rows and columns. Optimize the integer lower bound.
        tilefloor,slo=max((min((L//s)**2*((s+1)//2),4*(s//2+1)**2),s) for s in range(2,L+1))
        threshold=(L//slo)**2*((slo+1)//2)
        for j in range(10):
            k=rng.randrange(threshold);X=set(rng.sample(range(1,n+1),k));H=remove(F,X);b=mixed(H,canonical(H));assert b>=4*(slo//2+1)**2;tile_checks+=1
        # Supplied tile grains witness an upper budget; choose best integer s.
        upper=None
        for s in range(1,L+1):
            groups=defaultdict(list)
            for (i,j),C in zip(coords,P):groups[i//s,j//s].extend(C)
            Q=list(groups.values());v=rank(F,Q)+mixed(F,Q)
            if upper is None or v<upper[0]:upper=(v,s)
        lower=max(L,tilefloor);assert lower<=upper[0]
        toroids.append(dict(L=L,n=n,m=len(F),canonical_mixed=n,supplied_mixed=mixed(F,P),supplied_rank=rank(F,P),proved_budget_floor=lower,tile_floor=tilefloor,lower_tile_size=slo,explicit_tile_budget=upper[0],upper_tile_size=upper[1],small_deletion_min_observed=min_observed))
    print(json.dumps(dict(partitions_checked=count,forest_partitions=forest,parameter_checks=params,chain=rows,rings=rings,torus_deletion_checks=deletion_checks,torus_tile_checks=tile_checks,toroids=toroids),indent=2))

if __name__=='__main__':main()
