"""ERT03 reproducible audit. Python 3 + NetworkX. No external solver labels.
Canonical encoding: compact JSON array of sorted original variable triples.
"""
import itertools as it, networkx as nx, json, hashlib, random
from collections import Counter
from functools import reduce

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
    assert nx.is_connected(G) and nx.is_bipartite(G) and all(d==3 for _,d in G.degree()) and nx.check_planarity(G)[0]
    color=nx.bipartite.color(G); X=sorted(i for i in G if color[i]==color[0]); C=sorted(set(G)-set(X)); idx={v:i for i,v in enumerate(C)}
    return [sorted(idx[j] for j in G[i]) for i in X]

def chart(C):
    n=len(C); rr=[0]*n
    for i,t in enumerate(C):
        for c in t:rr[c]|=1<<i
    B={}
    for r in rr:
        while r:
            j=r.bit_length()-1
            if j in B:r^=B[j]
            else:B[j]=r;break
    f=[0]*n;h=0
    for j in range(n):
        if j not in B:f[j]=1<<h;h+=1
        else:
            r=B[j]^(1<<j)
            while r:
                i=(r&-r).bit_length()-1;f[j]^=f[i];r^=1<<i
    assert all(reduce(int.__xor__,[f[i] for i in range(n) if r>>i&1],0)==0 for r in rr)
    return h,f

def incidence(C,f):
    labels=sorted(set(f));ix={a:i for i,a in enumerate(labels)};inc=[[] for _ in C]
    for i,t in enumerate(C):
        for c in t:inc[c].append(ix[f[i]])
    return labels,inc

def sub(r,s,a,p):
    for k,v in s.items():
        u=(r.get(k,0)-a*v)%p
        if u:r[k]=u
        else:r.pop(k,None)

def modchart(C,f,p,certificate=False):
    labels,inc=incidence(C,f);m=len(labels);B={};P={}
    for i,t in enumerate(inc):
        r=dict(Counter(t));r[m]=1;r={k:v%p for k,v in r.items() if v%p};proof={i:1}
        while r:
            j=min(r);a=r[j]
            if j==m:
                if certificate:
                    out={}
                    for k,v in proof.items():sub(out,dict(Counter(inc[k]))|{m:1},-v,p)
                    assert out=={m:a}
                return None,m,proof if certificate else None
            if j not in B:
                a=pow(a,-1,p);B[j]={k:v*a%p for k,v in r.items()}
                if certificate:P[j]={k:v*a%p for k,v in proof.items()}
                break
            sub(r,B[j],a,p)
            if certificate:sub(proof,P[j],a,p)
    return B,m,None

def solve(C,f,p,cap=16):
    B,m,proof=modchart(C,f,p,certificate=(p==3))
    if B is None:return 'UNSAT',0,0,None,proof
    free=[j for j in range(m) if j not in B];d=len(free);trials=0
    if d>cap:return 'DECLINE',d,0,None,None
    ix={a:i for i,a in enumerate(sorted(set(f)))}
    for t in it.product(range(2),repeat=d):
        trials+=1;x=dict(zip(free,t));good=True
        for j,r in sorted(B.items(),reverse=True):
            x[j]=(r.get(m,0)-sum(v*x[k] for k,v in r.items() if k!=m and k!=j))%p
            if x[j]>1:good=False;break
        if not good:continue
        y=[x[ix[v]] for v in f];counts=[0]*len(C)
        for i,t in enumerate(C):
            for c in t:counts[c]+=y[i]
        assert all(v==1 for v in counts)
        return 'SAT',d,trials,[i for i,v in enumerate(y) if v],None
    return 'UNSAT',d,trials,None,None

def prism(n):return [sorted(((i-1)%n,i,(i+1)%n)) for i in range(n)]
BASE=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]

