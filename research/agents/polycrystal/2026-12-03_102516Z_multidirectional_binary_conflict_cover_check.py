#!/usr/bin/env python3
"""Exact binary-core / demand reconciliation, and reproducible paired tests."""
import itertools, random, time, hashlib, json, sys, resource, subprocess, os
from collections import deque

def val(l,a): return a[abs(l)] == (l>0)
def ok(F,a): return all(any(val(l,a) for l in c) for c in F)
def closure(adj, starts):
    seen=set(starts); stack=list(seen)
    while stack:
        for y in adj[stack.pop()]:
            if y not in seen: seen.add(y); stack.append(y)
    return seen

def compile_graph(n,B,D):
    adj={i:[] for i in range(-n,n+1) if i}
    for a,b in B:
        adj[-a].append(b); adj[-b].append(a)
    # Each reachability result is derived from the actual binary core.
    reach={a:closure(adj,[a]) for a in adj}
    if any(-a in reach[a] and a in reach[-a] for a in range(1,n+1)):
        return None, adj, reach
    opts=[(j,l) for j,c in enumerate(D) for l in c if -l not in reach[l]]
    G=[set() for _ in opts]
    for i,(j,a) in enumerate(opts):
        for k in range(i):
            u,b=opts[k]
            if j==u or -b in reach[a]: G[i].add(k); G[k].add(i)
    return (opts,G),adj,reach

def extend(n,reach,pins):
    S=set().union(*(reach[l] for l in pins)) if pins else set()
    assert not any(-x in S for x in S)
    for x in range(1,n+1):
        if x in S or -x in S: continue
        U=S|reach[x]
        if any(-a in U for a in U): U=S|reach[-x]
        assert not any(-a in U for a in U)
        S=U
    return {x:x in S for x in range(1,n+1)}

def chordal_cover(G):
    # MCS, followed by explicit perfect elimination verification.
    n=len(G); alive=set(range(n)); score=[0]*n; order=[]
    while alive:
        u=max(alive,key=lambda i:(score[i],-i)); alive.remove(u); order.append(u)
        for v in G[u]&alive: score[v]+=1
    order.reverse(); pos={v:i for i,v in enumerate(order)}
    for u in order:
        later=[v for v in G[u] if pos[v]>pos[u]]
        if later:
            v=min(later,key=pos.__getitem__)
            if any(w!=v and w not in G[v] for w in later): return None
    alive=set(range(n)); independent=[]; cover=[]
    for u in order:
        if u not in alive: continue
        C={u}|(G[u]&alive); independent.append(u); cover.append(C); alive-=C
    assert len(independent)==len(cover)
    assert sum(map(len,cover))==n
    assert all(all(v==u or v in G[u] for v in C) for C in cover for u in C)
    return independent,cover

def graph_solve(n,B,D):
    result,adj,reach=compile_graph(n,B,D)
    if result is None:return False,None,0,0
    opts,G=result; R=chordal_cover(G)
    if R is None:return None,None,len(opts),None
    I,C=R
    if len(I)<len(D): return False,None,len(opts),len(I)
    a=extend(n,reach,[opts[i][1] for i in I]); assert ok(B+D,a)
    return True,a,len(opts),len(I)

def brute(n,B,D):
    # Exhaustive shared guards, no enumeration of private variables.
    for bits in itertools.product((False,True),repeat=n):
        a=dict(enumerate(bits,1))
        if ok(B+D,a):return True,a
    return False,None

def lattice_tree(radius):
    root=(0,0); distance={root:0}; Q=deque([root]); edges=[]
    while Q:
        x,y=Q.popleft(); d=distance[x,y]
        if d==radius:continue
        for v in [(x-1,y),(x+1,y),(x,y+(1 if (x+y)%2==0 else -1))]:
            if v not in distance:distance[v]=d+1; Q.append(v); edges.append(((x,y),v))
    return list(distance),edges

def honeycomb(radius,sat):
    V,E=lattice_tree(radius); ports={v:[] for v in V}; B=[]; bundles=[]; n=0
    for u,v in E:
        left=[n+1,n+2];right=[n+3,n+4];n+=4
        ports[u]+=left;ports[v]+=right;bundles.append((left,right))
        B.extend((-a,-b) for a in left for b in right)
    if sat:n+=1;ports[V[0]].append(n)
    return n,B,list(ports.values()),bundles

