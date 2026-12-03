import collections as C, itertools as I, random, time, tracemalloc, json, hashlib
import networkx as nx

def energy(F,w,a):
    return sum(v*(len({a[abs(x)]^(x<0) for x in c})==1) for c,v in zip(F,w))

def match(F,w,pins,unary):
    G=nx.Graph(); mandatory=set(); occ=C.defaultdict(list); base=0
    for i,(c,v) in enumerate(zip(F,w)):
        k=sum(pins[abs(x)]^(x<0) for x in c if abs(x) in pins)
        free=[x for x in c if abs(x) not in pins]; R=lambda j:v*int(0<j<len(c));base+=R(k)
        for j,x in enumerate(free):
            p=('p',i,j);mandatory.add(p);occ[abs(x)].append((p,int(x<0)))
            for l in range(len(free)):
                G.add_edge(p,('s',i,l),w=R(k+l+1)-R(k+l)-unary.get(abs(x),(0,0))[1^int(x<0)])
    for x,ports in occ.items():
        assert x not in unary or len(ports)==1
        if len(ports)==1:
            p,s=ports[0];G.add_edge(p,('d',x),w=-unary.get(x,(0,0))[s])
        elif len(ports)==2:
            (p,s),(q,t)=ports
            if s==t:G.add_edge(p,q,w=0)
            else:
                z=('z',x);mandatory.add(z);G.add_edge(p,z,w=0);G.add_edge(q,z,w=0)
        else:raise ValueError('not read twice')
    B=1+2*sum(abs(d['w']) for _,_,d in G.edges(data=True))
    for p,q,d in G.edges(data=True):d['weight']=d['w']+B*((p in mandatory)+(q in mandatory))
    pairs=nx.max_weight_matching(G); mate={p:q for a,b in pairs for p,q in ((a,b),(b,a))}
    assert mandatory<=mate.keys();a=dict(pins)
    for x,ports in occ.items():
        bits={int(mate[p][0]=='s')^s for p,s in ports};assert len(bits)==1;a[x]=bits.pop()
    val=energy(F,w,a)+sum(cost[a[x]] for x,cost in unary.items())
    assert val==sum(w)-base-sum(G.edges[e]['w'] for e in pairs)
    return val,a

def discover(F,pins):
    occ=C.defaultdict(list)
    for i,c in enumerate(F):
        for x in c:
            if abs(x) not in pins:occ[abs(x)].append(i)
    H={x for x,L in occ.items() if len(L)>2}; G=nx.Graph();G.add_nodes_from(range(len(F)))
    for x,L in occ.items():
        if x not in H and len(L)==2:G.add_edge(*L)
    groups=[sorted(c) for c in nx.connected_components(G)]; gid={i:j for j,c in enumerate(groups) for i in c}
    Q=nx.MultiGraph();Q.add_nodes_from(('g',j) for j in range(len(groups)));Q.add_nodes_from(('h',x) for x in sorted(H))
    for x in sorted(H):
        for i in occ[x]:Q.add_edge(('g',gid[i]),('h',x))
    uf=nx.utils.UnionFind(Q); cut=set()
    for a,b in Q.edges():
        if uf[a]==uf[b]:cut.add(a[1] if a[0]=='h' else b[1])
        else:uf.union(a,b)
    q=Q.number_of_edges()-len(Q)+nx.number_connected_components(Q)
    return groups,Q,cut,q

def solve(F,w,pins,cap=8):
    groups,Q,cut,q=discover(F,pins); meta=dict(hubs=sum(a[0]=='h' for a in Q),grains=len(groups),q=q,cut=len(cut),max_boundary=max((Q.degree(a) for a in Q if a[0]=='g'),default=0),matching_calls=0,branches=0)
    if len(cut)>cap:return None,None,meta
    Q.remove_nodes_from(('h',x) for x in cut); assert nx.is_forest(Q)
    best=None
    for bits in I.product(range(2),repeat=len(cut)):
        meta['branches']+=1; fixed=dict(pins)|dict(zip(sorted(cut),bits)); total=0; assignment=dict(fixed)
        # Return optimal energy and reconstruction, conditional on parent hub if present.
        def dp(node,parent):
            children=[z for z in Q[node] if z!=parent]; sub={z:dp(z,node) for z in children}
            if node[0]=='h':
                x=node[1];return [(sum(sub[z][b][0] for z in children),{x:b}|{k:v for z in children for k,v in sub[z][b][1].items()}) for b in (0,1)]
            ids=groups[node[1]]; f=[F[i] for i in ids]; ww=[w[i] for i in ids]; unary={z[1]:tuple(t[0] for t in sub[z]) for z in children}; out=[]
            for b in ((0,1) if parent is not None else (0,)):
                pp=dict(fixed) if parent is None else dict(fixed)|{parent[1]:b}
                val,a=match(f,ww,pp,unary);meta['matching_calls']+=1
                for z in children:a.update(sub[z][a[z[1]]][1])
                out.append((val,a))
            return out
        for comp in nx.connected_components(Q):
            root=min(comp); val,a=dp(root,None)[0];total+=val;assignment.update(a)
        assert energy(F,w,assignment)==total
        if best is None or total<best[0]:best=(total,assignment)
    return (*best,meta)

def brute(F,w,pins):
    xs=sorted({abs(x) for c in F for x in c}-pins.keys())
    return min(energy(F,w,pins|dict(zip(xs,b))) for b in I.product(range(2),repeat=len(xs)))

