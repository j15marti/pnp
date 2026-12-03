"""Exact bridge-block min-sum on supplied clause grains (integer weights).
Dependency: networkx. Run this file for deterministic tests. No global SAT oracle.
"""
import itertools as it
from collections import defaultdict, Counter
import random, json, hashlib
import networkx as nx


def optional_cover(vertices, edges, weights, costs, fixed):
    """Edges have one or two endpoints. Return exact energy and selected labels."""
    selected={e for e in edges if fixed.get(e)==1 or (e not in fixed and costs[e]<0)}
    available={e:vs for e,vs in edges.items() if e not in fixed and e not in selected}
    covered={v for e in selected for v in edges[e]}
    b={v:0 if v in covered else weights[v] for v in vertices}; choice={v:None for v in vertices}
    for e,vs in available.items():
        for v in vs:
            if costs[e]<b[v]: b[v]=costs[e]; choice[v]=e
    G=nx.Graph(); G.add_nodes_from(vertices)
    for e,vs in available.items():
        if len(vs)!=2: continue
        u,v=vs; gain=b[u]+b[v]-costs[e]
        if gain>0 and (not G.has_edge(u,v) or gain>G[u][v]['weight']):
            G.add_edge(u,v,weight=gain,label=e)
    M=nx.max_weight_matching(G); used={v for uv in M for v in uv}
    initial=sum(costs[e] for e in selected)
    selected.update(G[u][v]['label'] for u,v in M)
    selected.update(choice[v] for v in vertices if v not in used and choice[v] is not None)
    covered={v for e in selected for v in edges[e]}
    value=sum(costs[e] for e in selected)+sum(weights[v] for v in vertices if v not in covered)
    assert value==initial+sum(b.values())-sum(G[u][v]['weight'] for u,v in M)
    return value,selected