def proper_source(n,D,bundles):
    # Original proper 3-CNF source: guarded DAG + fixed return arcs + NAE.
    F=[]; grains=[]; current=n
    def new():
        nonlocal current
        current+=1;return current
    def grain(layers):
        path=[new() for _ in range(len(layers)+1)]; s,t=path[0],path[-1]; c=new()
        for u,v,guards in zip(path,path[1:],layers):
            for h in guards:F.append((h,-u,v))
        fixes=[]
        for u,v in [(t,s),(s,c),(c,s)]:
            z=new();fixes.append(z);F.extend([(-u,v,z),(-u,v,-z)])
        F.extend([(s,t,c),(-s,-t,-c)]);grains.append((path,c,layers,fixes))
    for demand in D:grain([[l] for l in demand])
    for L,R in bundles:grain([[-l for l in L],[-l for l in R]])
    assert all(len(set(map(abs,c)))==3 for c in F)
    return current,F,grains

def verify_source(a,F,grains):
    a=a.copy()
    for path,c,layers,fixes in grains:
        alive=True;a[path[0]]=True;a[c]=True
        for v,guards in zip(path[1:],layers):
            alive=alive and any(not val(h,a) for h in guards);a[v]=alive
        assert not alive
        for z in fixes:a[z]=False
    assert ok(F,a)
    # Faithful NAE reduction, Boolean reference g=0. Construct private u.
    for C in F:
        x,y,z=[val(l,a) for l in C]
        assert any(len({x,y,u})>1 and len({not u,z,False})>1 for u in (False,True))

def worker(radius,sat,method):
    resource.setrlimit(resource.RLIMIT_CPU,(2,3))
    resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,512*1024**2))
    t=time.process_time();n,B,D,bundles=honeycomb(radius,sat);nv,F,grains=proper_source(n,D,bundles)
    # Same source and adapter in each method, including hashing and lifting.
    raw=(f'p cnf {nv} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
    if method=='cover':ans,a,k,alpha=graph_solve(n,B,D)
    else:ans,a=brute(n,B,D);k=alpha=None
    assert ans==sat
    if ans:verify_source(a,F,grains)
    print(json.dumps(dict(radius=radius,sat=sat,method=method,grains=len(D),guards=n,clauses=len(F),bits=8*len(raw),sha=hashlib.sha256(raw).hexdigest(),answer=ans,options=k,alpha=alpha,cpu=time.process_time()-t,rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))

def regression():
    rng=random.Random(121203); total=admitted=nonchordal=0
    for _ in range(800):
        n=rng.randint(1,7);ls=[i for i in range(-n,n+1) if i]
        B=[tuple(rng.choices(ls,k=2)) for _ in range(rng.randrange(9))]
        D=[tuple(rng.choices(ls,k=rng.randint(1,4))) for _ in range(rng.randrange(7))]
        truth,_=brute(n,B,D);result,_,reach=compile_graph(n,B,D)
        if result is None:assert not truth
        else:
            opts,G=result
            # Exhaustive independent transversal by selecting one per demand.
            choices=[[i for i,(j,l) in enumerate(opts) if j==k] for k in range(len(D))]
            feasible=any(all(b not in G[a] for a,b in itertools.combinations(I,2)) for I in itertools.product(*choices))
            assert feasible==truth
        ans,*_=graph_solve(n,B,D)
        if ans is None:nonchordal+=1
        else:assert ans==truth;admitted+=1
        total+=1
    # Independent replay of the balanced 20-clause UNSAT source.
    def S(u,v,w,a,b,c):return [(u,-a,b),(v,-b,c),(w,a,-c),(a,b,c),(-a,-b,-c)]
    F=S(1,2,2,4,5,6)+S(1,-2,-2,7,8,9)+S(-1,3,3,10,11,12)+S(-1,-3,-3,13,14,15)
    assert all(sum(c.count(l) for c in F)==2 for l in range(-15,16) if l)
    assert all(len(set(map(abs,c)))==3 for c in F)
    assert brute(15,[],F)[0]==False
    # Clique-LP integrality gap: every clique is within a clause or a conflicting pair.
    print(json.dumps(dict(regression=total,admitted=admitted,nonchordal=nonchordal,balanced_assignments=32768,discrepancies=0)))

if __name__=='__main__':
    if len(sys.argv)>1:worker(int(sys.argv[1]),bool(int(sys.argv[2])),sys.argv[3])
    else:
        regression()
        for r in [1,2,3,5,10,20]:
            for sat in [False,True]:
                for method in ['cover','brute']:
                    # Avoid repeating very large exhausted baseline runs.
                    if r>3 and method=='brute':continue
                    p=subprocess.run([sys.executable,__file__,str(r),str(int(sat)),method],capture_output=True,text=True,timeout=10)
                    print(p.stdout.strip() if p.returncode==0 else json.dumps(dict(radius=r,sat=sat,method=method,returncode=p.returncode,stderr=p.stderr[-500:])),flush=True)
