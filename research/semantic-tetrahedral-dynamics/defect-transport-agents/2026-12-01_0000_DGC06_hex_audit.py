# DGC06 reproducibility: NetworkX 3.6.1, Python 3.
import json, hashlib, itertools
from collections import Counter
import networkx as nx

def triangulation(r,bad=False):
    G=nx.grid_2d_graph(r+1,r+1)
    ok,emb=nx.check_planarity(G); assert ok
    seen=set(); faces=[]
    for u,v in emb.edges():
        if (u,v) not in seen: faces.append(emb.traverse_face(u,v,seen))
    es={frozenset((u,v)):i for i,(u,v) in enumerate(sorted(G.edges()))}
    vs={v:i for i,v in enumerate(sorted(G))}; n=len(vs); m=len(es); tris=[]
    for j,f in enumerate(faces):
        for a,b in zip(f,f[1:]+f[:1]):
            e=n+es[frozenset((a,b))]; h=n+m+j
            tris.extend([(vs[a],e,h),(vs[b],e,h)])
    if bad:
        a,b,c=tris.pop(0); d=n+m+len(faces)
        tris.extend([(a,b,d),(b,c,d),(c,a,d)])
    return tris

def dual(tris):
    side={}; H=nx.Graph(); H.add_nodes_from(range(len(tris)))
    for i,t in enumerate(tris):
        for a,b in itertools.combinations(t,2): side.setdefault(tuple(sorted((a,b))),[]).append(i)
    assert all(len(z)==2 for z in side.values())
    H.add_edges_from(z for z in side.values())
    assert all(d==3 for _,d in H.degree()) and nx.is_connected(H)
    return H

def expand(H):
    assert list(H)==list(range(len(H)))
    ok,emb=nx.check_planarity(H); assert ok
    rot={u:list(emb.neighbors_cw_order(u)) for u in H}; cs=[]
    for u in H:
        for j,v in enumerate(rot[u]):
            k=rot[v].index(u)
            cs.append([3*u+j,3*u+(j+1)%3,3*v+k])
    return cs,rot

def native_graph(cs):
    n=len(cs); G=nx.Graph(); G.add_nodes_from(range(2*n))
    G.add_edges_from((v,n+c) for c,cl in enumerate(cs) for v in cl)
    assert nx.is_connected(G) and nx.is_bipartite(G) and all(d==3 for _,d in G.degree())
    ok,emb=nx.check_planarity(G); assert ok
    return G,emb

def phase_trial(rot,root,independent=False):
    phase={0:root}; stack=[0]; checks=0
    while stack:
        u=stack.pop()
        for i,v in enumerate(rot[u]):
            j=rot[v].index(u); checks+=1
            if independent:
                poss=[t for t in range(3) if (phase[u]==i)==(t==(j+2)%3) and (phase[u]==(i+2)%3)==(t==j)]
                assert len(poss)==1; p=poss[0]
            else:p=(j+2-(phase[u]-i))%3
            if v in phase and phase[v]!=p:return None,checks
            if v not in phase:phase[v]=p;stack.append(v)
    return [3*u+phase[u] for u in sorted(phase)],checks

def acquire_chart(cs):
    n=len(cs); G,em=native_graph(cs); seen=set(); faces=[]; face_of={}
    for u,v in em.edges():
        if (u,v) not in seen:
            f=em.traverse_face(u,v,seen); a=len(faces); faces.append(f)
            for i in range(len(f)):face_of[f[i],f[(i+1)%len(f)]]=a
    E=sum(len(f)//4-1 for f in faces)
    incident={u:{face_of[u,v] for v in G[u]} for u in G}
    assert all(len(f)==3 for f in incident.values())
    colors={}; todo=[0]; done=set()
    for i,f in enumerate(sorted(incident[0])):colors[f]=i
    while todo:
        u=todo.pop()
        if u in done:continue
        assert len(incident[u]&colors.keys())>=2
        known={colors[f] for f in incident[u] if f in colors}; unknown=incident[u]-colors.keys()
        assert len(known)==3-len(unknown)
        if unknown:colors[next(iter(unknown))]=next(iter(set(range(3))-known))
        done.add(u);todo.extend(v for v in G[u] if v not in done)
    for color in range(3):
        hexes=[f for i,f in enumerate(faces) if colors[i]==color]
        if any(len(f)!=6 for f in hexes):continue
        hexes=[f if f[0]<n else f[1:]+f[:1] for f in hexes]
        loc={u:(i,j) for i,f in enumerate(hexes) for j,u in enumerate(f)}
        assert len(loc)==2*n
        pairs={}; succ={}
        for u in range(n):
            i,j=loc[u];assert j%2==0
            v=next(v for v in G[u] if v not in hexes[i]);k,l=loc[v];assert l%2==1
            a=3*i+j//2;b=3*k+((l+3)%6)//2;succ[a]=b
            if i<k:pairs.setdefault((i,k),[]).append((a%3,b%3))
            elif k<i:pairs.setdefault((k,i),[]).append((b%3,a%3))
        assert len(set(succ.values()))==n
        links=nx.Graph();links.add_nodes_from(range(len(hexes)))
        for (i,k),ps in pairs.items():
            for p,q in itertools.combinations(ps,2):
                if p[0]!=q[0] and p[1]!=q[1]:links.add_edge(i,k);break
        strand={};lens=[]
        for a in succ:
            if a in strand:continue
            v=a;length=0
            while v not in strand:strand[v]=len(lens);v=succ[v];length+=1
            lens.append(length)
        rows=[[strand[3*i+j] for j in range(3)] for i in range(len(hexes))]
        cnt=Counter(tuple(sorted((a,b))) for row in rows for a,b in itertools.combinations(row,2) if a!=b)
        assert all(c%2==0 for c in cnt.values())
        forced={i for i,l in enumerate(lens) if l%2}
        conflict=any(sum(a in forced for a in row)>1 for row in rows)
        return dict(E=E,hexes=len(hexes),link_components=nx.number_connected_components(links),strands=len(lens),odd_strands=len(forced),odd_pin_conflict=conflict)
    return None

def audit(H,name,brute=False):
    cs,rot=expand(H);n=len(cs);chart=acquire_chart(cs);assert chart is not None
    words=[];checks=0
    for s in range(3):
        sol,k=phase_trial(rot,s);checks+=k
        other,_=phase_trial(rot,s,True);assert other==sol
        if sol is not None:
            S=set(sol);assert len(S)==n//3 and all(sum(x in S for x in c)==1 for c in cs)
            words.append(sol)
    ref=None
    if brute:
        ref=0
        for comb in itertools.combinations(range(n),n//3):
            S=set(comb)
            if all(sum(x in S for x in c)==1 for c in cs):ref+=1
        assert ref==len(words)
    assert not (chart['odd_pin_conflict'] and words)
    enc=json.dumps(cs,separators=(',',':')).encode()
    return dict(name=name,n=n,N=8*len(enc),sha256=hashlib.sha256(enc).hexdigest(),covers=len(words),checks=checks,brute_count=ref,**chart)

if __name__=='__main__':
    out=[audit(nx.complete_graph(4),'K4',True),audit(nx.circular_ladder_graph(3),'triangular prism',True),audit(nx.circular_ladder_graph(4),'cube')]
    for r in [1,2,3,4,8,12]:
        for bad in [False,True]:
            out.append(audit(dual(triangulation(r,bad)),f'grid-{r}-'+('stellar' if bad else 'barycentric')))
    print(json.dumps(out,indent=2))
