"""Exact integer edge-cover messages for balanced proper 3-CNF (NetworkX).
Run this file for deterministic verification. All vertices/edge labels retained.
"""
import itertools as it, random, json
from collections import defaultdict
import networkx as nx


def local(V, E, w, cost, fixed):
    # E maps distinct literal-edge labels to endpoint pairs; fixed is 0/1.
    selected={e for e in E if fixed.get(e)==1 or (e not in fixed and cost.get(e,0)<0)}
    allowed={e:uv for e,uv in E.items() if e not in fixed and e not in selected}
    covered={v for e in selected for v in E[e]}
    b={v:0 if v in covered else w[v] for v in V}; choice={v:None for v in V}
    for e,(u,v) in allowed.items():
        c=cost.get(e,0)
        for x in (u,v):
            if c<b[x]: b[x]=c;choice[x]=e
    G=nx.Graph();G.add_nodes_from(V)
    for e,(u,v) in allowed.items():
        gain=b[u]+b[v]-cost.get(e,0)
        if gain>0 and (not G.has_edge(u,v) or gain>G[u][v]['weight']):
            G.add_edge(u,v,weight=gain,label=e)
    M=nx.max_weight_matching(G); matched=set()
    for u,v in M: selected.add(G[u][v]['label']);matched.update((u,v))
    selected.update(choice[v] for v in V if v not in matched and choice[v] is not None)
    cover={v for e in selected for v in E[e]}
    val=sum(cost.get(e,0) for e in selected)+sum(w[v] for v in V if v not in cover)
    assert val==sum(cost.get(e,0) for e in E if fixed.get(e)==1 or (e not in fixed and cost.get(e,0)<0))+sum(b.values())-sum(G[u][v]['weight'] for u,v in M)
    return val,selected


def literal_graph(F):
    occ=defaultdict(list)
    for i,C in enumerate(F):
        assert len(C)==3 and len(set(map(abs,C)))==3
        for l in C: occ[l].append(i)
    assert all(len(v)==2 for v in occ.values()) and all(-l in occ for l in occ)
    E={l:tuple(v) for l,v in occ.items()}; G=nx.Graph();G.add_nodes_from(range(len(F)));G.add_edges_from(E.values())
    V=[sorted(c) for c in nx.connected_components(G)]; idx={v:i for i,c in enumerate(V) for v in c}
    parts=[{} for _ in V]
    for l,uv in E.items():parts[idx[uv[0]]][l]=uv
    owner={l:idx[uv[0]] for l,uv in E.items()}
    return V,parts,owner


def complementary(V,E):
    # Add a dummy adjacent once to every vertex, then alternate Euler edges.
    G=nx.MultiGraph();G.add_nodes_from(V)
    for l,(u,v) in E.items():G.add_edge(u,v,key=l)
    dummy=-1
    for v in V:G.add_edge(dummy,v,key=0)
    selected={k for i,(u,v,k) in enumerate(nx.eulerian_circuit(G,source=dummy,keys=True)) if i%2==0 and k!=0}
    for S in (selected,set(E)-selected):assert {v for e in S for v in E[e]}==set(V)
    return selected


def solve(F,w,restore=True):
    V,E,own=literal_graph(F); q=len(V); H=nx.Graph();H.add_nodes_from(range(q)); internal=[[] for _ in V]; extra=[]
    for x in sorted(l for l in own if l>0):
        a,b=own[x],own[-x]
        if a==b: internal[a].append(x)
        elif nx.has_path(H,a,b):extra.append(x)
        else:H.add_edge(a,b,var=x)
    roots=[]; parent={}; order=[]
    for C in nx.connected_components(H):
        root=min(C); roots.append(root); parent[root]=None
        for a in nx.bfs_tree(H,root):
            order.append(a)
            for b in H[a]:
                if b not in parent:parent[b]=a
    best=None; calls=0
    for bits in it.product((0,1),repeat=len(extra) if restore else 0):
        pins=dict(zip(extra,bits)); msg={}
        for a in reversed(order):
            p=parent[a]; pl=None if p is None else H[a][p]['var']; pl=pl if pl is None or own[pl]==a else -pl
            children=[b for b in H[a] if b!=p]; base=0; cost={}; childlabels={}
            for b in children:
                x=H[a][b]['var']; l=x if own[x]==a else -x;childlabels[b]=l
                base+=msg[b,1][0];cost[l]=msg[b,0][0]-msg[b,1][0]
            fixed={l:(pins[abs(l)] if l>0 else 1-pins[abs(l)]) for l in E[a] if abs(l) in pins}
            for state in ((None,) if pl is None else (0,1)):
                opt=None
                for z in it.product((0,1),repeat=len(internal[a])):
                    f=dict(fixed)
                    if pl is not None:f[pl]=state
                    for x,t in zip(internal[a],z):f[x]=t;f[-x]=1-t
                    v,S=local(V[a],E[a],w,cost,f);calls+=1
                    if opt is None or base+v<opt[0]:opt=(base+v,S)
                msg[a,state]=opt
        val=sum(msg[a,None][0] for a in roots)
        if best is None or val<best[0]:
            selected=set(); stack=[(a,None) for a in roots]
            while stack:
                a,t=stack.pop();S=msg[a,t][1];selected.update(S)
                for b in H[a]:
                    if b==parent[a]:continue
                    x=H[a][b]['var'];l=x if own[x]==a else -x;stack.append((b,1-int(l in S)))
            best=(val,selected)
    if restore:
        assert all((x in best[1])!=(-x in best[1]) for x in own if x>0)
        assert best[0]==sum(w[i] for i,C in enumerate(F) if not any(l in best[1] for l in C))
    return best[0],best[1],(q,len(extra),max(map(len,internal)),calls)


