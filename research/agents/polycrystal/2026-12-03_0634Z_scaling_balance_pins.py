"""Exact weighted block-cut messages with arbitrary unary costs and boundary pins.
Depends on polycrystal_balance_check.py and NetworkX 3.x.
"""
import itertools as it, random, collections as co, json
import networkx as nx
from polycrystal_balance_check import deletion,gauge,energy,stats

def cut_unary(G,D,U,P):
    R=set(G)-D-set(P);q=gauge(G.subgraph(R));assert q is not None
    free=sorted(D-set(P));s=-1;t=-2;best=None;witness=None
    for bits in it.product((0,1),repeat=len(free)):
        A=P|dict(zip(free,bits));C=sum(U[v][a] for v,a in A.items());F=nx.DiGraph();F.add_nodes_from([s,t,*R])
        def add(u,v,w):
            assert w>=0
            if w:F.add_edge(u,v,capacity=w+(F[u][v]['capacity'] if F.has_edge(u,v) else 0))
        for v in R:
            u0,u1=U[v][q[v]],U[v][q[v]^1];m=min(u0,u1);C+=m;add(s,v,u1-m);add(v,t,u0-m)
        for u,v,e in G.edges(data=True):
            b,w=e['b'],e['w']
            if u in A and v in A:C+=w*((A[u]^A[v])!=b)
            elif u in R and v in R:add(u,v,w);add(v,u,w)
            else:
                if u in R:u,v=v,u
                want=A[u]^b^q[v]
                if want:add(v,t,w)
                else:add(s,v,w)
        c,(L,T)=nx.minimum_cut(F,s,t,flow_func=nx.algorithms.flow.edmonds_karp)
        if best is None or C+c<best:best=C+c;witness=A|{v:q[v]^(v in T) for v in R}
    assert best==energy(G,witness)+sum(U[v][a] for v,a in witness.items())
    return best,witness

def block_messages(G,k,U,P):
    Bs=[G.subgraph(v).copy() for v in nx.biconnected_components(G)];Bs.extend(G.subgraph([v]).copy() for v in nx.isolates(G));I=co.defaultdict(list)
    for i,B in enumerate(Bs):
        for v in B:I[v].append(i)
    T=nx.Graph();T.add_nodes_from(range(len(Bs)))
    for v,ii in I.items():
        if len(ii)>1:
            for i in ii:T.add_edge(i,('a',v))
    assert nx.is_forest(T)
    Ds=[deletion(B,k,stats()) for B in Bs]
    if any(D is None for D in Ds):return None
    M={};W={};total=0;ans={}
    # Large enough finite penalty to encode hard pins without infinity arithmetic.
    H=1+sum(e['w'] for _,_,e in G.edges(data=True))+sum(abs(u[0]-u[1]) for u in U.values())
    V={v:tuple(U[v][a]+H*(v in P and P[v]!=a) for a in (0,1)) for v in G}
    for C in nx.connected_components(T):
        root=min(i for i in C if isinstance(i,int));parent={root:None};order=[root]
        for i in order:
            for j in T[i]:
                if j not in parent:parent[j]=i;order.append(j)
        for i in reversed(order):
            children=[j for j in T[i] if j!=parent[i]]
            if isinstance(i,tuple):
                v=i[1];M[i]=tuple(V[v][a]+sum(M[j][a] for j in children) for a in (0,1));continue
            B=Bs[i];p=parent[i];L={v:V[v] if len(I[v])==1 else (0,0) for v in B}
            for j in children:L[j[1]]=M[j]
            if p is None:
                cost,a=cut_unary(B,Ds[i],L,{});total+=cost;W[i]={None:a}
            else:
                out=[cut_unary(B,Ds[i],L,{p[1]:b}) for b in (0,1)];M[i]=tuple(c for c,_ in out);W[i]={b:a for b,(_,a) in enumerate(out)}
        for i in order:
            if isinstance(i,tuple):continue
            p=parent[i];a=W[i][None if p is None else ans[p[1]]]
            for v,b in a.items():
                if v in ans:assert ans[v]==b
                ans[v]=b
    assert all(ans[v]==b for v,b in P.items())
    assert total==energy(G,ans)+sum(U[v][a] for v,a in ans.items())
    return total,ans

def main():
    checks=0;nonzero=0;max_blocks=0
    for seed in range(200):
        rng=random.Random(6000+seed);G=nx.Graph();G.add_nodes_from(range(1,9))
        # 3 triangles chained by articulations plus a possible bridge/isolate.
        for vs in ((1,2,3),(3,4,5),(5,6,7),(7,8)):
            for u,v in it.combinations(vs,2):
                if rng.random()<.85:G.add_edge(u,v,b=rng.randrange(2),w=rng.randint(1,8))
        U={v:(rng.randint(-4,4),rng.randint(-4,4)) for v in G};P={v:rng.randrange(2) for v in G if rng.random()<.35}
        val,a=block_messages(G,1,U,P)
        brute=min(energy(G,z)+sum(U[v][b] for v,b in z.items()) for bits in it.product((0,1),repeat=len(G)-len(P)) for z in [P|dict(zip(sorted(set(G)-set(P)),bits))])
        assert val==brute;checks+=1;nonzero+=bool(P);max_blocks=max(max_blocks,len(list(nx.biconnected_components(G))))
    print(json.dumps(dict(seed_range=[6000,6199],exhaustive_optimum_checks=checks,pinned_instances=nonzero,max_blocks=max_blocks,discrepancies=0)))
if __name__=='__main__':main()
