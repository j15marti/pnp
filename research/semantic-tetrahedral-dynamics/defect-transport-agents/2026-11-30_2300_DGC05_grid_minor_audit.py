import networkx as nx
import hashlib, json, itertools

def grid(r):
    n=24*r*r
    V=[[(24*(i//24)+(i%24+d)%24) for d in (-1,0,1)] for i in range(n)]
    def swap(u,i,v,j):
        a=24*u+i; b=24*v+j; ca=24*u+(i+1)%24; cb=24*v+(j+1)%24
        V[a].remove(ca); V[b].remove(cb); V[a].append(cb); V[b].append(ca)
    for i in range(r):
        for j in range(r):
            u=i*r+j
            if j+1<r: swap(u,8,u+1,20)
            if i+1<r: swap(u,14,u+r,2)
    return [sorted(c) for c in V]

def audit(r):
    V=grid(r); n=len(V); G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+j) for i,cs in enumerate(V) for j in cs)
    assert nx.is_connected(G) and nx.check_planarity(G)[0] and all(d==3 for _,d in G.degree())
    H=nx.Graph(); H.add_nodes_from(range(r*r))
    for a,b in G.edges:
        if a>=n: a,b=b,a
        u=a//24;v=(b-n)//24
        if u!=v:H.add_edge(u,v)
    expected=nx.grid_2d_graph(r,r);expected=nx.relabel_nodes(expected,lambda t:t[0]*r+t[1]);assert set(map(frozenset,H.edges))==set(map(frozenset,expected.edges))
    for u in H:
        nodes=list(range(24*u,24*u+24))+list(range(n+24*u,n+24*u+24));assert nx.is_connected(G.subgraph(nodes))
    for phase in (0,1):
        a=occ(V,[i for i in range(n) if i%3==phase]);assert a==[1]*n
    s=json.dumps(V,separators=(',',':')).encode();return {'r':r,'n':n,'N':8*len(s),'sha256':hashlib.sha256(s).hexdigest(),'minor_vertices':r*r,'minor_edges':H.number_of_edges(),'verified_witnesses':2}

B=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]
P=[sorted([(i-1)%12,i,(i+1)%12]) for i in range(12)]

def occ(V,selected):
    a=[0]*len(V)
    for v in selected:
        for c in V[v]:a[c]+=1
    return a

def paired(r):
    assert all(occ(B,q)!=[1]*12 for q in itertools.combinations(range(12),4))
    bpack=next(q for q in itertools.combinations(range(12),3) if max(occ(B,q))<=1)
    out=[]
    for label,U,pack in [('SAT',P,tuple(i for i in range(12) if i%3==1)),('UNSAT',B,bpack)]:
        V=grid(r);n=len(V);W=[a.copy() for a in V]+[[n+c for c in a] for a in U]
        assert 1 in W[0] and n+1 in W[n]
        W[0].remove(1);W[n].remove(n+1);W[0].append(n+1);W[n].append(1);W=[sorted(a) for a in W]
        phase=0 if 0 in pack else 1
        selected=[i for i in range(n) if i%3==phase]+[n+i for i in pack]
        a=occ(W,selected);assert max(a)<=1 and a.count(0)==(0 if label=='SAT' else 3)
        G=nx.Graph();m=len(W);G.add_nodes_from(range(2*m));G.add_edges_from((i,m+j) for i,cs in enumerate(W) for j in cs)
        assert nx.check_planarity(G)[0] and nx.is_connected(G) and all(d==3 for _,d in G.degree())
        for u in range(r*r):
            nodes=list(range(24*u,24*u+24))+list(range(m+24*u,m+24*u+24));assert nx.is_connected(G.subgraph(nodes))
        cross=[(i,j) for i,cs in enumerate(W) for j in cs if (i<n)!=(j<n)];assert cross==[(0,n+1),(n,1)]
        s=json.dumps(W,separators=(',',':')).encode();out.append({'label':label,'r':r,'n':m,'N':8*len(s),'sha256':hashlib.sha256(s).hexdigest(),'defects':a.count(0),'base_pack':list(pack),'grid_phase':phase})
    return out

if __name__=='__main__':
    print(json.dumps([audit(r) for r in [2,3,4,5,8,12]],indent=2))
    print(json.dumps([x for r in [2,4,8,12] for x in paired(r)],indent=2))
