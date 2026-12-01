"""Exact signed-graph iterative compression; uses audit.py for chart/cut."""
import itertools as it, random, json, time
import networkx as nx
from audit import gauge, chart, qubo, grid, cutsolve

def compress(V,edges,X,k,stats):
    X=sorted(X);U=sorted(set(V)-set(X));G=gauge(len(V),edges,set(X));assert G is not None
    # V is the prefix 0,...,len(V)-1
    E=[(i,j,int(v>0)) for (i,j),v in edges.items()]
    UU=[(i,j) for i,j,t in E if i not in X and j not in X]
    for state in it.product((-1,0,1),repeat=len(X)):
        stats['states']+=1
        D={i for i,v in zip(X,state) if v==-1};B={i:v for i,v in zip(X,state) if v!=-1}
        if len(D)>k:continue
        if any(i in B and j in B and (B[i]^B[j])!=t for i,j,t in E):continue
        force=[set(),set()]
        for i,j,t in E:
            if j in B and i in G:i,j=j,i
            if i in B and j in G:force[B[i]^t^G[j]].add(j)
        H=nx.DiGraph();H.add_nodes_from(['s','t']);inf=len(V)+1
        for u in U:H.add_edge((u,0),(u,1),capacity=1)
        for i,j in UU:
            H.add_edge((i,1),(j,0),capacity=inf);H.add_edge((j,1),(i,0),capacity=inf)
        for u in force[0]:H.add_edge('s',(u,0),capacity=inf)
        for u in force[1]:H.add_edge((u,1),'t',capacity=inf)
        stats['flows']+=1
        val,(S,T)=nx.minimum_cut(H,'s','t');
        if val+len(D)>k:continue
        D|={u for u in U if (u,0) in S and (u,1) in T}
        assert len(D)<=k and gauge(len(V),edges,D) is not None
        return D
    return None

def find(r,b,k):
    X=set();stats={'states':0,'flows':0}
    for n in range(1,r+1):
        e={ij:v for ij,v in b.items() if max(ij)<n};X.add(n-1)
        if len(X)>k:
            X=compress(range(n),e,X,k,stats)
            if X is None:return None,stats
    assert gauge(r,b,X) is not None
    return X,stats

def main():
    rng=random.Random(1404);checks=0
    for t in range(200):
        r=1+t%8;b={(i,j):rng.choice([-1,1]) for i,j in it.combinations(range(r),2) if rng.random()<.45}
        for k in range(min(3,r)+1):
            X,st=find(r,b,k)
            ref=any(gauge(r,b,set(D)) is not None for D in it.combinations(range(r),k))
            assert (X is not None)==ref;checks+=1
    print('random comparisons',checks,flush=True)
    for g,cap in [(2,1),(3,3),(4,6)]:
        c,K=chart(grid(g));C,a,b=qubo(c,K);r=len(a)
        for k in [cap-1,cap]:
            t=time.time();X,st=find(r,b,k);print(json.dumps(dict(grid=g,r=r,cap=k,guard=sorted(X) if X is not None else None,**st,seconds=time.time()-t)),flush=True)
if __name__=='__main__':main()
