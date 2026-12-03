"""Gauge-independent signed balance deletion; exact NAE energy. NetworkX 3.x.
Run: python polycrystal_balance_check.py > polycrystal_balance_results.jsonl
"""
import itertools as it, random, time, tracemalloc, hashlib, json, collections as co
import networkx as nx

def gauge(G):
    q={}
    for v in sorted(G):
        if v in q: continue
        q[v]=0; stack=[v]
        while stack:
            u=stack.pop()
            for w,e in G[u].items():
                b=q[u]^e['b']
                if w in q:
                    if q[w]!=b:return None
                else:q[w]=b;stack.append(w)
    return q

def compress(G,X,k,stats):
    R=G.subgraph(set(G)-X); q=gauge(R); assert q is not None
    # 0/1 are retained gauges, 2 denotes deletion.
    X=sorted(X); inf=len(G)+1
    for a in it.product((2,0,1),repeat=len(X)):
        stats['compression_states']+=1
        I={v for v,b in zip(X,a) if b==2}; A={v:b for v,b in zip(X,a) if b!=2}
        if len(I)>k or any(A[u]^A[v]!=e['b'] for u,v,e in G.subgraph(A).edges(data=True)):continue
        F=nx.DiGraph();s=(-1,0);t=(-1,1);F.add_nodes_from((s,t))
        for v in R:F.add_edge((v,0),(v,1),capacity=1)
        for u,v in R.edges():
            F.add_edge((u,1),(v,0),capacity=inf);F.add_edge((v,1),(u,0),capacity=inf)
        for u,b in A.items():
            for v,e in G[u].items():
                if v not in R:continue
                flip=b^e['b']^q[v]
                if flip:F.add_edge((v,1),t,capacity=inf)
                else:F.add_edge(s,(v,0),capacity=inf)
        stats['separator_cuts']+=1
        c,(L,U)=nx.minimum_cut(F,s,t,flow_func=nx.algorithms.flow.edmonds_karp)
        if c+len(I)<=k:
            D=I|{v for v in R if (v,0) in L and (v,1) in U}
            assert len(D)==c+len(I) and gauge(G.subgraph(set(G)-D)) is not None
            return D
    return None

def deletion(G,k,stats):
    D=set();prefix=set()
    for v in sorted(G):
        prefix.add(v);P=G.subgraph(prefix)
        if gauge(P.subgraph(prefix-D)) is not None:continue
        D.add(v)
        if len(D)>k:
            stats['compressions']+=1;D=compress(P,D,k,stats)
            if D is None:return None
    return D

def solve(G,D,stats,pins=None):
    pins=pins or {}; R=set(G)-set(D)-set(pins);q=gauge(G.subgraph(R));assert q is not None
    best=None; witness=None; free=sorted(set(D)-set(pins));s=-1;t=-2
    for bits in it.product((0,1),repeat=len(free)):
        A=dict(pins);A.update(zip(free,bits));C=0;F=nx.DiGraph();F.add_nodes_from([s,t,*R])
        def add(u,v,w):
            if w:F.add_edge(u,v,capacity=w+(F[u][v]['capacity'] if F.has_edge(u,v) else 0))
        for u,v,e in G.edges(data=True):
            b,w=e['b'],e['w']
            if u in A and v in A:C+=w*((A[u]^A[v])!=b)
            elif u in R and v in R:
                assert q[u]^q[v]==b;add(u,v,w);add(v,u,w)
            else:
                if u in R:u,v=v,u
                want=A[u]^b^q[v]
                if want:add(v,t,w)
                else:add(s,v,w)
        stats['energy_cuts']+=1
        c,(L,U)=nx.minimum_cut(F,s,t,flow_func=nx.algorithms.flow.edmonds_karp)
        if best is None or C+c<best:
            best=C+c;witness=A|{v:q[v]^(v in U) for v in R}
    assert best==energy(G,witness)
    return best,witness

