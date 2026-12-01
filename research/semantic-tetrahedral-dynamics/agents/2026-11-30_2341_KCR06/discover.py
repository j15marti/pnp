"""Source-only recognition of a chain of bounded repaired native blocks.
For the tested family search all 2-edge cuts, then a nested chain of shores.
This recognizer verifies a special product structure, not a universal SAT algorithm.
"""
import networkx as nx
from audit import build,covers
from collections import defaultdict
import json

def discover(C):
    n=len(C);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+i) for i,c in enumerate(C) for v in c)
    edges=[tuple(sorted(e)) for e in G.edges];cuts=set();U=frozenset(G)
    for e in edges:
        G.remove_edge(*e)
        for f0 in nx.bridges(G):
            f=tuple(sorted(f0))
            if e<f:cuts.add((e,f))
        G.add_edge(*e)
    shores={frozenset(),U}
    for e,f in cuts:
        G.remove_edge(*e);G.remove_edge(*f)
        a=frozenset(nx.node_connected_component(G,e[0]));shores.add(a);shores.add(U-a)
        G.add_edge(*e);G.add_edge(*f)
    by=defaultdict(list)
    for s in shores:by[len(s)].append(s)
    # Exact boundary decomposition with repaired local incidence; verify all added edges, and enumerate constant-sized blocks.
    def block(S):
        vs=sorted(v for v in S if v<n);cs=sorted(v for v in S if v>=n)
        if len(vs)!=len(cs) or len(vs) not in (18,48):return None
        vi={v:i for i,v in enumerate(vs)}; ci={v:i for i,v in enumerate(cs)}
        rows=[[vi[v] for v in C[c-n] if v in S] for c in cs]
        return vs,cs,vi,ci,rows
    # Memoize prefixes and last pieces to bound all search attempts polynomially.
    from functools import lru_cache
    @lru_cache(None)
    def dp(prefix,last):
        if prefix==U:return ()
        length=96 if not prefix else 36
        for nxt in by.get(len(prefix)+length,[]):
            if not prefix<nxt:continue
            S=nxt-prefix
            if block(S) is None:continue
            if last and sum((u in S and v in last) or (v in S and u in last) for u,v in edges)!=2:continue
            tail=dp(nxt,S)
            if tail is not None:return (S,)+tail
        return None
    path=dp(frozenset(),frozenset());assert path is not None
    owner={v:i for i,S in enumerate(path) for v in S};repair=[];seams=[]
    for i,S in enumerate(path):repair.append(block(S))
    for i in range(len(path)-1):
        es=[(v,c) for v,c in edges if {owner[v],owner[c]}=={i,i+1}];assert len(es)==2
        a=[(v,c) for v,c in es if owner[v]==i];b=[(v,c) for v,c in es if owner[v]==i+1];assert len(a)==len(b)==1
        (v,c),(w,d)=a[0],b[0];_,_,vi,ci,R=repair[i];_,_,wi,di,T=repair[i+1]
        R[ci[d]].append(vi[v]);T[di[c]].append(wi[w]);seams.append((vi[v],wi[w]))
    assert all(abs(owner[u]-owner[v])<=1 for u,v in edges)
    tables=[]
    for vs,cs,vi,ci,R in repair:
        assert all(len(set(c))==3 for c in R)
        T,_=covers(R);tables.append(T)
    # DP along path; local records are exact assignments to bounded native blocks.
    D={0:1,1:1}
    for i,T in enumerate(tables):
        E={0:0,1:0}
        for t in T:
            val=1 if i==0 else D[int(seams[i-1][1] in t)]
            if i==len(tables)-1:E[0]+=val
            else:E[int(seams[i][0] in t)]+=val
        D=E
    total=sum(D.values())
    # Compute global support of each boundary value via the same DP with one seam pinned.
    def pin_count(j,b):
        D={0:1,1:1}
        for i,T in enumerate(tables):
            E={0:0,1:0}
            for t in T:
                val=1 if i==0 else D[int(seams[i-1][1] in t)]
                out=0 if i==len(tables)-1 else int(seams[i][0] in t)
                if i==j and out!=b:continue
                E[out]+=val
            D=E
        return sum(D.values())
    supports=[[b for b in (0,1) if pin_count(j,b)] for j in range(len(seams))]
    if total:
        assert all(x==[0] for x in supports)
    return {'seam_supports':supports,'cut_pairs':len(cuts),'candidate_shores':len(shores),'local_table_sizes':list(map(len,tables)),'count':sum(D.values()),'memo_states':dp.cache_info().currsize}
if __name__=='__main__':
    out=[]
    for m in (1,2,3,4):
        for d in (0,1):
            C,N,h=build(m,d);r=discover(C);assert r['count']==(0 if d else 3**m);out.append(dict(m=m,SAT=not d,N=N,sha256=h,**r))
    print(json.dumps(out,indent=2))