def solve(F,w,grains):
    assert sorted(i for R in grains for i in R)==list(range(len(F)))
    assert all(len(C)==len(set(map(abs,C))) and len(C)<=3 for C in F)
    counts=Counter(l for C in F for l in C); assert max(counts.values(),default=0)<=2
    assert len(w)==len(F) and all(isinstance(t,int) and t>=0 for t in w)
    G=nx.Graph(); local={}; containing=defaultdict(list)
    for a,R in enumerate(grains):
        u=('g',a); G.add_node(u); occ=defaultdict(list)
        for i in R:
            for l in F[i]: occ[l].append(i)
        xs=sorted({abs(l) for l in occ}); mixed=[x for x in xs if x in occ and -x in occ]
        local[u]=(R,occ,xs,mixed)
        for x in xs: containing[x].append(u)
    for x,rs in containing.items():
        if len(rs)>1:
            for u in rs: G.add_edge(u,('v',x),var=x)
    bridges=list(nx.bridges(G)); H=G.copy(); H.remove_edges_from(bridges)
    blocks=[sorted(B) for B in nx.connected_components(H)]; bi={u:i for i,B in enumerate(blocks) for u in B}
    Q=nx.Graph(); Q.add_nodes_from(range(len(blocks)))
    for u,v in bridges: Q.add_edge(bi[u],bi[v],ends={bi[u]:u,bi[v]:v},var=G[u][v]['var'])
    parent={}; order=[]; roots=[]
    for cc in nx.connected_components(Q):
        root=min(cc); roots.append(root); parent[root]=None
        for u,v in nx.bfs_edges(Q,root): parent[v]=u
        order.extend(nx.bfs_tree(Q,root))
    calls=0; ranks=[]; sectors=0; messages={}
    def ev(u,terms):
        nonlocal calls
        xs=local[u][2] if u[0]=='g' else [u[1]]
        U={x:[0,0] for x in xs}
        for x,arr in terms:
            for t in (0,1): U[x][t]=None if U[x][t] is None or arr[t] is None else U[x][t]+arr[t]
        if any(v==[None,None] for v in U.values()): return None
        if u[0]=='v':
            x=u[1]; t=min((t for t in (0,1) if U[x][t] is not None),key=lambda t:U[x][t]);return U[x][t],{x:t}
        R,occ,xs,mixed=local[u]; opt=None
        for bits in it.product(*[[t for t in (0,1) if U[x][t] is not None] for x in mixed]):
            a=dict(zip(mixed,bits)); base=sum(U[x][t] for x,t in a.items())
            covered={i for x,t in a.items() for i in occ[x if t else -x]}
            edges={}; costs={}; fixed={}; signs={}
            for x in xs:
                if x in a:continue
                l=x if x in occ else -x; signs[x]=l>0; edges[x]=occ[l]
                v=U[x] if l>0 else U[x][::-1]
                if v[0] is None: fixed[x]=1; costs[x]=0; base+=v[1]
                elif v[1] is None: fixed[x]=0; costs[x]=0; base+=v[0]
                else:base+=v[0];costs[x]=v[1]-v[0]
            val,S=optional_cover(R,edges,{i:0 if i in covered else w[i] for i in R},costs,fixed);calls+=1
            a.update({x:int((x in S)==sgn) for x,sgn in signs.items()})
            if opt is None or val+base<opt[0]:opt=(val+base,a)
        return opt
    def hard(t):return [0 if t==0 else None,0 if t==1 else None]
    for B in reversed(order):
        nodes=blocks[B]; root=nodes[0]; sub=H.subgraph(nodes); T=nx.bfs_tree(sub,root); tree={frozenset(e) for e in T.edges()}
        extra=[(u,v,G[u][v]['var']) for u,v in sub.edges() if frozenset((u,v)) not in tree];ranks.append(len(extra))
        ext=defaultdict(list)
        for C in Q[B]:
            if C==parent[B]:continue
            e=Q[B][C];ext[e['ends'][B]].append((e['var'],[messages[C,t][0] for t in (0,1)]))
        for pstate in ((None,) if parent[B] is None else (0,1)):
            opt=None
            for bits in it.product((0,1),repeat=len(extra)):
                sectors+=1; terms=defaultdict(list,{u:list(v) for u,v in ext.items()})
                if pstate is not None:
                    e=Q[B][parent[B]]; terms[e['ends'][B]].append((e['var'],hard(pstate)))
                for (u,v,x),t in zip(extra,bits):terms[u].append((x,hard(t)));terms[v].append((x,hard(t)))
                dp={}
                for u in reversed(list(T)):
                    incoming=list(terms[u]); children=list(T.successors(u))
                    for v in children:incoming.append((G[u][v]['var'],[None if dp[v,t] is None else dp[v,t][0] for t in (0,1)]))
                    if u==root:dp[u,None]=ev(u,incoming)
                    else:
                        v=next(T.predecessors(u)); x=G[u][v]['var']
                        for t in (0,1):dp[u,t]=ev(u,incoming+[(x,hard(t))])
                v=dp[root,None]
                if v is None or (opt is not None and v[0]>=opt[0]):continue
                assign={}; stack=[(root,None)]
                while stack:
                    u,t=stack.pop();a=dp[u,t][1];assign[u]=a
                    for z in T.successors(u):stack.append((z,a[G[u][z]['var']]))
                opt=(v[0],assign)
            assert opt is not None;messages[B,pstate]=opt
    value=sum(messages[B,None][0] for B in roots); witness={}; stack=[(B,None) for B in roots]
    while stack:
        B,t=stack.pop(); A=messages[B,t][1]
        for a in A.values():
            for x,s in a.items():assert x not in witness or witness[x]==s;witness[x]=s
        for C in Q[B]:
            if C==parent[B]:continue
            e=Q[B][C];stack.append((C,A[e['ends'][B]][e['var']]))
    assert value==energy(F,w,witness)
    return value,witness,dict(blocks=len(blocks),rank_total=sum(ranks),rank_max=max(ranks,default=0),mixed_max=max((len(v[3]) for v in local.values()),default=0),matching_calls=calls,sectors=sectors)


def energy(F,w,a):return sum(z for C,z in zip(F,w) if not any(bool(a[abs(l)])==(l>0) for l in C))
def brute(F,w):
    xs=sorted({abs(l) for C in F for l in C});return min(energy(F,w,dict(zip(xs,b))) for b in it.product((0,1),repeat=len(xs)))


