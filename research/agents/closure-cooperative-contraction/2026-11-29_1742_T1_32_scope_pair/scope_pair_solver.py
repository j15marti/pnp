"""Exact SAT witness for any strict 2P2N formula with even unsigned-scope multiplicities."""
import collections as co
import networkx as nx

def scope(c):return tuple(sorted(map(abs,c)))
def val(l,x):return x[abs(l)]^(l<0)
def violations(F,x):return sum(not any(val(l,x) for l in c) for c in F)

def solve(F):
    buckets=co.defaultdict(list);counts=co.Counter(l for c in F for l in c)
    vs={abs(l) for c in F for l in c}
    assert all(len(c)==3 and len(set(map(abs,c)))==3 for c in F)
    assert all(counts[v]==counts[-v]==2 for v in vs)
    for c in F:buckets[scope(c)].append(tuple(sorted(c,key=abs)))
    if any(len(b)%2 for b in buckets.values()):return None
    O=[];C=[]
    for _,rows in sorted(buckets.items()):
        for a,b in zip(rows[::2],rows[1::2]):
            O.append(tuple(l for l,r in zip(a,b) if l==-r));C.append(tuple(l for l,r in zip(a,b) if l==r))
    common={abs(l) for c in C for l in c};opposed={abs(l) for c in O for l in c};assert common.isdisjoint(opposed)
    cocc=co.defaultdict(list)
    for i,c in enumerate(C):
        for l in c:cocc[abs(l)].append((i,l))
    assert all(len(a)==2 and a[0][1]==-a[1][1] for a in cocc.values())
    E={i:(o[0],o[1]) for i,o in enumerate(O) if len(o)>=2};switches=0
    def graph():
        G=nx.MultiGraph();G.add_nodes_from(sorted(opposed));G.add_edges_from((abs(a),abs(b),i) for i,(a,b) in sorted(E.items()));return G
    while True:
        G=graph();chosen=None
        for comp in nx.connected_components(G):
            if G.subgraph(comp).number_of_edges()!=len(comp):continue
            for a,b,i in G.subgraph(comp).edges(keys=True):
                if len(O[i])==3:chosen=i;break
            if chosen is not None:break
        if chosen is None:break
        a,b=E[chosen];c=next(l for l in O[chosen] if abs(l) not in (abs(a),abs(b)));assert abs(c) not in nx.node_connected_component(G,abs(a));E[chosen]=(a,c);switches+=1
    groups=[(i,) for i,o in enumerate(O) if len(o)<=1];bad_cycles=[]
    for comp in nx.connected_components(G):
        es=[i for a,b,i in G.subgraph(comp).edges(keys=True)]
        if len(es)!=len(comp):continue
        assert all(len(O[i])==2 for i in es)
        parity=0
        for i in es:
            a,b=E[i];parity^=1^(a<0)^(b<0)
        if parity:bad_cycles.append(tuple(sorted(es)))
    groups+=bad_cycles
    H=nx.Graph();left=[('g',i) for i in range(len(groups))];H.add_nodes_from(left)
    for i,group in enumerate(groups):
        assert sum(len(C[j]) for j in group)>=2
        for j in group:
            for l in C[j]:H.add_edge(('g',i),('v',abs(l)))
    M=nx.algorithms.bipartite.maximum_matching(H,top_nodes=left) if left else {};assert all(g in M for g in left)
    x={v:0 for v in common}
    for i,g in enumerate(groups):
        v=M[('g',i)][1];j,l=next((j,l) for j in g for l in C[j] if abs(l)==v);x[v]=int(l>0)
        if len(O[j])==2:del E[j]
    A=co.defaultdict(list)
    for a,b in E.values():
        d=1^(a<0)^(b<0);A[abs(a)].append((abs(b),d));A[abs(b)].append((abs(a),d))
    for v in sorted(opposed):
        if v in x:continue
        x[v]=0;q=[v]
        for u in q:
            for w,d in A[u]:
                if w not in x:x[w]=x[u]^d;q.append(w)
                else:assert x[w]==x[u]^d
    assert set(x)==vs and violations(F,x)==0
    return x,{'blocks':len(O),'common_variables':len(common),'opposed_variables':len(opposed),'flexible_cycle_switches':switches,'rescued_bad_cycles':len(bad_cycles),'hall_groups':len(groups),'duplicate_clauses':len(F)-len({tuple(sorted(c)) for c in F})}
