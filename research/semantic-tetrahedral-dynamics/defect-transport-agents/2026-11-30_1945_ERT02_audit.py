"""ERT02 replay: deterministic native source generation, exact checks and rank.
Python 3 + networkx. No solver labels used as advice."""
import itertools as it, networkx as nx, json, hashlib

def octa(k):
    tris=[]
    for s in it.product((-1,1),repeat=3):
        def t(*vs): return tuple(sorted(tuple(s[i]*v[i] for i in range(3)) for v in vs))
        for a in range(k):
            for b in range(k-a):
                c=k-1-a-b
                tris.append(t((a+1,b,c),(a,b+1,c),(a,b,c+1)))
        for a in range(k-1):
            for b in range(k-1-a):
                c=k-2-a-b
                tris.append(t((a+1,b+1,c),(a+1,b,c+1),(a,b+1,c+1)))
    tris=sorted(tris); assert len(set(tris))==8*k*k
    edges={}
    for i,t in enumerate(tris):
        for e in it.combinations(t,2): edges.setdefault(e,[]).append(i)
    assert all(len(v)==2 for v in edges.values())
    G=nx.Graph(); G.add_edges_from(edges.values())
    assert nx.is_connected(G) and nx.is_bipartite(G) and all(d==3 for _,d in G.degree())
    color=nx.bipartite.color(G); X=sorted(i for i in G if color[i]==color[0])
    C=sorted(set(G)-set(X)); idx={v:i for i,v in enumerate(C)}
    return [sorted(idx[j] for j in G[i]) for i in X],G

def rows(C):
    rr=[0]*len(C)
    for i,t in enumerate(C):
        for c in t: rr[c]|=1<<i
    return rr

def rank(rr):
    B={}
    for r in rr:
        while r:
            j=r.bit_length()-1
            if j in B: r^=B[j]
            else: B[j]=r; break
    return len(B)

def packing(C):
    P=[]; used=set()
    for v,t in enumerate(C):
        if not used.intersection(t): P.append(v); used.update(t)
    return P

def rainbow(C,P):
    own={c:v for v in P for c in C[v]}
    return [v for v,t in enumerate(C) if v not in P and not any(sum(own.get(c)==p for c in t)>=2 for p in {own.get(c) for c in t}-{None})]

def stats(C,P):
    R=rainbow(C,set(P)); rr=rows(C); n=len(C)
    U=((1<<n)-1)^sum(1<<i for i in R)
    return dict(n=n,p=len(P),D=n-3*len(P),r=len(R),doubles=n-len(P)-len(R),h=n-rank(rr),re=len(R)+rank([x&U for x in rr])-rank(rr))

def aff(rr,n):
    B={}; mask=(1<<n)-1
    for r in rr:
        for j,v in sorted(B.items(),reverse=True):
            if (r>>j)&1:r^=v
        m=r&mask
        if not m:
            if r>>n:return None
            continue
        j=m.bit_length()-1
        for k in list(B):
            if B[k]>>j&1:B[k]^=r
        B[j]=r
    off=sum(((v>>n)&1)<<j for j,v in B.items())
    free=[j for j in range(n) if j not in B]; forms=[0]*n
    for i,j in enumerate(free):
        forms[j]=1<<i
        for k,v in B.items():
            if v>>j&1: forms[k]|=1<<i
    return off,forms

def closure(C):
    n=len(C); masks=rows(C); rr=[x|(1<<n) for x in masks]
    inc=[[i for i in range(n) if m>>i&1] for m in masks]; count=0
    while True:
        a=aff(rr,n)
        if a is None:return None,count
        off,f=a; pins={}
        for vs in inc:
            support=[]
            for selected in vs:
                B={}; good=True
                for v in vs:
                    z=f[v]; b=(v==selected)^bool(off>>v&1)
                    while z:
                        j=z.bit_length()-1
                        if j not in B: B[j]=(z,b);break
                        u,t=B[j];z^=u;b^=t
                    if not z and b:good=False;break
                if good:support.append(selected)
            if not support:return None,count
            for v in vs:
                if v not in support or support==[v]:
                    b=(support==[v])
                    if v in pins and pins[v]!=b:return None,count
                    if f[v] or bool(off>>v&1)!=b:pins[v]=b
        if not pins:return a,count
        rr.extend((1<<v)|(b<<n) for v,b in pins.items());count+=len(pins)

BASE=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]

def digest(C):
    b=json.dumps(C,separators=(',',':')).encode();return dict(N=8*len(b),sha256=hashlib.sha256(b).hexdigest())

def cover(C,P):
    a=[0]*len(C)
    for v in P:
        for c in C[v]:a[c]+=1
    return a

def prism(n):return [sorted(((i-1)%n,i,(i+1)%n)) for i in range(n)]

