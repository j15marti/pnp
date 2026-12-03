import collections as C, itertools as I, random, time, tracemalloc, json, hashlib, math
import networkx as nx
import numpy as np

def nae_val(c,a): return len({a[abs(x)] ^ (x<0) for x in c})>1

def matching(F, fixed=None, weights=None):
    fixed=fixed or {}; weights=[1]*len(F) if weights is None else weights; M=nx.Graph(); occ=C.defaultdict(list); mandatory=set(); bonus=sum(weights)+1; base=0
    for i,c in enumerate(F):
        f=sum(fixed[abs(x)] ^ (x<0) for x in c if abs(x) in fixed)
        free=[x for x in c if abs(x) not in fixed]; sat=lambda k:weights[i]*int(0<k<len(c));base+=sat(f)
        for j,x in enumerate(free):
            p=('p',i,j);mandatory.add(p);occ[abs(x)].append((p,x<0))
            for k in range(len(free)):
                M.add_edge(p,('s',i,k),weight=bonus+sat(f+k+1)-sat(f+k))
    for x,L in occ.items():
        if len(L)==1:M.add_edge(L[0][0],('d',x),weight=bonus)
        elif len(L)==2:
            (p,s),(q,t)=L
            if s==t:M.add_edge(p,q,weight=2*bonus)
            else:
                z=('z',x);mandatory.add(z);M.add_edge(p,z,weight=2*bonus);M.add_edge(q,z,weight=2*bonus)
        else: raise ValueError('high occurrence')
    pairs=nx.max_weight_matching(M); mate={v:w for a,b in pairs for v,w in [(a,b),(b,a)]}
    assert mandatory<=mate.keys()
    a=dict(fixed)
    for x,L in occ.items():
        values=[int(mate[p][0]=='s') ^ s for p,s in L]; assert len(set(values))==1;a[x]=values[0]
    score=sum(w*nae_val(c,a) for w,c in zip(weights,F))
    assert sum(M.edges[e]['weight'] for e in pairs)-bonus*len(mandatory)+base==score
    return sum(weights)-score,a,len(M),M.number_of_edges()

def dpll(F):
    calls=0
    def solve(F,a):
        nonlocal calls;calls+=1
        while True:
            if not F:return a
            if any(not c for c in F):return None
            l=next((c[0] for c in F if len(c)==1),None)
            if l is None:break
            a[abs(l)]=int(l>0);F=[tuple(x for x in c if x!=-l) for c in F if l not in c]
        x=C.Counter(abs(x) for c in F for x in c).most_common(1)[0][0]
        for l in [x,-x]:
            out=solve([tuple(y for y in c if y!=-l) for c in F if l not in c],dict(a)|{x:int(l>0)})
            if out is not None:return out
        return None
    a=solve(F,{});return a,calls

def cnf_nae(F):return [c for d in F for c in (d,tuple(-x for x in d))]
def check_cnf(F,a):return all(any(a.get(abs(x),0)^(x<0) for x in c) for c in F)
def reduce_3(F,n):
    g=n+len(F)+1;return [(a,b,n+i+1) for i,(a,b,c) in enumerate(F)]+[(-(n+i+1),c,g) for i,(a,b,c) in enumerate(F)],g

def primal(F,fixed):
    G=nx.Graph()
    for c in F:
        v=[abs(x) for x in c if abs(x) not in fixed];G.add_nodes_from(v);G.add_edges_from(I.combinations(v,2))
    return G

def minfill(G):
    G=G.copy();order=[];width=fill=0;cells=0
    while G:
        def key(v):
            ns=list(G[v]);return (sum(not G.has_edge(x,y) for x,y in I.combinations(ns,2)),len(ns),v)
        v=min(G,key=key);ns=list(G[v]);w=len(ns);width=max(width,w);cells+=2**(w+1);order.append(v)
        for x,y in I.combinations(ns,2):
            if not G.has_edge(x,y):G.add_edge(x,y);fill+=1
        G.remove_node(v)
    return order,width,fill,cells