def brute(F,w):
    n=max(abs(l) for C in F for l in C)
    return min(sum(w[i] for i,C in enumerate(F) if not any(bool(mask>>(abs(l)-1)&1)==(l>0) for l in C)) for mask in range(1<<n))


def balanced(n,rng):
    while True:
        p=[l for x in range(1,n+1) for l in (x,x,-x,-x)];rng.shuffle(p);F=[p[i:i+3] for i in range(0,len(p),3)]
        if all(len(set(map(abs,C)))==3 for C in F):return F


def star(k):
    # Central cubic circular ladder (2k vertices). Each edge links to one K3,3 leaf.
    central=nx.circular_ladder_graph(k);F=[[] for _ in central]; x=0
    for u,v in central.edges():
        x+=1;F[u].append(x);F[v].append(x);off=len(F);F.extend([[] for _ in range(6)])
        leaf=[(a,b) for a in range(3) for b in range(3,6)];a,b=leaf.pop(0);F[off+a].append(-x);F[off+b].append(-x)
        def pair(L):
            if not L:return []
            a=L[0]
            for i,b in enumerate(L[1:],1):
                if set(a).isdisjoint(b):
                    r=pair(L[1:i]+L[i+1:])
                    if r is not None:return [(a,b)]+r
            return None
        for a,b in pair(leaf):
            x+=1
            for t in a:F[off+t].append(x)
            for t in b:F[off+t].append(-x)
    return F


def bks():
    F=[];n=3
    for l in [(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]:
        a,b,c=n+1,n+2,n+3;n+=3
        F.extend([(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)])
    return F


def main():
    rng=random.Random(20261203);checks=0;coverchecks=0
    for _ in range(400):
        n=rng.randint(2,7);V=list(range(n));E={e:tuple(rng.sample(V,2)) for e in range(rng.randint(1,10))};w=[rng.randint(0,9) for _ in V];c={e:rng.randint(-6,8) for e in E};f={e:rng.randint(0,1) for e in E if rng.random()<.2}
        val,S=local(V,E,w,c,f);r=min(sum(c[e] for e in T)+sum(w[v] for v in V if not any(v in E[e] for e in T)) for bits in it.product((0,1),repeat=len(E)) if all(bits[e]==t for e,t in f.items()) for T in [{e for e in E if bits[e]}]);assert val==r;checks+=1
    for _ in range(72):
        F=balanced(rng.choice([3,6,9]),rng);w=[rng.randint(0,8) for C in F];V,E,_=literal_graph(F)
        for v,e in zip(V,E):complementary(v,e);coverchecks+=1
        exact,_,_=solve(F,w);low,_,_=solve(F,w,False);assert low<=exact==brute(F,w)
    F=bks();V,E,_=literal_graph(F)
    for v,e in zip(V,E):complementary(v,e);coverchecks+=1
    val,_,meta=solve(F,[1]*len(F));assert val==brute(F,[1]*len(F))==1
    stars=[]
    for k in [3,8,32,128]:
        F=star(k);w=[rng.randint(1,9) for C in F];v,_,m=solve(F,w);assert m[1]==0 and m[2]==4;stars.append([k,len(F),v,*m])
    print(json.dumps(dict(local=checks,random=72,complementary_components=coverchecks,bks=[val,*meta],stars=stars)))

if __name__=='__main__':main()
