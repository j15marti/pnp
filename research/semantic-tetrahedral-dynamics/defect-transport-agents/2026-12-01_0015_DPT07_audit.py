"""DPT07 replay: Python 3, networkx. All IDs zero-based. No general polytime claim for reference search."""
import random,itertools,json,hashlib,collections,networkx as nx

def faces(p):
    f=[-1]*len(p);fs=[]
    for d in range(len(p)):
        if f[d]>=0:continue
        cur=d;w=[]
        while f[cur]<0:
            f[cur]=len(fs);w.append(cur)
            a=p[cur];cur=a//6*6+(a+1)%6
        assert cur==d
        fs.append(w)
    return f,fs

def valid(p):
    n=len(p)//6
    if any(d//6==p[d]//6 for d in range(len(p))):return False
    seen={0};st=[0]
    while st:
        v=st.pop()
        for d in range(v*6,v*6+6):
            u=p[d]//6
            if u not in seen:seen.add(u);st.append(u)
    return len(seen)==n and len(faces(p)[1])==2*n+2

def start(n):
    p=[-1]*(6*n)
    for v in range(n):
        for i in range(3):
            a=6*v+i;b=6*((v+1)%n)+5-i;p[a]=b;p[b]=a
    assert valid(p)
    return p

def step(p,rng):
    a,c=rng.sample(range(len(p)),2);b,d=p[a],p[c]
    if len({a,b,c,d})<4:return p,False
    q=p.copy();q[a]=d;q[d]=a;q[c]=b;q[b]=c
    return (q,True) if valid(q) else (p,False)

def chart(p):
    f,fs=faces(p);m=len(fs);n=len(p)//6
    dual=nx.Graph();dual.add_nodes_from(range(m));dual.add_edges_from((f[d],f[p[d]]) for d in range(len(p)) if d<p[d]);color=nx.bipartite.color(dual)
    par=list(range(m))
    def root(x):
        while par[x]!=x:par[x]=par[par[x]];x=par[x]
        return x
    for v in range(n):
        for i in range(3):
            a,b=f[6*v+i],f[6*v+i+3];assert color[a]!=color[b];par[root(a)]=root(b)
    roots=sorted({root(a) for a in range(m)});ids={a:i for i,a in enumerate(roots)};q=[ids[root(a)] for a in range(m)]
    edges=collections.Counter(tuple(sorted((q[f[d]],q[f[p[d]]]))) for d in range(len(p)) if d<p[d])
    Q=nx.Graph();Q.add_nodes_from(range(len(roots)));Q.add_edges_from((a,b) for a,b in edges if a!=b)
    vs=[d for d in range(len(p)) if color[f[d]]==0];cs=[d for d in range(len(p)) if color[f[d]]==1];vi={d:i for i,d in enumerate(vs)}
    rot=lambda d,i:d//6*6+(d+i)%6
    clauses=[sorted([vi[rot(d,-1)],vi[rot(d,1)],vi[p[d]]]) for d in cs]
    G=nx.Graph();G.add_nodes_from(range(6*n));G.add_edges_from((x,3*n+c) for c,cl in enumerate(clauses) for x in cl)
    assert len(vs)==len(cs)==3*n and all(len(set(cl))==3 for cl in clauses) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
    return q,f,color,edges,Q,clauses,vs

def exact_cover(cl):
    n=len(cl);covers=[0]*n
    for c,row in enumerate(cl):
        for x in row:covers[x]|=1<<c
    full=(1<<n)-1;nodes=0
    def rec(mask,chosen):
        nonlocal nodes;nodes+=1
        if mask==full:return chosen
        candidates=None;rem=full^mask
        while rem:
            l=rem&-rem;rem^=l;c=l.bit_length()-1
            opts=[x for x in cl[c] if covers[x]&mask==0]
            if not opts:return None
            if candidates is None or len(opts)<len(candidates):candidates=opts
            if len(opts)==1:break
        for x in candidates:
            a=rec(mask|covers[x],chosen|(1<<x))
            if a is not None:return a
        return None
    w=rec(0,0);return w,nodes

def check(cl,w):
    return w is not None and all(sum((w>>x)&1 for x in row)==1 for row in cl)

def tjoin_maxcut(Q,edges):
    ok,emb=nx.check_planarity(Q)
    if not ok:return None
    if not Q.edges:return sum(edges.values()),{v:0 for v in Q}
    face={};fs=[];seen=set()
    for a,b in emb.edges():
        if (a,b) in seen:continue
        w=emb.traverse_face(a,b,seen);i=len(fs);fs.append(w)
        for u,v in zip(w,w[1:]+w[:1]):face[u,v]=i
    D=nx.Graph();D.add_nodes_from(range(len(fs)));par=[0]*len(fs)
    for a,b in Q.edges():
        u,v=face[a,b],face[b,a];par[u]^=1;par[v]^=1
        if u==v:continue
        cost=edges[tuple(sorted((a,b)))];old=D.get_edge_data(u,v)
        if old is None or old['weight']>cost:D.add_edge(u,v,weight=cost,orig=(a,b))
    T=[i for i,s in enumerate(par) if s];K=nx.Graph();K.add_nodes_from(T);paths={}
    for u in T:
        dist,path=nx.single_source_dijkstra(D,u,weight='weight')
        for v in T:
            if u<v:K.add_edge(u,v,weight=dist[v]);paths[u,v]=path[v]
    M=nx.min_weight_matching(K,weight='weight');assert len(M)*2==len(T)
    bad=set()
    for u,v in M:
        path=paths[tuple(sorted((u,v)))]
        for a,b in zip(path,path[1:]):
            edge=tuple(sorted(D[a][b]['orig']));bad.symmetric_difference_update({edge})
    spins={}
    for start in Q:
        if start in spins:continue
        spins[start]=0;st=[start]
        while st:
            a=st.pop()
            for b in Q[a]:
                bit=spins[a]^(tuple(sorted((a,b))) not in bad)
                if b in spins:assert spins[b]==bit
                else:spins[b]=bit;st.append(b)
    cost=sum(w for (a,b),w in edges.items() if spins[a]==spins[b]);return cost,spins

def lift(p,q,f,color,spins,vs):
    y=[spins[q[i]]^color[i] for i in range(len(q))]
    x={d:y[f[d]]^y[f[p[d]]] for d in range(len(p))}
    return sum(x[d]<<i for i,d in enumerate(vs))

def brute(edges,k):
    return min((sum(w for (a,b),w in edges.items() if ((z>>a)^(z>>b))&1==0),z) for z in range(1<<k))

def sha(cl):return hashlib.sha256(json.dumps(cl,separators=(',',':')).encode()).hexdigest()

def local_and_native():
    counts=collections.Counter()
    for word in range(64):
        y=[word>>i&1 for i in range(6)];e=[y[i]^y[(i+1)%6] for i in range(6)]
        a=all(y[i]^y[i+3]==1 for i in range(3));b=all(e[i]==e[i+3] for i in range(3)) and sum(e[:3])%2==1
        assert a==b
        if a:counts[sum(e)]+=1
    assert counts=={2:6,6:2}
    rng=random.Random(20261201);stats=collections.Counter();rows=[]
    for h,k,trials in [(4,30,80),(6,60,100),(8,80,100),(12,100,100),(20,150,80),(40,200,40),(80,300,20)]:
        p=start(h);s=collections.Counter();maxq=0
        for _ in range(k):
            for i in range(trials):
                p,ok=step(p,rng);s['proposals']+=1;s['accepted']+=ok
            q,f,c,edges,Q,cl,vs=chart(p);s['sources']+=1;maxq=max(maxq,len(Q))
            w,nodes=exact_cover(cl);s['reference_nodes']+=nodes;s['sat' if w is not None else 'unsat']+=1
            if w is not None:assert check(cl,w)
            res=tjoin_maxcut(Q,edges)
            if res is None:
                s['nonplanar']+=1
                if len(Q)<=18:
                    cost,z=brute(edges,len(Q));s['brute_nonplanar']+=1;assert (cost==h)==(w is not None)
                continue
            s['planar']+=1;cost,spins=res
            assert cost>=h and (cost-h)%2==0
            if len(Q)<=15:
                opt,z=brute(edges,len(Q));assert opt==cost;s['brute_planar']+=1
            assert (cost==h)==(w is not None)
            if cost==h:assert check(cl,lift(p,q,f,c,spins,vs))
        rows.append({'h':h,'n':3*h,'maxq':maxq,**s});stats.update(s)
    print(json.dumps({'local':dict(counts),'summary':dict(stats),'rows':rows},indent=2))

def octa(k):
    tris=[]
    for sx,sy,sz in itertools.product([-1,1],repeat=3):
        def a(i,j):return sx*i,sy*j,sz*(k-i-j)
        for i in range(k):
            for j in range(k-i):
                tris.append([a(i,j),a(i+1,j),a(i,j+1)])
                if i+j+2<=k:tris.append([a(i+1,j),a(i,j+1),a(i+1,j+1)])
    e={};G=nx.Graph();G.add_nodes_from(range(len(tris)))
    for i,t in enumerate(tris):
        for a,b in itertools.combinations(t,2):
            key=tuple(sorted((a,b)))
            if key in e:G.add_edge(i,e.pop(key))
            else:e[key]=i
    assert not e and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
    color=nx.bipartite.color(G);xs=[v for v in G if color[v]==0];ci={v:i for i,v in enumerate(xs)}
    return [sorted(ci[x] for x in G[v]) for v in G if color[v]==1]

def nullcols(clauses):
    n=len(clauses);rows=[sum(1<<v for v in c) for c in clauses];piv=[];j=0
    for i in range(n):
        k=next((k for k in range(j,n) if rows[k]>>i&1),None)
        if k is None:continue
        rows[j],rows[k]=rows[k],rows[j]
        for l in range(n):
            if l!=j and rows[l]>>i&1:rows[l]^=rows[j]
        piv.append(i);j+=1
    free=[i for i in range(n) if i not in piv];basis=[]
    for i in free:
        z=1<<i
        for k,v in enumerate(piv):
            if rows[k]>>i&1:z|=1<<v
        basis.append(z)
    cols=[sum(((z>>i)&1)<<k for k,z in enumerate(basis)) for i in range(n)]
    return len(free),cols

def fixed_obstructions():
    p=[35,34,15,25,31,30,17,16,33,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,5,4,22,8,1,0]
    assert valid(p)
    q,f,c,e,Q,cl,vs=chart(p);assert len(Q)==4 and Q.number_of_edges()==6
    assert sha(cl)=='9bce296bce0a60e28e43fe1422788928524946580dda05ab06f3ebc63cfc2de6'
    cost,sp=tjoin_maxcut(Q,e);assert cost==6 and check(cl,lift(p,q,f,c,sp,vs))
    assert check(cl,37961) and check(cl,70820)
    print('K4',sha(cl),dict(e),cost)
    cl=octa(6);assert len(cl)==144 and sha(cl)=='0f19daff00b2606d3214158958a06359204cfdaef9b26c704fa845d7b786caac'
    d,cols=nullcols(cl);assert d==8
    contract=[141,54,45,90,124];keep=[140,108,78,143,139,80,97]
    assert [cols[i] for i in contract]==[192,137,24,112,68]
    assert [cols[i] for i in keep]==[32,2,34,128,96,50,98]
    piv={}
    def red(x):
        for b,v in sorted(piv.items(),reverse=True):
            if x>>b&1:x^=v
        return x
    for i in contract:
        x=red(cols[i]);assert x;piv[x.bit_length()-1]=x
    rem=[i for i in range(d) if i not in piv]
    proj=[sum(((red(cols[i])>>j)&1)<<k for k,j in enumerate(rem)) for i in keep]
    assert len(piv)==5 and set(proj)==set(range(1,8))
    hist=collections.Counter()
    for z in range(1<<d):
        w=sum((1^((v&z).bit_count()&1))<<i for i,v in enumerate(cols))
        assert all(sum(w>>i&1 for i in row)%2==1 for row in cl)
        hist[w.bit_count()]+=1
    assert sum(hist.values())==256 and min(hist)==64
    print('Fano dual minor',sha(cl),contract,keep,proj,'UNSAT histogram',dict(sorted(hist.items())))

if __name__=='__main__':
    local_and_native()
    fixed_obstructions()