def tables(F,fixed,order,cap=2**18):
    fs=[];work=0
    for c in F:
        sc=tuple(sorted({abs(x) for x in c}-fixed.keys())); arr=np.zeros((2,)*len(sc),dtype=np.int32)
        for bits in I.product(range(2),repeat=len(sc)):arr[bits]=not nae_val(c,dict(fixed)|dict(zip(sc,bits)))
        fs.append((sc,arr))
    for v in order:
        hit=[(s,a) for s,a in fs if v in s];fs=[(s,a) for s,a in fs if v not in s]
        if not hit:continue
        scope=tuple(sorted(set().union(*(set(s) for s,a in hit)))); size=2**len(scope)
        if size>cap:return None,work,size
        total=np.zeros((2,)*len(scope),dtype=np.int32)
        for s,a in hit:total+=a.reshape(tuple(2 if x in s else 1 for x in scope));work+=size
        fs.append((tuple(x for x in scope if x!=v),total.min(axis=scope.index(v))));work+=size
    return sum(int(a) for s,a in fs),work,0

def measure(fn):
    tracemalloc.start();t=time.perf_counter();r=fn();elapsed=time.perf_counter()-t;_,mem=tracemalloc.get_traced_memory();tracemalloc.stop();return r,round(elapsed,6),mem

def localized(blocks):
    G=nx.Graph();off=0;last=None
    for i in range(blocks):
        B=[nx.complete_graph(4),nx.circular_ladder_graph(3),nx.cubical_graph()][i%3];B=nx.convert_node_labels_to_integers(B,first_label=off);off+=len(B);edges=sorted(B.edges());G=nx.compose(G,B)
        if last is not None:
            a,b=last;c,d=edges[0];G.remove_edges_from([(a,b),(c,d)]);G.add_edges_from([(a,c),(b,d)])
        last=edges[-1]
    return G

def graph_formula(G,seed):
    rng=random.Random(seed); ids={tuple(sorted(e)):i+1 for i,e in enumerate(sorted(G.edges()))};return [tuple(ids[tuple(sorted((v,w)))]*rng.choice([-1,1]) for w in sorted(G[v])) for v in sorted(G)]

