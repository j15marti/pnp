"""DPT02 exact curvature-defect terminal. Save companion octa script as dpt02_octa.py."""
import json
from dpt02_octa import octa,parity_certificate
import networkx as nx

def face_chart(G,C):
    co=nx.bipartite.color(G);X=sorted(v for v in G if co[v]==0);Y=sorted(v for v in G if co[v]==1);xi={v:i for i,v in enumerate(X)};yi={v:i for i,v in enumerate(Y)}
    assert all(sorted(yi[w] for w in G[v])==C[i] for i,v in enumerate(X))
    _,emb=nx.check_planarity(G);seen=set();n=len(C)
    V=[tuple(i for i,cs in enumerate(C) if c in cs) for c in range(n)]
    adj=[[] for _ in V]
    for v,w in emb.edges():
        if (v,w) in seen:continue
        walk=emb.traverse_face(v,w,seen); assert len(walk)%2==0
        if walk[0] not in xi:walk=walk[1:]+walk[:1]
        xs=[xi[a] for a in walk[::2]];cs=[yi[a] for a in walk[1::2]]
        assert len(set(xs))==len(xs)
        f=len(V);V.append(tuple(xs));adj.append([])
        for i,c in enumerate(cs):
            uv=(xs[i],xs[(i+1)%len(xs)]);assert set(uv)<=set(V[c]);adj[f].append((c,uv));adj[c].append((f,uv))
    assert len(V)==2*n+2
    assert all(len(adj[c])==3 for c in range(n))
    return V,adj

def solve(G,C,cap=50_000_000,reverse=False,Ecap=1):
    n=len(C);V,adj=face_chart(G,C)
    E=sum(len(v)//2-1 for v in V[n:]);long=[i for i in range(n,len(V)) if len(V[i])>3]
    if E>Ecap:return dict(answer='DECLINE',E=E,long_faces=len(long),visits=0)
    longset=set(long);pre=sorted(set(v for f in long for v in V[f]));budget=E+2
    root=n-1 if reverse else 0;order=[root];seen={root};parent={}
    for f in order:
        for g,uv in (reversed(adj[f]) if reverse else adj[f]):
            if g not in seen:seen.add(g);order.append(g);parent[g]=uv
    assert len(order)==len(V)
    a=[-1]*n;visits=0;branches=0;decline=False;found=None;fail_leaves=0
    def dfs(pos,d):
        nonlocal visits,branches,decline,found,fail_leaves
        trail=[]
        while pos<len(order):
            visits+=1
            if visits>cap:decline=True;break
            f=order[pos];vs=V[f];unknown=[v for v in vs if a[v]<0];s=sum(a[v] for v in vs if a[v]>=0)
            assert len(unknown)<=1
            if f in longset:
                assert not unknown
                pos+=1;continue
            opts=[]
            if f<n:
                if unknown and s in (0,1):opts=[(1-s,d)]
                elif not unknown and s==1:opts=[(None,d)]
            else:
                if unknown:
                    if s==1:opts=[(0,d)]
                    elif s==0:
                        opts=[(1,d)]
                        if d<budget:opts.append((0,d+1))
                elif s==1:opts=[(None,d)]
                elif s==0 and d<budget:opts=[(None,d+1)]
            if not opts:fail_leaves+=1;break
            if len(opts)==2:
                branches+=1;u=unknown[0]
                for val,dd in opts:
                    a[u]=val;dfs(pos+1,dd);a[u]=-1
                    if found is not None or decline:break
                break
            val,d=opts[0]
            if val is not None:a[unknown[0]]=val;trail.append(unknown[0])
            pos+=1
        else:
            if d==budget:
                assert -1 not in a and all(sum(a[v] for v in V[c])==1 for c in range(n));found=[v for v in range(n) if a[v]]
            else:fail_leaves+=1
        for v in trail:a[v]=-1
    pretrials=0
    for word in range(1<<len(pre)):
        pretrials+=1
        for j,v in enumerate(pre):a[v]=(word>>j)&1
        if any(a[v]==a[w]==1 for f in long for v,w in zip(V[f],V[f][1:]+V[f][:1])):continue
        budget=E+2-sum(len(V[f])//2-sum(a[v] for v in V[f]) for f in long)
        if budget<0:continue
        for selected in V[root]:
            if any(a[v]>=0 and a[v]!=int(v==selected) for v in V[root]):continue
            unassigned=[v for v in V[root] if a[v]<0]
            for v in unassigned:a[v]=int(v==selected)
            dfs(1,0)
            for v in unassigned:a[v]=-1
            if found is not None or decline:break
        if found is not None or decline:break
    return dict(answer='SAT' if found is not None else ('DECLINE' if decline else 'UNSAT'),E=E,visits=visits,branches=branches,fail_leaves=fail_leaves,pretrials=pretrials,witness=found)

if __name__=='__main__':
    out=[]
    for k in [3,6,9,12,15,18,21,24,27,30]:
        G,C=octa(k);x=solve(G,C);y=solve(G,C,reverse=True);p=parity_certificate(C)
        if x['answer']!='DECLINE' and y['answer']!='DECLINE':assert x['answer']==y['answer']
        if p['answer']!='DECLINE' and x['answer']!='DECLINE':assert p['answer']==x['answer']
        row=dict(k=k,n=len(C),forward=x,reverse=y,parity=p['answer']);out.append(row);print(json.dumps(row),flush=True)
    with open('DPT02_face_results.json','w') as f:json.dump(out,f,indent=2)
