"""Conflict-graph guarded high-tail counting pilot. Python 3, NetworkX.
Original variable IDs 1..n. No SAT-only simplification, no graph-witness counting.
"""
import itertools as it, random, time, json, hashlib, networkx as nx
from collections import Counter
from functools import lru_cache

def make_graph(F,n):
    occ={v:[] for v in range(-n,n+1) if v}
    for j,C in enumerate(F):
        assert len(C)==3 and len(set(map(abs,C)))==3
        for l in C:occ[l].append(j)
    assert all(len(v)==2 for v in occ.values()) and len(set(map(lambda C:tuple(sorted(C)),F)))==len(F)
    A=[set() for _ in F];degree=Counter()
    for v in range(1,n+1):
        for a,b in it.product(occ[v],occ[-v]):
            assert a!=b;A[a].add(b);A[b].add(a);degree[a]+=1;degree[b]+=1
    assert all(degree[j]==6 for j in range(len(F)))
    return tuple(map(frozenset,A)),occ

def counter(F,n):
    A,occ=make_graph(F,n);m=len(F);cost=Counter()
    @lru_cache(None)
    def lp2(V):
        cost['lp_calls']+=1;G=nx.Graph();L=[(0,v) for v in V];G.add_nodes_from(L);G.add_nodes_from((1,v) for v in V)
        for v in V:
            for w in A[v]&V:G.add_edge((0,v),(1,w));cost['double_edges']+=1
        return len(nx.algorithms.bipartite.maximum_matching(G,top_nodes=L))//2
    @lru_cache(None)
    def vc(V,k):
        cost['vc_nodes']+=1
        if k<0:return False
        if not V:return True
        if k>=len(V):return True
        l=lp2(V)
        if l>2*k:return False
        for v in sorted(V):
            W=V-{v};H=A[v]&V
            if 2+lp2(W)==l:
                cost['nt_reductions']+=1;return vc(W,k-1)
            R=W-H
            if 2*len(H)+lp2(R)==l:
                cost['nt_reductions']+=1;return vc(R,k-len(H))
        v=min(V,key=lambda v:(-len(A[v]&V),v));H=A[v]&V
        cost['branches']+=1
        return vc(V-{v},k-1) or vc(V-{v}-H,k-len(H))
    def feasible(g,t):
        cost['oracle_calls']+=1
        B=frozenset(j for v,b in g.items() for j in occ[v if b else -v]);return vc(frozenset(range(m))-B,m//2+t-len(B))
    def enumerate_cap(g,t,K):
        count=0;words=[]
        def rec(g):
            nonlocal count
            if count==K:return
            if not feasible(g,t):return
            if len(g)==n:
                w=sum(b<<(v-1) for v,b in g.items());assert sum(not any(((w>>(abs(l)-1))&1)==(l>0) for l in C) for C in F)>=m//2-t
                count+=1;words.append(w);return
            v=next(v for v in range(1,n+1) if v not in g)
            for b in (0,1):
                g[v]=b;rec(g);del g[v]
                if count==K:break
        rec(dict(g));assert len(set(words))==count;return count
    return feasible,enumerate_cap,cost

def randomF(n,r):
    for tries in range(100000):
        L=[l for v in range(1,n+1) for l in (v,v,-v,-v)];r.shuffle(L);F=[tuple(L[i:i+3]) for i in range(0,len(L),3)]
        if all(len(set(map(abs,C)))==3 for C in F) and len(set(tuple(sorted(C)) for C in F))==len(F):return F
    raise RuntimeError('generator cap')
def mono(q):
    F=[]
    for i in range(q):
        a=(3*i+1,3*i+2,3*i+3);b=(3*i+1,3*((i+1)%q)+2,3*((i+2)%q)+3)
        F.extend([a,b,tuple(-v for v in a),tuple(-v for v in b)])
    return F

def unsat():
    F=[];v=1
    def S(l):
        nonlocal v
        a,b,c=v+1,v+2,v+3;v+=3
        F.extend([(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)])
    for s in (1,-1):
        v+=1;y=v;S((s,y,y));S((s,-y,-y))
    assert v==15;return F

def brute(F,n):
    return [sum(not any(((w>>(abs(l)-1))&1)==(l>0) for l in C) for C in F) for w in range(1<<n)]

def run():
    r=random.Random(54133);st=time.perf_counter();total=Counter();rows=[];cells=0;wc=0
    for n,F in [(n,randomF(n,r)) for n in (6,9,12) for _ in range(5)]+[(6,mono(2)),(9,mono(3)),(15,unsat())]:
        E=brute(F,n);wc+=len(E);f,c,cost=counter(F,n);m=len(F)
        for g in ({},{1:0},{1:1,2:0}):
            for t in (0,1,2):
                exp=sum(e>=m//2-t and all((w>>(v-1)&1)==b for v,b in g.items()) for w,e in enumerate(E))
                assert f(g,t)==bool(exp);assert c(g,t,7)==min(exp,7);cells+=1
        total.update(cost);rows.append({'n':n,'m':m,'sha256':hashlib.sha256(json.dumps(F).encode()).hexdigest(),'sat':0 in E,'maxE':max(E),'cost':dict(cost)})
    print(json.dumps({'cases':rows,'cells':cells,'brute_words':wc,'cost':total,'seconds':time.perf_counter()-st},indent=2))

def top_count(F,n,g):
    A,occ=make_graph(F,n);color={};comp={};free=0
    for v in range(len(F)):
        if v in color:continue
        q=[v];color[v]=0;comp[v]=free
        for u in q:
            for w in A[u]:
                if w in color:
                    if color[w]==color[u]:return 0
                else:color[w]=1-color[u];comp[w]=free;q.append(w)
        free+=1
    fixed={}
    for v,b in g.items():
        j=occ[v if b else -v][0];c=comp[j];orient=color[j]
        if c in fixed and fixed[c]!=orient:return 0
        fixed[c]=orient
    return 1<<(free-len(fixed))

def growing():
    rows=[]
    for q in (2,8,32,128,512,2048):
        F=mono(q);n=3*q
        a=[top_count(F,n,g) for g in ({},{1:0},{1:0,2:1})];assert a==[2,1,0]
        rows.append({'n':n,'type':'connected','counts':a})
    for c in (1,4,16,64,256):
        F=[tuple((1 if l>0 else -1)*(abs(l)+6*i) for l in C) for i in range(c) for C in mono(2)];n=6*c
        a=top_count(F,n,{});assert a==2**c
        rows.append({'n':n,'type':'disconnected','exact':str(a),'capped':min(n*n,a)})
    for c in (1,4,16,64,256):
        F=[tuple((1 if l>0 else -1)*(abs(l)+15*i) for l in C) for i in range(c) for C in unsat()];n=15*c
        assert top_count(F,n,{})==0
        rows.append({'n':n,'type':'UNSAT-blocks','exact':'0'})
    print(json.dumps(rows,indent=2))
if __name__=='__main__':
    import sys
    growing() if '--growing' in sys.argv else run()