def dimacs(F,n):return ('p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
def discover(F,fixed):
    G=primal(F,fixed); comps=list(nx.biconnected_components(G)); occ=C.defaultdict(list)
    for i,c in enumerate(F):
        for x in c:
            if abs(x) not in fixed:occ[abs(x)].append(i)
    hubs=sorted(v for v,L in occ.items() if len(L)>2); cut_pairs=None; grains=None
    if not hubs and all(len(L)==2 for L in occ.values()):
        H=nx.Graph();H.add_nodes_from(range(len(F)));H.add_edges_from(tuple(L) for L in occ.values())
        if H.number_of_edges()==len(occ) and nx.is_connected(H) and not list(nx.bridges(H)):
            cuts=set();cut_pairs=0
            for e in list(H.edges()):
                H.remove_edge(*e)
                for f in nx.bridges(H):
                    # On these connected bridgeless controls, every new bridge is a 2-edge cut.
                    cuts.update([tuple(sorted(e)),tuple(sorted(f))]);cut_pairs+=1
                H.add_edge(*e)
            H.remove_edges_from(cuts);grains=sorted(map(len,nx.connected_components(H)));cut_pairs//=2
    return G,comps,hubs,cut_pairs,grains

def hubmatch(F,fixed,hubs):
    best=None;trials=0
    for bits in I.product(range(2),repeat=len(hubs)):
        out=matching(F,dict(fixed)|dict(zip(hubs,bits)));trials+=1
        if best is None or out[0]<best[0]:best=out
        if best[0]==0:break
    return (*best,trials)

def bench(name,F,seed,original=None):
    def prep():
        fixed={}; source=cnf_nae(F) if original is None else original; local=F;g=None
        if original is not None:local,g=reduce_3(original,max(abs(x) for c in original for x in c));fixed={g:0}
        n=max(abs(x) for c in source for x in c);encoded=dimacs(source,n)
        return local,g,fixed,source,encoded,discover(local,fixed)
    (F,g,fixed,source,encoded,(G,comps,hubs,cut_pairs,grains)),pre_s,pre_peak=measure(prep);hub=len(hubs)
    (order,w,fill,cells),pt,pm=measure(lambda:minfill(G));(tv,work,blocked),tt,tm=measure(lambda:tables(F,fixed,order))
    (a,calls),st,sm=measure(lambda:dpll(source)); sat=a is not None
    if sat:assert check_cnf(source,a)
    # Independent NAE solver on the faithful source adapter.
    if original is not None:
        (b,bcalls),bt,bm=measure(lambda:dpll(cnf_nae(F)+[(-g,)]));assert (b is not None)==sat
        if b is not None:
            b={abs(x):b.get(abs(x),0) for c in F for x in c};assert all(nae_val(c,b) for c in F)
    else:bt=bm=bcalls=None
    mv=mt=mm=mn=me=trials=None
    if hub<=8:
        (mv,ma,mn,me,trials),mt,mm=measure(lambda:hubmatch(F,fixed,hubs));assert (mv==0)==sat;assert mv==sum(not nae_val(c,ma) for c in F)
    if tv is not None: assert (tv==0)==sat;assert mv is None or mv==tv
    # Defect diagnostic: cycle-space dimension (not a signed frustration/semantic rank).
    return dict(name=name,seed=seed,Nbits=8*len(encoded),sha256=hashlib.sha256(encoded).hexdigest(),clauses=len(F),vars=len(G),hub=hub,cut_pairs=cut_pairs,grain_sizes=grains,pre_s=pre_s,pre_peak=pre_peak,match_trials=trials,cycle_rank=G.number_of_edges()-len(G)+nx.number_connected_components(G),largest_biconnected=max(map(len,comps),default=0),width=w,fill=fill,predicted_cells=cells,table_opt=tv,table_work=work,blocked_cells=blocked,table_s=tt,table_peak=tm,order_s=pt,order_peak=pm,match_opt=mv,match_s=mt,match_peak=mm,match_nodes=mn,match_edges=me,sat=sat,dpll_calls=calls,dpll_s=st,dpll_peak=sm,adapter_calls=bcalls,adapter_s=bt,adapter_peak=bm)

if __name__=='__main__':
    rng=random.Random(20261202);tests=0;positive=0
    for n in range(3,9):
        for j in range(100):
            pool=list(range(1,n+1))*2;rng.shuffle(pool);F=[]
            while len(pool)>=3:
                c=pool[:3];pool=pool[3:]
                if len(set(c))==3:F.append(tuple(x*rng.choice([-1,1]) for x in c))
            if not F:continue
            fixed={x:rng.randrange(2) for x in range(1,n+1) if rng.random()<.2}
            active=set(abs(x) for c in F for x in c)-fixed.keys()
            weights=[rng.randint(1,7) for c in F]
            brute=min(sum(w*(not nae_val(c,dict(fixed)|dict(zip(active,b)))) for w,c in zip(weights,F)) for b in I.product(range(2),repeat=len(active)))
            opt,*_=matching(F,fixed,weights);assert brute==opt;tests+=1;positive+=opt>0
    print(json.dumps(dict(brute_tests=tests,positive_opt=positive,networkx=nx.__version__,numpy=np.__version__)),flush=True)
    for blocks in [2,4,8,16]:
        G=localized(blocks);seed=20261202+blocks
        for typ,K in [('localized',G),('mixed',nx.random_regular_graph(3,len(G),seed=seed))]:
            print(json.dumps(bench(typ,graph_formula(K,seed),seed)),flush=True)
    for h in [1,2,4,8]:
        seed=20261300+h; G=nx.random_regular_graph(3,46,seed=seed); F=graph_formula(G,seed);rng=random.Random(seed)
        occ={x:{i for i,c in enumerate(F) if x in map(abs,c)} for x in range(1,70)};unused=list(occ);rng.shuffle(unused);merge={}
        for j in range(h):
            x=unused.pop(); y=next(y for y in unused if not occ[x]&occ[y]);unused.remove(y);merge[y]=x
        F=[tuple((1 if x>0 else -1)*merge.get(abs(x),abs(x)) for x in c) for c in F]
        print(json.dumps(bench('merged_hubs',F,seed)),flush=True)
    for n in [12,18,24,36]:
        for seed in [20261202,20261203]:
            rng=random.Random(seed+n);F=[tuple(x*rng.choice([-1,1]) for x in rng.sample(range(1,n+1),3)) for _ in range(round(4.26*n))]
            print(json.dumps(bench('3SAT',[],seed+n,F)),flush=True)