def energy(G,a):return sum(e['w']*((a[u]^a[v])!=e['b']) for u,v,e in G.edges(data=True))
def naive(G):
    q={}
    for root in sorted(G):
        if root in q:continue
        q[root]=0;stack=[root]
        while stack:
            u=stack.pop()
            for v,e in sorted(G[u].items()):
                if v not in q:q[v]=q[u]^e['b'];stack.append(v)
    B=nx.Graph((u,v) for u,v,e in G.edges(data=True) if q[u]^q[v]!=e['b'])
    return B.number_of_edges(),len(nx.max_weight_matching(B,maxcardinality=True))

def adapter(F,n):return [c for i,(a,b,c) in enumerate(F,n+2) for c in ((a,b,i),(-i,c,n+1))]
def nae_energy(F,a):return sum(len({a[abs(x)]^(x<0) for x in c})==1 for c in F)
def to_graph(F):
    # W=|F|+2E, then opposite preferences are combined exactly.
    G=nx.Graph();G.add_nodes_from(abs(x) for c in F for x in c);P=co.defaultdict(lambda:[0,0]);off=0
    for c in F:
        for x,y in it.combinations(c,2):P[tuple(sorted((abs(x),abs(y))))][1^(x<0)^(y<0)]+=1
    for (u,v),(a,b) in P.items():
        off+=min(a,b)
        if a!=b:G.add_edge(u,v,b=int(b>a),w=abs(b-a))
    return G,off

def pair_source(G):
    z=max(G,default=0);F=[]
    for u,v,e in G.edges(data=True):
        assert e['w']==1;z+=1;v=v if e['b']==1 else -v;F.extend(((u,v,z),(u,v,-z)))
    return F

def minfill(G):
    G=G.copy();width=fill=0
    while G:
        v=min(G,key=lambda v:(sum(not G.has_edge(a,b) for a,b in it.combinations(G[v],2)),G.degree(v),v));N=list(G[v]);width=max(width,len(N))
        for a,b in it.combinations(N,2):
            if not G.has_edge(a,b):G.add_edge(a,b);fill+=1
        G.remove_node(v)
    return width,fill

def dpll(F,cap=100000):
    nodes=0
    def rec(F):
        nonlocal nodes
        nodes+=1
        if nodes>cap:raise TimeoutError
        while True:
            if not F:return True
            if any(not c for c in F):return False
            unit=next((c[0] for c in F if len(c)==1),None)
            if unit is None:break
            F=[tuple(x for x in c if x!=-unit) for c in F if unit not in c]
        v=min(F,key=len)[0]
        return rec(F+[(v,)]) or rec(F+[(-v,)])
    try:return rec(F),nodes
    except TimeoutError:return None,nodes

def stats():return dict(compression_states=0,separator_cuts=0,compressions=0,energy_cuts=0)
def emit(x):print(json.dumps(x),flush=True)
def blocksolve(G,k,stats):
    # Zero-field energy is invariant under componentwise complement.
    B=[G.subgraph(v).copy() for v in nx.biconnected_components(G)]
    stats['blocks']=len(B);stats['max_block_backdoor']=0
    tree=nx.Graph();tree.add_nodes_from(range(len(B)));owner=co.defaultdict(list)
    for i,H in enumerate(B):
        for v in H:owner[v].append(i)
    for v,ii in owner.items():
        if len(ii)>1:
            for i in ii:tree.add_edge(i,('art',v))
    assert nx.is_forest(tree)
    solutions={};total=0
    for i,H in enumerate(B):
        D=deletion(H,k,stats)
        if D is None:return None
        stats['max_block_backdoor']=max(stats['max_block_backdoor'],len(D))
        cost,a=solve(H,D,stats);total+=cost;solutions[i]=a
    out={}
    for C in nx.connected_components(tree):
        root=min(i for i in C if isinstance(i,int));queue=[(root,None)]
        while queue:
            i,parent=queue.pop();a=solutions[i];flip=0 if parent is None else out[parent[1]]^a[parent[1]]
            for v,b in a.items():
                if v in out:assert out[v]==b^flip
                out[v]=b^flip
            for j in tree[i]:
                if j!=parent:
                    queue.extend((z,j) for z in tree[j] if z!=i)
    out.update({v:0 for v in G if v not in out});assert total==energy(G,out)
    return total,out

