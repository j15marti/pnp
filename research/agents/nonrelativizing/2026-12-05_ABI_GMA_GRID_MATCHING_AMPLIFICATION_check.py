"""Finite controls for ABI-GMA: 3-edge-connected simultaneous static-rank obstruction.
Requires networkx and sympy. This is not a general SAT solver or runtime benchmark.
"""
import itertools as it
import networkx as nx
from sympy import Matrix
C=[(2,3,4),(3,4,5),(4,5,6),(5,6,7),(6,7,2),(9,10,11),(10,11,12),(11,12,13),(12,13,14),(13,14,9),(15,16,17),(16,17,18),(17,18,19),(18,19,20),(19,20,15),(0,1,8),(1,7,14),(2,20,0),(8,0,15),(8,9,1),(10,16,3)]
LABEL=[7,9,5,8,6,5,8,6,10,7,2,1,7,2,1,9,3,4,9,3,4]
MODEL=[{3,6,7},{2,5,9},{2,4,6,10},{1,4,8,10},{1,3,5,10}]
H=nx.Graph();H.add_edges_from((i,21+j) for i,row in enumerate(C) for j in row)
plan,emb=nx.check_planarity(H); assert plan and nx.edge_connectivity(H)==3 and nx.is_bipartite(H)
assert set(dict(H.degree()).values())=={3}
def rank2(rows):
    piv={}
    for x in rows:
        while x:
            k=x.bit_length()-1
            if k not in piv: piv[k]=x;break
            x^=piv[k]
    return len(piv)
# The five consecutive triples in each six-variable group enforce period 3.
models=[]
for choices in it.product(range(3),repeat=3):
    for extra in it.product(range(2),repeat=3):
        v=[0]*21
        for start,j in zip((2,9,15),choices):
            for i in (start+j,start+j+3):v[i]=1
        for i,b in zip((0,1,8),extra):v[i]=b
        if all(sum(v[i] for i in c)==1 for c in C):models.append(tuple(v))
assert set(models)=={tuple(int(j in s) for j in LABEL) for s in MODEL}
cols={j:tuple(int(j in s) for s in MODEL) for j in range(1,11)}
assert len(set(cols.values()))==10 and all(0 in c and 1 in c for c in cols.values())
assert all(tuple(1-x for x in c) not in cols.values() for c in cols.values())
for cut,chosen in ((15,10),(20,3)):
    A=Matrix([[int(j in row) for j in range(21)] for i,row in enumerate(C) if i!=cut]);K=A.nullspace()
    assert A.rank()==17 and all(sum(v[j] for j in C[cut])==0 for v in K)
    assert all(all(v[i]==v[j] for v in K) for i in range(21) for j in range(21) if LABEL[i]==LABEL[j])
    sig={tuple(v[j] for j in C[cut]) for v in models};assert sig=={(1,0,0),(0,1,0),(0,0,1)}
    fiber=[s for s in MODEL if chosen in s]
    assert len(fiber)==(3 if cut==15 else 2)
    if cut==20:
        assert {3,6,7} in fiber and {1,3,5,10} in fiber
        E={tuple(sorted((LABEL[a],LABEL[b]))) for i,row in enumerate(C) if i!=cut for a,b in it.combinations(row,2)}
        assert all(tuple(sorted((7,j))) in E for j in (1,5,10))
        assert all(any(j in s for s in fiber) and any(j not in s for s in fiber) for j in (1,5,7,10))
    else:
        words=[sum(1<<j for j in s) for s in fiber];assert rank2([x^words[0] for x in words])==2
print('base: 216 configurations, 5 solutions; two exact-one signatures; ranks=17,17; two fibers sizes 3,2')
def base(l):
    G=nx.Graph()
    for p in range(2):
      for i in range(l):
       for j in range(l):
        for d in range(4):G.add_edge((p,i,j,d),(p,i,j,(d+1)%4))
        for d,(di,dj) in enumerate(((-1,0),(0,1),(1,0),(0,-1))):
            a,b=i+di,j+dj
            if 0<=a<l and 0<=b<l:G.add_edge((p,i,j,d),(p,a,b,(d+2)%4))
            else:G.add_edge((p,i,j,d),(1-p,i,j,d))
    return G
def rotate(a,x):
    k=a.index(x);return a[k:]+a[:k]
def expand(G):
    ok,B=nx.check_planarity(G);assert ok and nx.edge_connectivity(G)==3
    color=nx.bipartite.color(G);L=sorted(v for v in G if color[v]);R=sorted(set(G)-set(L));M=nx.bipartite.maximum_matching(G,top_nodes=L)
    assert len(M)==len(G)
    F=nx.Graph();F.add_nodes_from(('R',v) for v in R);ports={};pieces=[];assignment={};counts=[0,0]
    for i,v in enumerate(L):
        t=i%2;cut,chosen=((15,10),(20,3))[t];counts[t]+=1
        piece={('P',i,u) for u in H if u!=cut};pieces.append(piece)
        F.add_edges_from((('P',i,a),('P',i,b)) for a,b in H.edges if cut not in (a,b))
        target=next(21+j for j in C[cut] if LABEL[j]==chosen)
        a=rotate(list(B.neighbors_cw_order(v)),M[v]);b=rotate(list(emb.neighbors_cw_order(cut)),target)
        for r,u in zip(a,b):
            F.add_edge(('R',r),('P',i,u));ports[(v,r)]=('P',i,u)
        model=next(s for s in MODEL if chosen in s)
        for j in range(21):assignment[('P',i,21+j)]=int(LABEL[j] in model)
    assert nx.is_connected(F) and nx.is_bipartite(F) and nx.check_planarity(F)[0] and set(dict(F.degree()).values())=={3}
    assert len(assignment)==21*len(L) and all(sum(assignment[u] for u in F[v])==1 for v in F if v not in assignment)
    assert all(sum((u in piece)!=(v in piece) for u,v in F.edges)==3 for piece in pieces)
    return F,L,R,M,counts,ports,pieces

def cycle_rank(G,L,R,M):
    # Contract matching edges; each directed arc is a nonmatching edge.
    D=nx.DiGraph();D.add_nodes_from(L);edges=[]
    for u in L:
        for r in G[u]:
            if M[u]!=r:edges.append((u,M[r]));D.add_edge(u,M[r])
    assert len(edges)==len(set(edges)) and nx.is_strongly_connected(D)
    ix={e:i for i,e in enumerate(edges)};root=L[0]
    def bits(path):
        z=0
        for e in zip(path,path[1:]):z^=1<<ix[e]
        return z
    a={u:bits(nx.shortest_path(D,root,u)) for u in L};b={u:bits(nx.shortest_path(D,u,root)) for u in L}
    walks=[a[u]^b[u] for u in L]+[a[u]^(1<<ix[u,v])^b[v] for u,v in edges]
    return rank2(walks)
for l in (2,3,4,5):
    G=base(l);F,L,R,M,counts,ports,pieces=expand(G);m=len(L)
    assert m==4*l*l and cycle_rank(G,L,R,M)==m+1
    # Full expanded graph connectivity check on smallest control; proof handles all sizes.
    if l==2:assert nx.edge_connectivity(F)==3
    print(f'l={l} base_vertices={len(G)} expanded_variables={21*m} static_blocks={counts[0]} claw_blocks={counts[1]} port_span={m+1} local_witness_rank_floor={2*counts[0]+counts[1]}')
print('all finite controls passed')
