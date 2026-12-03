import itertools, random, time, resource, sys, json, hashlib

# A grain is a DAG with one guarded arc per signed token. The three fixed
# implications t->s, s->c, c->s are appended when compiling its source.
def grain(groups, parallel):
    arcs=[]
    if parallel:  # parallel paths, each group is a series of arcs
        n=2
        for group in groups:
            u=0
            for j,g in enumerate(group):
                v=1 if j==len(group)-1 else n
                if v==n:n+=1
                arcs.append((u,v,g));u=v
            if not group:arcs.append((0,1,0))
    else:  # series layers, each group is a bank of parallel arcs
        n=len(groups)+1
        for i,group in enumerate(groups):
            u=0 if i==0 else i+1
            v=1 if i==len(groups)-1 else i+2
            arcs.extend((u,v,g) for g in group)
    return n,arcs

def lit(g,b):return g!=0 and bool(b[abs(g)-1])==(g>0)

def reach(G,b):
    n,arcs=G; adj=[[] for _ in range(n)]
    for u,v,g in arcs:
        if not lit(g,b):adj[u].append(v)
    seen={0};q=[0]
    for u in q:
        for v in adj[u]:
            if v not in seen:seen.add(v);q.append(v)
    return seen

def source(G,h):
    n,arcs=G; c=h+n+1; nxt=c+1; F=[]
    for u,v,g in arcs+[(1,0,0),(0,n,0),(n,0,0)]:
        a=h+u+1; z=h+v+1
        if g:F.append((g,-a,z))
        else:F.extend([(-a,z,nxt),(-a,z,-nxt)]);nxt+=1
    F.extend([(h+1,h+2,c),(-h-1,-h-2,-c)])
    return F,nxt-1

def check_source(G,b,src):
    F,n=src; h=len(b); r=reach(G,b); assert 1 not in r
    w=list(b)+[int(i in r) for i in range(G[0])]+[1]+[0]*(n-h-G[0]-1)
    assert all(any(lit(g,w) for g in C) for C in F)
    # Exact two-triangle source-energy witness, g=0, fresh u per clause.
    for C in F:
        a,d,e=[int(lit(g,w)) for g in C]
        assert any(len({a,d,u})>1 and len({1-u,e,0})>1 for u in (0,1))

def match(demands,h):
    # left vertices are path demands; right vertices are token IDs.
    own={}; assigned={}
    for start in range(len(demands)):
        parents={start:None}; q=[start]; seen=set(); free=None
        for u in q:
            for g in demands[u]:
                v=abs(g)-1
                if v in seen:continue
                seen.add(v)
                if v not in own:free=(u,v);break
                z=own[v]
                if z not in parents:parents[z]=(u,v);q.append(z)
            if free is not None:break
        if free is None:
            assert {abs(g)-1 for u in parents for g in demands[u]}==seen
            assert len(seen)<len(parents) # Hall certificate
            return None
        u,v=free
        while True:
            own[v]=u;assigned[u]=v
            if parents[u] is None:break
            u,v=parents[u]
    b=[0]*h
    for u,v in assigned.items():b[v]=int(v+1 in demands[u])
    assert all(any(lit(g,b) for g in D) for D in demands)
    return b

def honeycomb(radius,sat):
    root=(0,0); q=[(root,0)]; ix={root:0}; demands=[[]]; h=0
    for (x,y),d in q:
        if d==radius:continue
        for v in [(x-1,y),(x+1,y),(x,y+(1 if (x+y)%2==0 else -1))]:
            if v in ix:continue
            ix[v]=len(demands);demands.append([]);q.append((v,d+1));h+=1
            demands[ix[(x,y)]].append(h);demands[ix[v]].append(-h)
    if sat:h+=1;demands[0].append(h)
    return demands,h

def bench(radius,sat,method):
    t=time.process_time(); D,h=honeycomb(radius,sat); G=[grain([d],True) for d in D]; src=[source(g,h) for g in G]
    # Rename every private scope and encode the original proper 3-CNF.
    F=[];offset=0
    for f,n in src:
        F.extend(tuple(g if abs(g)<=h else (1 if g>0 else -1)*(abs(g)+offset) for g in C) for C in f);offset+=n-h
    raw=(f"p cnf {h+offset} {len(F)}\n"+"".join(" ".join(map(str,C))+" 0\n" for C in F)).encode()
    digest=hashlib.sha256(raw).hexdigest()
    # Both methods receive the same generator-supplied exact path-to-OR map.
    if method=='match':b=match(D,h)
    else:b=next((x for x in itertools.product((0,1),repeat=h) if all(any(lit(g,x) for g in d) for d in D)),None)
    assert (b is not None)==sat
    if b is not None:
        for g,s in zip(G,src):check_source(g,b,s)
    print(json.dumps(dict(radius=radius,sat=sat,method=method,grains=len(D),guards=h,clauses=len(F),N=8*len(raw),sha256=digest,cpu=time.process_time()-t,rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)),flush=True)