def grid(k):
    C=[[24*d+c for c in t] for d in range(k*k) for t in prism(24)]
    def swap(a,i,b,j):
        x,y=24*a+i,24*b+j;c,d=x+1,y+1
        C[x].remove(c);C[x].append(d);C[y].remove(d);C[y].append(c)
    for a in range(k*k):
        if a%k<k-1:swap(a,8,a+1,20)
        if a//k<k-1:swap(a,14,a+k,2)
    return [sorted(t) for t in C]

def graph(C):
    n=len(C);G=nx.Graph();G.add_nodes_from(range(2*n))
    G.add_edges_from((v,n+c) for v,t in enumerate(C) for c in t)
    assert len(G.edges)==3*n and all(d==3 for _,d in G.degree()) and nx.is_bipartite(G) and nx.is_connected(G) and nx.check_planarity(G)[0]
    return G

def exact_base(C):
    n=len(C); masks=[sum(1<<c for c in t) for t in C]
    inc=[[i for i,m in enumerate(masks) if m>>c&1] for c in range(n)]; nodes=0
    def search(rem):
        nonlocal nodes
        nodes+=1
        if not rem:return [],None
        c=min((i for i in range(n) if rem>>i&1),key=lambda i:sum(masks[v]&rem==masks[v] for v in inc[i])); ch=[]
        for v in inc[c]:
            if masks[v]&rem!=masks[v]:continue
            q,p=search(rem^masks[v])
            if q is not None:return [v]+q,None
            ch.append([v,p])
        return None,[c,ch]
    Q,proof=search((1<<n)-1);assert Q is None
    def check(rem,p):
        c,ch=p;assert rem>>c&1
        assert sorted(v for v,_ in ch)==[v for v in inc[c] if masks[v]&rem==masks[v]]
        for v,t in ch:check(rem^masks[v],t)
    check((1<<n)-1,proof)
    return nodes,proof

def glued(k,P0):
    B=grid(k); off=len(BASE)
    C=[t[:] for t in BASE]+[[off+c for c in t] for t in B]
    x=min(P0); c=C[x][0]; y=off+2; d=off+3;assert d in C[y]
    C[x].remove(c);C[y].remove(d);C[x].append(d);C[y].append(c)
    C=[sorted(t) for t in C];graph(C)
    P=set(P0)|{off+24*j+i for j in range(k*k) for i in range(2,24,3)}
    a=cover(C,P);assert max(a)==1 and a.count(0)==3 and all(any(a[c] for c in t) for t in C)
    R=rainbow(C,P); mask=sum(1<<v for v in R);dif=[];rr=rows(C)
    for j in range(1,k*k):
        v=sum(1<<(off+24*j+i) for i in range(24) if i%3 in (0,1))
        assert all((r&v).bit_count()%2==0 for r in rr);dif.append(v&mask)
    assert rank(dif)==k*k-1
    s=stats(C,P);assert s['re']>=k*k-1
    return dict(k=k,**s,**digest(C),null_rank=rank(dif),cut=[x,c,y,d],holes=[i for i,v in enumerate(a) if not v])

def octa_check(k):
    C,G=octa(k);assert nx.check_planarity(G)[0] and nx.edge_connectivity(G)==3
    pairs={}
    for v,t in enumerate(C):
        for p in it.combinations(t,2):pairs[p]=pairs.get(p,0)+1
    num4=sum(t*(t-1)//2 for t in pairs.values());assert num4==6
    P=packing(C);s=stats(C,P);assert s['r']>=2*len(C)//3-6
    a,pins=closure(C)
    d=dict(k=k,**s,**digest(C),four_cycles=num4,closure_rank=None if a is None else rank(a[1]),pins=pins)
    if k==15:
        assert a is not None;off,f=a;h=rank(f);assert h==12
        rr=rows(C); hist={}
        for z in range(1<<h):
            v=off^sum(((f[i]&z).bit_count()%2)<<i for i in range(len(C)))
            assert all((r&v).bit_count()%2==1 for r in rr)
            w=v.bit_count();hist[w]=hist.get(w,0)+1
        assert sum(hist.values())==4096 and min(hist)>len(C)//3
        d.update(weight_histogram=hist,min_weight=min(hist),target=len(C)//3,parity_words=1<<h)
    return d

if __name__=='__main__':
    graph(BASE);nn,proof=exact_base(BASE)
    P0=next(set(P) for P in it.combinations(range(12),3) if max(cover(BASE,P))==1 and all(any(cover(BASE,P)[c] for c in t) for t in BASE))
    out=dict(base=dict(**digest(BASE),P=sorted(P0),source=BASE,reference_nodes=nn,refutation=proof),glued=[glued(k,P0) for k in [2,3,4,6,8]],octa=[octa_check(k) for k in [3,6,9,12,15]])
    print(json.dumps(out,indent=2))