def independent_milp(G):
    # Binary spin bits and binary XOR edge indicators, four inequalities per edge.
    import numpy as np
    from scipy.optimize import milp, Bounds, LinearConstraint
    from scipy.sparse import lil_matrix
    V=list(G);idx={v:i for i,v in enumerate(V)};E=list(G.edges(data=True));n=len(V);m=len(E)
    c=np.zeros(n+m);A=lil_matrix((4*m,n+m));U=np.zeros(4*m);offset=0
    for j,(u,v,e) in enumerate(E):
        i,h=idx[u],idx[v];z=n+j
        for row,abc,rhs in ((0,(1,-1,-1),0),(1,(-1,1,-1),0),(2,(-1,-1,1),0),(3,(1,1,1),2)):
            for col,val in zip((i,h,z),abc):A[4*j+row,col]=val
            U[4*j+row]=rhs
        c[z]=e['w']*(1 if e['b']==0 else -1);offset+=e['w']*e['b']
    r=milp(c,integrality=np.ones(n+m),bounds=Bounds(0,1),constraints=LinearConstraint(A.tocsr(),-np.inf,U),options={'time_limit':30,'mip_rel_gap':0})
    assert r.success and r.mip_gap==0
    return round(r.fun+offset)

def main():
    checks=0
    for seed in range(100):
        rng=random.Random(seed);n=6;G=nx.Graph();G.add_nodes_from(range(1,n+1))
        for u,v in it.combinations(G,2):
            if rng.random()<.55:G.add_edge(u,v,b=rng.randrange(2),w=rng.randrange(1,6))
        true=min(k for k in range(n+1) if any(gauge(G.subgraph(set(G)-set(D))) is not None for D in it.combinations(G,k)))
        for k in range(true+1):
            D=deletion(G,k,stats());assert (D is not None)==(k==true);checks+=1
        best,a=solve(G,D,stats());assert best==min(energy(G,dict(zip(G,b))) for b in it.product((0,1),repeat=n));checks+=1
        z=blocksolve(G,true,stats());assert z is not None and z[0]==best;checks+=1
    emit(dict(type='regression',seed_range=[0,99],comparisons=checks,discrepancies=0))
    for m in (4,8,16,32):
        # Hub 1 connects to every vertex; star-first gauge makes complete bipartite defect graph.
        G=nx.Graph();G.add_nodes_from(range(1,2*m+2))
        for v in range(2,2*m+2):G.add_edge(1,v,b=int(v>=m+2),w=1)
        for u,v in it.combinations(range(2,2*m+2),2):G.add_edge(u,v,b=0,w=1)
        bench('mixed_clique',m,G,pair_source(G),1)
    for n in (9,16,36,64):
        G=nx.Graph(nx.margulis_gabber_galil_graph(int(n**.5)));G.remove_edges_from(list(nx.selfloop_edges(G)));G=nx.convert_node_labels_to_integers(G,first_label=2);G.add_node(1)
        for u,v in G.edges():G[u][v].update(b=0,w=1)
        for v in list(G):
            if v!=1:G.add_edge(1,v,b=v%2,w=1)
        bench('mixed_expander',n,G,pair_source(G),1)
    for m in (8,32):
        G=nx.complete_graph(range(1,2*m+2));q={v:v%2 for v in G}
        for u,v in G.edges():G[u][v].update(b=q[u]^q[v],w=1)
        bench('mixed_balanced',m,G,pair_source(G),1,expected=0)
    for count in (2,4,8,16):
        G=nx.Graph();G.add_node(1);nxt=2;expected=0
        for i in range(count):
            # Alternate planar wheels (rim cycle) and nonplanar K5 grains.
            m=4 if i%2 else 6;vs=list(range(nxt,nxt+m+1));nxt+=m+1;hub=vs[0];rim=vs[1:]
            for v in rim:G.add_edge(hub,v,b=(v-rim[0])%2,w=1)
            ee=it.combinations(rim,2) if i%2 else zip(rim,rim[1:]+rim[:1])
            for u,v in ee:G.add_edge(u,v,b=0,w=1)
            G.add_edge(1,rim[0],b=0,w=1);expected+=m//2
        bench('heterogeneous',count,G,pair_source(G),1,expected=expected)
    for n in (12,18,24,36):
        rng=random.Random(900+n);F=[tuple(v*rng.choice((-1,1)) for v in rng.sample(range(1,n+1),3)) for _ in range(round(n*4.26))];A=adapter(F,n);G,off=to_graph(A);bench('random3',900+n,G,A,2,F,off)
    for n in (12,24,48,96):
        rng=random.Random(800+n);F=[tuple((1+(i+j)%n)*rng.choice((-1,1)) for j in (0,1,3)) for i in range(n)];G,off=to_graph(F);bench('linear_read3',800+n,G,F,2,None,off)