def tests():
    rng=random.Random(120309); formula_tests=token_tests=source_tests=dag_tests=0
    for _ in range(80):
        m=rng.randint(1,4); F=[tuple((1 if rng.randrange(2) else -1)*v for v in rng.sample(range(1,5),3)) for i in range(m)]
        h=3*m; clause_groups=[list(range(3*i+1,3*i+4)) for i in range(m)]
        vg=[[[ -(3*i+j+1) for i,C in enumerate(F) for j,l in enumerate(C) if l==v],[-(3*i+j+1) for i,C in enumerate(F) for j,l in enumerate(C) if l==-v]] for v in range(1,5)]
        G=[grain([d],True) for d in clause_groups]+[grain(g,False) for g in vg]
        src=[source(g,h) for g in G]; found=False
        for b in itertools.product((0,1),repeat=h):
            expected=all(any(lit(g,b) for g in d) for d in clause_groups) and all(any(all(lit(g,b) for g in group) for group in groups) for groups in vg)
            actual=all(1 not in reach(g,b) for g in G); assert actual==expected;token_tests+=1
            if actual and not found:
                for g,s in zip(G,src):check_source(g,b,s);source_tests+=1
                found=True
        brute=any(all(any(lit(g,b) for g in C) for C in F) for b in itertools.product((0,1),repeat=4));assert found==brute;formula_tests+=1
    # Maximal token claims for each original variable orientation. Include
    # explicit UNSAT proper 3-CNF containing all eight sign patterns.
    orientation_tests=0; unsat_controls=0
    for k in range(81):
        F=list(itertools.product((1,-1),(2,-2),(3,-3))) if k==0 else [tuple((1 if rng.randrange(2) else -1)*v for v in rng.sample(range(1,5),3)) for i in range(rng.randint(8,16))]
        cg=[list(range(3*i+1,3*i+4)) for i in range(len(F))]
        vg=[[[ -(3*i+j+1) for i,C in enumerate(F) for j,l in enumerate(C) if l==v],[-(3*i+j+1) for i,C in enumerate(F) for j,l in enumerate(C) if l==-v]] for v in range(1,5)]
        G=[grain([d],True) for d in cg]+[grain(g,False) for g in vg]
        found=False
        for b in itertools.product((0,1),repeat=4):
            tokens=[int(lit(g,b)) for C in F for g in C]
            expected=all(any(lit(g,b) for g in C) for C in F)
            actual=all(1 not in reach(g,tokens) for g in G)
            assert actual==expected;orientation_tests+=1;found|=actual
        unsat_controls+=not found
        if k==0:assert not found
    for _ in range(120):
        n=5; E=[(i,j) for i in range(n) for j in range(i+1,n) if rng.randrange(2)]; paths=[]
        def dfs(u,p):
            if u==n-1:paths.append(p);return
            for j,(a,b) in enumerate(E):
                if a==u:dfs(b,p|{j})
        dfs(0,set());disjoint=all(not (a&b) for a,b in itertools.combinations(paths,2))
        elimination=all(any(c <= ((a|b)-{e}) for c in paths) for a,b in itertools.combinations(paths,2) for e in a&b)
        assert disjoint==elimination;dag_tests+=1
    for r in range(1,4):
        for sat in (False,True):
            D,h=honeycomb(r,sat); assert (match(D,h) is not None)==sat
    print(json.dumps(dict(formula_tests=formula_tests,token_tests=token_tests,source_tests=source_tests,dag_tests=dag_tests,orientation_tests=orientation_tests,unsat_controls=unsat_controls,discrepancies=0)))

if __name__=='__main__':
    if len(sys.argv)==1:tests()
    else:
        resource.setrlimit(resource.RLIMIT_CPU,(2,3));resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,512*1024**2))
        bench(int(sys.argv[1]),bool(int(sys.argv[2])),sys.argv[3])