def dpll(F,pins):
    cnf=[c for d in F for c in (d,tuple(-x for x in d))]+[(x if b else -x,) for x,b in pins.items()];calls=0
    def rec(cs,a):
        nonlocal calls;calls+=1
        while cs:
            if any(not c for c in cs):return None
            l=next((c[0] for c in cs if len(c)==1),None)
            if l is None:break
            a[abs(l)]=int(l>0);cs=[tuple(x for x in c if x!=-l) for c in cs if l not in c]
        if not cs:return a
        x=abs(cs[0][0])
        for l in (x,-x):
            ans=rec([tuple(y for y in c if y!=-l) for c in cs if l not in c],a|{x:int(l>0)})
            if ans is not None:return ans
        return None
    a=rec(cnf,{});return a,calls

def measure(fn):
    tracemalloc.start();t=time.perf_counter();v=fn();dt=time.perf_counter()-t;_,peak=tracemalloc.get_traced_memory();tracemalloc.stop();return v,dt,peak

def ring(h,seed,extra=0,kind='ring'):
    rng=random.Random(seed);p=2*h+1;q=p+1;pins={p:0,q:0};F=[]
    if kind=='ring':
        for j in range(h):F.append((j+1,h+j+1,h+(j+1)%h+1))
    else:
        G=nx.random_regular_graph(3,h,seed=seed); start=2*h+3; edges={tuple(sorted(e)):start+i for i,e in enumerate(sorted(G.edges()))}
        # Subdivide h distinct edges, supplying one hub port on each subdivision clause.
        es=sorted(edges)[:h]; selected={e:(i+1,start+len(edges)+i) for i,e in enumerate(es)}
        for v in sorted(G):
            F.append(tuple(selected[e][1] if e in selected and v==e[1] else edges[e] for e in sorted(tuple(sorted((v,z))) for z in G[v])))
        F.extend((i,edges[e],new) for e,(i,new) in selected.items())
    for i in range(1,h+1):F.extend([(i,p,q),(i,p,q)])
    for _ in range(extra):
        i,j=rng.sample(range(1,h+1),2);F.append((i,j,p))
    # Mixed signs and integer weights; some leaf pairs disagree to force positive energy.
    F=[tuple(x*rng.choice((-1,1)) for x in c) for c in F];w=[rng.randint(1,5) for c in F]
    return F,w,pins

def fill(F,pins):
    G=nx.Graph()
    for c in F:
        v=set(map(abs,c))-pins.keys();G.add_nodes_from(v);G.add_edges_from(I.combinations(v,2))
    rank=G.number_of_edges()-len(G)+nx.number_connected_components(G);width=added=0
    while G:
        v=min(G,key=lambda x:(sum(not G.has_edge(a,b) for a,b in I.combinations(G[x],2)),len(G[x]),x));width=max(width,len(G[v]))
        for a,b in I.combinations(list(G[v]),2):
            if not G.has_edge(a,b):G.add_edge(a,b);added+=1
        G.remove_node(v)
    return width,added,rank

def exchange_checks():
    rng=random.Random(20261203); tests=checks=0
    for _ in range(120):
        r=4; pool=list(range(1,r+1))+list(range(r+1,r+5))*2;rng.shuffle(pool)
        F=[tuple(x*rng.choice((-1,1)) for x in pool[i:i+3]) for i in range(0,len(pool),3)];w=[rng.randint(1,7) for c in F]
        if any(len(set(map(abs,c)))<3 for c in F):continue
        vals={b:brute(F,w,dict(zip(range(1,r+1),b))) for b in I.product(range(2),repeat=r)}
        for x,y in I.product(vals,repeat=2):
            d=[i for i in range(r) if x[i]!=y[i]]
            for e in d:
                def flip(z,f):return tuple(b^(i in {e,f}) for i,b in enumerate(z))
                assert any(vals[x]+vals[y]>=vals[flip(x,f)]+vals[flip(y,f)] for f in d);checks+=1
        tests+=1
    return dict(exchange_tables=tests,exchange_checks=checks)

if __name__=='__main__':
    rng=random.Random(122026);small=positive=0
    for h in (3,4,5):
        for j in range(15):
            F,w,pins=ring(h,rng.randrange(2**31),j%3);v,a,m=solve(F,w,pins);assert v==brute(F,w,pins);small+=1;positive+=v>0
    print(json.dumps(dict(exhaustive_optima=small,positive_optima=positive,**exchange_checks(),networkx=nx.__version__)),flush=True)
    for kind in ('ring','mixed'):
        for h in (4,8,16,32):
            for extra in (0,3 if h<16 else 10):
                seed=20261203+h*100+extra;F,w,pins=ring(h,seed,extra,kind)
                enc=json.dumps([F,w,pins],sort_keys=True,separators=(',',':')).encode();(v,a,m),dt,peak=measure(lambda:solve(F,w,pins));(b,calls),st,sm=measure(lambda:dpll(F,pins));sat=b is not None
                if sat:assert energy(F,w,{abs(x):b.get(abs(x),0) for c in F for x in c})==0
                if v is not None:assert (v==0)==sat
                (width,added,rank),ft,fm=measure(lambda:fill(F,pins));print(json.dumps(dict(kind=kind,seed=seed,h=h,extra=extra,Nbits=8*len(enc),sha256=hashlib.sha256(enc).hexdigest(),opt=v,sat=sat,seconds=dt,peak=peak,dpll_s=st,dpll_peak=sm,dpll_calls=calls,fill_s=ft,fill_peak=fm,width=width,fill=added,cycle_rank=rank,**m)),flush=True)