def bench(kind,seed,G,F,k,original=None,off=None,expected=None):
    raw=json.dumps(F,separators=(',',':')).encode();t=time.perf_counter();tracemalloc.start();S=stats()
    G,off=to_graph(F)
    G.remove_nodes_from(list(nx.isolates(G)));p=time.perf_counter();bad,lb=naive(G);w,fill=minfill(G);d=time.perf_counter()
    # Triangle hitting gives sound early rejection only in certified linear family.
    if kind=='linear_read3' and len(F)>3*k:D=None;early='triangle_hitting'
    elif kind=='heterogeneous':D=None;early=None
    else:D=deletion(G,k,S);early=None
    e=time.perf_counter();best=None;label=None
    if kind=='heterogeneous':result=blocksolve(G,k,S)
    else:result=solve(G,D,S) if D is not None else None
    if result is not None:
        value,a=result;best=(value+off-len(F))//2;assert 2*best==value+off-len(F)
        assert best==nae_energy(F,co.defaultdict(int,a));label=best==0
        if expected is not None:assert best==expected
    elapsed=time.perf_counter()-t;peak=tracemalloc.get_traced_memory()[1];tracemalloc.stop()
    # Independent decision: opposite-auxiliary pair controls reduce to signed parity (derive from source).
    bt=time.perf_counter()
    if kind.startswith('mixed') or kind=='heterogeneous':
        P=nx.Graph();P.add_nodes_from(G);assert len(F)%2==0
        for c1,c2 in zip(F[::2],F[1::2]):
            assert c1[:2]==c2[:2] and c1[2]==-c2[2];u,v=c1[:2];P.add_edge(abs(u),abs(v),b=1^(u<0)^(v<0))
        base=gauge(P) is not None;nodes=None
    else:base,nodes=dpll([c for C in F for c in (C,tuple(-x for x in C))])
    if original is not None:
        orig,_=dpll(original);assert orig==base or orig is None or base is None
    else:orig=None
    if label is not None and base is not None:assert label==base
    lower=None
    if kind.startswith('mixed'):
        left={v for v in G[1] if G[1][v]['b']==0};right=set(G[1])-left
        K=nx.Graph((u,v) for u in left for v in G[u] if v in right and G[u][v]['b']==0);lower=len(nx.max_weight_matching(K,maxcardinality=True));assert best>=lower
        if best==lower:expected=lower
        elif len(G)<=17:
            expected=min(energy(G,dict(zip(G,b))) for b in it.product((0,1),repeat=len(G)));expected=(expected+off-len(F))//2;assert best==expected
        else:
            expected=(independent_milp(G)+off-len(F))//2;assert best==expected
    emit(dict(type='benchmark',kind=kind,seed=seed,source_sha256=hashlib.sha256(raw).hexdigest(),N=8*len(json.dumps(original,separators=(',',':')).encode()) if original is not None else 8*len(raw),compiled_N=8*len(raw),original_sha256=hashlib.sha256(json.dumps(original,separators=(',',':')).encode()).hexdigest() if original is not None else None,independent_optimum=expected,independent_lower=lower,active=len(G),edges=G.number_of_edges(),cycle_rank=G.number_of_edges()-len(G)+nx.number_connected_components(G),fixed_gauge_defects=bad,fixed_gauge_cover_lb=lb,cap=k,backdoor=None if D is None else len(D),early=early,width=w,fill=fill,minimum=best,baseline=base,original_baseline=orig,baseline_nodes=nodes,baseline_s=time.perf_counter()-bt,preprocess_s=p-t,diagnostics_s=d-p,discovery_s=e-d,total_s=elapsed,peak_bytes=peak,**S))
if __name__=='__main__':main()
