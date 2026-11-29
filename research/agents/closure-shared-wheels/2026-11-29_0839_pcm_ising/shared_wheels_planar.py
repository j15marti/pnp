"""Exact zero-field signed Ising contraction and planar-dual terminal.
Input terms C + sum J_uv s_u s_v, spins +/-1; integer coefficients.
This pilot uses NetworkX for planarity and weighted perfect matching.
"""
import itertools, random, json
from fractions import Fraction
import networkx as nx

def energy(C,G,s):
    return C+sum(d['weight']*s[u]*s[v] for u,v,d in G.edges(data=True))

def reduce_stars(C,G):
    G=G.copy(); trace=[]; checks=0
    while True:
        v=min((v for v in G if G.degree(v)<=3),key=lambda v:(G.degree(v),v),default=None)
        if v is None: break
        ns=sorted((u,G[v][u]['weight']) for u in G[v]); d=len(ns)
        vals=[(s,-abs(sum(j*t for (_,j),t in zip(ns,s)))) for s in itertools.product((-1,1),repeat=d)]
        checks+=len(vals); C+=Fraction(sum(z for _,z in vals),2**d)
        G.remove_node(v)
        for a in range(d):
            for b in range(a):
                u,w=ns[a][0],ns[b][0]
                j=Fraction(sum(z*s[a]*s[b] for s,z in vals),2**d)
                j+=G[u][w]['weight'] if G.has_edge(u,w) else 0
                if j: G.add_edge(u,w,weight=j)
                elif G.has_edge(u,w): G.remove_edge(u,w)
        trace.append((v,ns))
    return C,G,trace,checks

def lift(s,trace):
    s=dict(s)
    for v,ns in reversed(trace): s[v]=-1 if sum(j*s[u] for u,j in ns)>0 else 1
    return s

def planar_min(C,G):
    """Exact planar zero-field minimum by a dual minimum T-join. G simple."""
    answer={}; total=C
    for vertices in nx.connected_components(G):
        H=G.subgraph(vertices).copy(); ok,emb=nx.check_planarity(H)
        if not ok: return None
        if not H.edges: answer.update({v:1 for v in H}); continue
        face={}; seen=set(); nf=0
        for u,v in emb.edges():
            if (u,v) in seen: continue
            f=emb.traverse_face(u,v,seen)
            for a,b in zip(f,f[1:]+f[:1]): face[a,b]=nf
            nf+=1
        D=nx.Graph(); D.add_nodes_from(range(nf)); odd=set(); pref={}; W=0
        for u,v,d in H.edges(data=True):
            j=d['weight']; W+=abs(j); p=int(j>0); pref[frozenset((u,v))]=p
            a,b=face[u,v],face[v,u]
            if p: odd.symmetric_difference_update([a]); odd.symmetric_difference_update([b])
            if a!=b and (not D.has_edge(a,b) or D[a][b]['weight']>abs(j)):
                D.add_edge(a,b,weight=abs(j),primal=frozenset((u,v)))
        K=nx.Graph(); K.add_nodes_from(odd); paths={}
        for a in sorted(odd):
            dist,pp=nx.single_source_dijkstra(D,a,weight='weight')
            for b in sorted(odd):
                if a<b: K.add_edge(a,b,weight=dist[b]); paths[a,b]=pp[b]
        matching=nx.min_weight_matching(K); assert 2*len(matching)==len(odd)
        T=set()
        for a,b in matching:
            pp=paths[min(a,b),max(a,b)]
            for u,v in zip(pp,pp[1:]): T.symmetric_difference_update([D[u][v]['primal']])
        bits={next(iter(H)):0}; queue=list(bits)
        for u in queue:
            for v in H[u]:
                e=frozenset((u,v)); want=bits[u]^pref[e]^int(e in T)
                if v in bits: assert bits[v]==want
                else: bits[v]=want; queue.append(v)
        s={u:1-2*b for u,b in bits.items()}; answer.update(s)
        total+=-W+2*sum(abs(H[u][v]['weight']) for u,v in map(tuple,T))
    assert total==energy(C,G,answer)
    return total,answer

def brute(C,G):
    vs=list(G); return min(energy(C,G,dict(zip(vs,s))) for s in itertools.product((-1,1),repeat=len(vs)))

def main():
    rng=random.Random(20261129); tested=0; star_checks=0; planar_tests=0
    for n in range(2,11):
        for trial in range(20):
            G=nx.gnp_random_graph(n,rng.random()*.65,seed=rng.randrange(2**32)); C=rng.randrange(12)
            for u,v in G.edges: G[u][v]['weight']=rng.choice([-6,-4,-2,2,4,6])
            r,H,t,c=reduce_stars(C,G); star_checks+=c
            assert brute(C,G)==brute(r,H)
            if nx.check_planarity(H)[0]:
                val,s=planar_min(r,H); assert val==brute(C,G)==energy(C,G,lift(s,t)); planar_tests+=1
            if nx.check_planarity(G)[0]:
                val,s=planar_min(C,G); assert val==brute(C,G); planar_tests+=1
            tested+=1
    grids=[]
    for k in [4,8,16,24]:
        for unsat in [False,True]:
            G=nx.convert_node_labels_to_integers(nx.grid_2d_graph(k,k)); C=G.number_of_edges()
            for u,v in G.edges: G[u][v]['weight']=-1
            if unsat: G[0][1]['weight']=1
            val,s=planar_min(C,G); assert val==2*unsat
            grids.append(dict(k=k,vertices=len(G),edges=G.number_of_edges(),expected=int(unsat)*2,minimum=int(val)))
    print(json.dumps(dict(random_graphs=tested,star_table_evaluations=star_checks,planar_brute_comparisons=planar_tests,grid_controls=grids),indent=2))
if __name__=='__main__': main()