def exact(C):
    n=len(C);masks=[sum(1<<j for j in t) for t in C];inc=[[i for i,t in enumerate(C) if j in t] for j in range(n)]
    def go(rem):
        if not rem:return [],None
        c=min((j for j in range(n) if rem>>j&1),key=lambda j:sum(masks[i]&rem==masks[i] for i in inc[j])); children=[]
        for i in inc[c]:
            if masks[i]&rem!=masks[i]:continue
            a,p=go(rem^masks[i])
            if a is not None:return [i]+a,None
            children.append([i,p])
        return None,[c,children]
    def verify(rem,p):
        c,children=p;assert rem>>c&1
        assert [i for i,_ in children]==[i for i in inc[c] if masks[i]&rem==masks[i]]
        return 1+sum(verify(rem^masks[i],t) for i,t in children)
    w,p=go((1<<n)-1)
    if w is None:return None,verify((1<<n)-1,p),p
    assert sum(masks[i].bit_count() for i in w)==n and reduce(int.__or__,[masks[i] for i in w],0)==(1<<n)-1
    return w,0,None

def packing(C):
    P=[];used=set()
    for i,t in enumerate(C):
        if not used.intersection(t):P.append(i);used.update(t)
    return P,len(C)-len(used)

def E(G):
    ok,e=nx.check_planarity(G);assert ok;seen=set();a=0
    for u,v in e.edges():
        if (u,v) in seen:continue
        face=e.traverse_face(u,v,seen);assert len(face)%2==0;a+=len(face)//4-1
    return a

def digest(C):
    b=json.dumps(C,separators=(',',':')).encode()
    return dict(N=8*len(b),sha=hashlib.sha256(b).hexdigest())

def stress():
    R=random.Random(8203);summary=Counter();best={};seen=set()
    for n in [12,18,24,30,36]:
        C=prism(n);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+c) for i,t in enumerate(C) for c in t)
        for i in range(2500):
            a,b=R.sample(range(n),2);c=R.choice(C[a]);d=R.choice(C[b])
            if c==d or d in C[a] or c in C[b]:continue
            G.remove_edges_from([(a,n+c),(b,n+d)]);G.add_edges_from([(a,n+d),(b,n+c)])
            if not nx.is_connected(G) or not nx.check_planarity(G)[0]:
                G.remove_edges_from([(a,n+d),(b,n+c)]);G.add_edges_from([(a,n+c),(b,n+d)]);continue
            C[a]=sorted([j for j in C[a] if j!=c]+[d]);C[b]=sorted([j for j in C[b] if j!=d]+[c]);summary['accepted']+=1
            if summary['accepted']%3:continue
            data=digest(C);seen.add(data['sha']);summary['tests']+=1
            w,nodes,proof=exact(C);h,f=chart(C);ans,dim,trials,ww,cert=solve(C,f,3)
            assert ans=='DECLINE' or (ans=='SAT')==(w is not None)
            kind='sat' if w is not None else 'unsat';summary[kind]+=1;summary['reference_nodes']+=nodes;summary['trials']+=trials
            if cert is not None:summary['mod3_inconsistent']+=1
            if ans=='DECLINE':summary['decline']+=1
            P,D=packing(C)
            if D==3:
                summary[kind+'_D3']+=1;e=E(G)
                if kind not in best or e>best[kind]['E']:
                    best[kind]=dict(n=n,C=[t[:] for t in C],h=h,dim=dim,D=D,E=e,conn=nx.edge_connectivity(G),P=P,w=w,proof=proof,nodes=nodes,**data)
    return dict(summary),len(seen),best

if __name__=='__main__':
    out=[]
    for name,C in [(f'octa-{k}',octa(k)) for k in [3,6,9,12,15,18,21,24,27,30]]+[(f'prism-{n}',prism(n)) for n in [6,12,24,48,96]]+[('base12',BASE)]:
        h,f=chart(C);record={'name':name,'n':len(C),'h':h,'m':len(set(f)),**digest(C)}
        for p in [3,1009]:
            a,m,_=modchart(C,list(range(len(C))),p);record[f'orig_{p}']=None if a is None else m-len(a)
            ans,d,t,w,proof=solve(C,f,p);record[f'quot_{p}']=[ans,d,t,w]
            if proof is not None:record['certificate_mod3']=sorted(proof.items())
        out.append(record)
    print(json.dumps(dict(controls=out,stress=stress()),indent=2))