def bks_half():
    F=[];n=2
    for l in [(1,2,2),(1,-2,-2)]:
        a,b,c=n+1,n+2,n+3;n+=3
        F.extend([(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)])
    return F


def chain(k,frustrated):
    G=nx.Graph();G.add_edges_from((3*i+j,3*i+(j+1)%3) for i in range(k) for j in range(3));G.add_edges_from((3*i+1,3*(i+1)) for i in range(k-1))
    ports={frozenset(e):j+1 for j,e in enumerate(G.edges())};n=len(ports);F=[];grains=[];leafports=[]
    for u in G:
        ps=[ports[frozenset((u,v))] for v in G[u]];d=len(ps);off=len(F); F.extend([[x] for x in ps]+[[-x] for x in ps]);grains.append(list(range(off,off+2*d)))
        for j in range(d):
            n+=1;x=n
            if frustrated:n+=1;y=n;leafports.extend((x,y));ls=(x,y)
            else:ls=(x,-x)
            for t,l in ((j,ls[0]),(j+d,ls[1])):
                F[off+t].append(l);F[off+(t+1)%(2*d)].append(l)
    for x in leafports:
        mp={1:-x}
        for z in range(2,9):n+=1;mp[z]=n
        off=len(F);F.extend([[mp[abs(l)]*(1 if l>0 else -1) for l in C] for C in bks_half()]);grains.append(list(range(off,len(F))))
    cnt=Counter(l for C in F for l in C);assert all(cnt[x]==cnt[-x]==2 for x in range(1,n+1));assert all(len(C)==3 and len(set(map(abs,C)))==3 for C in F)
    L=nx.Graph();L.add_nodes_from(range(len(F)));oc=defaultdict(list)
    for i,C in enumerate(F):
        for l in C:oc[l].append(i)
    L.add_edges_from(oc.values());largest=max(map(len,nx.connected_components(L)))
    assert largest==4*len(ports)
    return F,n,grains,largest


def main():
    rng=random.Random(1738);local_checks=0
    for _ in range(250):
        V=list(range(rng.randint(2,6)));E={i:tuple(rng.sample(V,rng.randint(1,2))) for i in range(rng.randint(1,8))};w={v:rng.randrange(8) for v in V};cost={e:rng.randrange(-5,8) for e in E};fixed={e:rng.randrange(2) for e in E if rng.random()<.2}
        got,_=optional_cover(V,E,w,cost,fixed)
        ref=min(sum(cost[e] for e in S)+sum(w[v] for v in V if not any(v in E[e] for e in S)) for bits in it.product((0,1),repeat=len(E)) if all(bits[e]==t for e,t in fixed.items()) for S in [{e for e in E if bits[e]}]);assert got==ref;local_checks+=1
    random_checks=0
    for _ in range(12):
        n=rng.choice((3,6))
        while True:
            p=[l for x in range(1,n+1) for l in (x,x,-x,-x)];rng.shuffle(p);F=[p[i:i+3] for i in range(0,len(p),3)]
            if all(len(set(map(abs,C)))==3 for C in F):break
        w=[rng.randrange(1,10) for C in F];ref=brute(F,w)
        for sz in (1,3,len(F)):
            grains=[list(range(i,min(i+sz,len(F)))) for i in range(0,len(F),sz)];got,_,_=solve(F,w,grains);assert got==ref;random_checks+=1
    H=bks_half(); assert [min(energy(H,[1]*10,{1:s,**dict(zip(range(2,9),b))}) for b in it.product((0,1),repeat=7)) for s in (0,1)]==[1,0]
    out=[]
    for k in (1,4,16):
        for bad in (False,True):
            F,n,R,largest=chain(k,bad);got,_,meta=solve(F,[1]*len(F),R);assert got==(5*k-2 if bad else 0);assert meta['rank_total']==k and meta['rank_max']==1
            src=(f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,C))+' 0\n' for C in F)).encode()
            out.append(dict(k=k,frustrated=bad,n=n,m=len(F),largest_literal_component=largest,minimum=got,source_bits=8*len(src),sha256=hashlib.sha256(src).hexdigest(),**meta))
    print(json.dumps(dict(local_checks=local_checks,random_partition_checks=random_checks,controls=out),indent=2))

if __name__=='__main__':main()
