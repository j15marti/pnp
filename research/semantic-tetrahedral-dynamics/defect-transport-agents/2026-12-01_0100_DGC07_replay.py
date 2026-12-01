"""DGC07 independent exact replay. Python 3 + networkx."""
import collections, hashlib, itertools, json, networkx as nx
S=[11,10,21,15,7,6,5,4,87,37,1,0,101,100,99,3,20,96,47,46,16,2,43,42,71,51,38,104,103,66,41,40,39,62,44,36,35,9,26,32,31,30,23,22,34,68,19,18,77,76,63,25,73,72,65,64,75,69,61,60,59,58,33,50,55,54,29,82,45,57,74,24,53,52,70,56,49,48,107,106,93,97,67,102,95,94,105,8,91,90,89,88,98,80,85,84,17,81,92,14,13,12,83,28,27,86,79,78]
R=[11,10,21,15,7,6,5,4,81,31,1,0,95,94,93,3,20,90,41,40,16,2,37,36,65,45,32,98,97,60,124,9,26,121,120,125,23,22,136,62,19,18,71,70,57,25,67,66,59,58,69,63,157,54,53,154,164,44,49,48,29,76,39,51,68,24,47,46,64,50,43,42,101,100,87,91,61,96,89,88,99,8,85,84,83,82,92,74,79,78,17,75,86,14,13,12,77,28,27,80,73,72,113,112,123,117,109,108,107,106,183,139,103,102,197,196,195,105,122,192,34,33,118,104,30,35,167,147,140,200,199,162,143,142,141,158,38,138,137,111,128,134,133,132,173,172,159,127,169,168,161,160,171,165,55,156,155,52,135,146,151,150,131,178,56,153,170,126,149,148,166,152,145,144,203,202,189,193,163,198,191,190,201,110,187,186,185,184,194,176,181,180,119,177,188,116,115,114,179,130,129,182,175,174]
CAP=[9,8,15,14,45,55,17,16,1,0,43,42,47,46,3,2,7,6,29,28,27,26,25,54,33,22,21,20,19,18,41,40,39,24,37,36,35,34,52,32,31,30,11,10,51,4,13,12,58,57,56,44,38,59,23,5,50,49,48,53]
def rot(d,i=1):return 6*(d//6)+(d+i)%6
def glue(p,q,u,v,s):
    off=len(p);r=p+[x+off for x in q];dead=set(range(6*u,6*u+6))|set(range(off+6*v,off+6*v+6))
    for i in range(6):
        a=p[6*u+i];b=off+q[6*v+(s-i)%6];r[a]=b;r[b]=a
    keep=[i for i in range(len(r)) if i not in dead];idx={x:i for i,x in enumerate(keep)}
    return [idx[r[i]] for i in keep]
def chart(p):
    h=len(p)//6;assert len(p)%6==0 and all(p[p[d]]==d and p[d]//6!=d//6 for d in range(len(p)))
    f={};faces=[]
    for d in range(len(p)):
        if d in f:continue
        face=[];x=d
        while x not in f:f[x]=len(faces);face.append(x);x=rot(p[x])
        assert x==d;faces.append(face)
    assert len(faces)==2*h+2
    H=nx.MultiGraph();H.add_nodes_from(range(h));H.add_edges_from((d//6,p[d]//6) for d in range(len(p)) if d<p[d]);assert nx.is_connected(H)
    D=nx.Graph();D.add_nodes_from(range(len(faces)));D.add_edges_from((f[d],f[p[d]]) for d in range(len(p)) if d<p[d]);color=nx.bipartite.color(D)
    J=nx.MultiGraph();J.add_nodes_from(D)
    for v in range(h):
        for i in range(3):J.add_edge(f[6*v+i],f[6*v+i+3],key=3*v+i)
    components=sorted(map(sorted,nx.connected_components(J)));q={v:i for i,c in enumerate(components) for v in c}
    w=collections.Counter(tuple(sorted((q[f[d]],q[f[p[d]]]))) for d in range(len(p)) if d<p[d]);Q=nx.Graph();Q.add_nodes_from(range(len(components)));Q.add_edges_from((a,b) for a,b in w if a!=b)
    vs=[d for d in range(len(p)) if color[f[d]]==0];cs=[d for d in range(len(p)) if color[f[d]]==1];vi={d:i for i,d in enumerate(vs)}
    cl=[sorted([vi[rot(d,-1)],vi[rot(d)],vi[p[d]]]) for d in cs];n=len(cl)
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+c) for c,row in enumerate(cl) for x in row)
    assert len(vs)==3*h==n and all(len(set(row))==3 for row in cl) and all(deg==3 for _,deg in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0] and nx.is_bipartite(G)
    triples=[tuple(q[f[6*v+i]] for i in range(3)) for v in range(h)]
    def lift(z):
        y={i:z[q[i]]^color[i] for i in D};return sum((y[f[d]]^y[f[p[d]]])<<i for i,d in enumerate(vs))
    blob=json.dumps(cl,separators=(',',':')).encode();meta=dict(n=n,N=8*len(blob),sha=hashlib.sha256(blob).hexdigest(),h=h,q=len(Q),edges=Q.number_of_edges())
    return Q,w,triples,cl,lift,meta,J,f,G

def reference(cl):
    n=len(cl);covers=[0]*n;full=(1<<n)-1;models=set();nodes=0
    for c,row in enumerate(cl):
        for x in row:covers[x]|=1<<c
    def rec(mask,chosen):
        nonlocal nodes;nodes+=1
        if mask==full:models.add(chosen);return
        cand=min(([x for x in cl[c] if not covers[x]&mask] for c in range(n) if not mask>>c&1),key=len)
        for x in cand:rec(mask|covers[x],chosen|1<<x)
    rec(0,0);return models,nodes

def exact(p):
    Q,w,T,cl,lift,m,J,f,G=chart(p);models,nodes=reference(cl);hist=collections.Counter();found=set()
    for z in itertools.product(range(2),repeat=len(Q)):
        u=sum(v for (a,b),v in w.items() if z[a]==z[b]);hist[u]+=1
        assert u==m['h']+2*sum(len({z[v] for v in t})==1 for t in T)
        x=lift(z);assert (u==m['h'])==all(sum(x>>i&1 for i in row)==1 for row in cl)
        if u==m['h']:found.add(x)
    assert models==found and all(Q.has_edge(a,b) for a,b in itertools.combinations(range(5),2))
    cuts=[s for k in range(1,4) for s in itertools.combinations(Q,k) if all(Q.has_edge(a,b) for a,b in itertools.combinations(s,2)) and not nx.is_connected(Q.subgraph(set(Q)-set(s)))]
    print(json.dumps(dict(**m,opt=min(hist),models=len(models),nodes=nodes,clique_seps=cuts,edge_conn=nx.edge_connectivity(G),witness=min(models,default=None),hist=dict(sorted(hist.items())))))
    return m,models,cuts

def chain():
    cur=S;socket=1
    for k in range(1,9):
        Q,w,T,cl,lift,m,J,f,G=chart(cur);A=T[socket];parts=list(nx.connected_components(Q.subgraph(set(Q)-set(A))));assert len(parts)==k and all(len(c)==3 for c in parts)
        for c in parts:
            vv=[v for v in c if all(Q.has_edge(v,s) for s in A)];assert len(vv)>=2 and any(Q.has_edge(x,y) for x,y in itertools.combinations(vv,2))
        central=[t for t in T if set(t)<=set(A)];assert central
        local={i:[] for i in range(k)}
        for t in T:
            if set(t)<=set(A):continue
            ids=[i for i,c in enumerate(parts) if set(t)-set(A)<=c];assert len(ids)==1;local[ids[0]].append(t)
        count=0;witness=None;tests=0
        for bits in itertools.product(range(2),repeat=3):
            fixed=dict(zip(A,bits))
            if any(len({fixed[v] for v in t})<2 for t in central):continue
            ways=1;z=dict(fixed)
            for i,c in enumerate(parts):
                c=sorted(c);options=[]
                for b in itertools.product(range(2),repeat=3):
                    tests+=1;d={**fixed,**dict(zip(c,b))}
                    if all(len({d[v] for v in t})>=2 for t in local[i]):options.append(b)
                ways*=len(options)
                if options:z.update(zip(c,options[0]))
            count+=ways
            if ways and witness is None:witness=lift(z)
        assert count%2==0 and count//2==4**k+2 and all(sum(witness>>i&1 for i in row)==1 for row in cl)
        assert m['n']==48*k+6 and m['q']==3+3*k and m['edges']==3+10*k
        print(json.dumps(dict(**m,k=k,models=count//2,tests=tests,genus_lower=(k+5)//6)))
        cur=glue(cur,S,socket,0,2);socket=m['h']-1
if __name__=='__main__':
    a,ma,ca=exact(S);b,mb,cb=exact(R);c,mc,cc=exact(glue(S,CAP,0,3,0));assert len(ma)==6 and len(mb)==9 and not mc and not cb
    assert [a['sha'],b['sha'],c['sha']]==['eb95b8463e1c8c0ce91c28fc7a6ea7dd49089cbac81e044b0acdf8ba7175d97a','4e15efb1eb062ad566d3102a646461686b25871ea59bc46fe0fdac7eafa700cc','17f8c9fbfd9683cb4461f36155d6746b56b067b37d880908fc65bb14c8b2da54']
    Q,w,T,cl,lift,m,J,f,G=chart(S)
    for v in (0,1):
        fs=[f[6*v+i] for i in range(6)];assert len(set(fs))==6 and len(set(T[v]))==3;K=J.copy()
        for i in range(3):K.remove_edge(fs[i],fs[i+3],3*v+i)
        assert all(nx.has_path(K,fs[i],fs[i+3]) for i in range(3))
    rho=[[5,4,2,1,3],[0,2,4,3],[3,4,1,0],[5,0,1,2,4],[2,3,0,5,1],[3,4,0]];assert all(set(rho[v])==set(Q[v]) for v in Q)
    darts={(u,v) for u in Q for v in Q[u]};seen=set();nf=0
    for u,v in darts:
        if (u,v) in seen:continue
        nf+=1
        while (u,v) not in seen:seen.add((u,v));u,v=v,rho[v][(rho[v].index(u)+1)%len(rho[v])]
    assert nf==7 and len(Q)-Q.number_of_edges()+nf==0
    chain()
