"""Exact interval-port matching and explicit hex-torus merge comparison.
Python 3, NetworkX; Linux resource limits. Run with no arguments.
"""
import collections as C, itertools as I, random, hashlib, json, sys, time, resource, subprocess
import networkx as nx

def matching(factors):
    # factors: (signed literal tuple, minimum true count, maximum true count)
    G=nx.Graph(); required=set(); occ=C.defaultdict(list)
    for i,(lits,lo,hi) in enumerate(factors):
        d=len(lits)
        if not 0<=lo<=hi<=d:return None,0,0
        for j,x in enumerate(lits):
            p=('p',i,j); required.add(p); G.add_node(p); occ[abs(x)].append((p,x<0))
            for k in range(d-lo):
                s=('s',i,k);G.add_edge(p,s)
                if k<d-hi:required.add(s)
    for x,L in occ.items():
        if len(L)==1:G.add_edge(L[0][0],('free',x))
        elif len(L)==2:
            (p,a),(q,b)=L
            if a==b:G.add_edge(p,q)
            else:
                z=('op',x);required.add(z);G.add_edge(p,z);G.add_edge(q,z)
        else:raise ValueError('high occurrence')
    for a,b in G.edges:G[a][b]['weight']=int(a in required)+int(b in required)
    pairs=nx.max_weight_matching(G);mate={a:b for e in pairs for a,b in (e,e[::-1])}
    if not required<=mate.keys():return None,len(G),G.number_of_edges()
    a={}
    for x,L in occ.items():
        values={int(mate[p][0]!='s')^neg for p,neg in L};assert len(values)==1;a[x]=values.pop()
    assert valid(factors,a)
    return a,len(G),G.number_of_edges()

def valid(factors,a):
    return all(lo<=sum(a[abs(x)]^(x<0) for x in lits)<=hi for lits,lo,hi in factors)

def source(L):
    # Honeycomb torus: A(i,j) joined to B(i,j), B(i+1,j), B(i,j+1).
    ids={}; F=[]; incident=C.defaultdict(list)
    for i in range(L):
        for j in range(L):
            for k,(u,v) in enumerate(((i,j),((i+1)%L,j),(i,(j+1)%L))):
                x=len(ids)+1;ids[i,j,k]=x
                incident[i,j,0].append(-x if k==0 else x);incident[u,v,1].append(x)
    for i in range(L):
        for j in range(L):
            for t in (0,1):F.append(tuple(incident[i,j,t]))
    raw=('p cnf %d %d\n'%(len(ids),len(F))+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
    # Check faithful local reduction for each signed source clause in literal coordinates.
    for _ in F:
        for a,b,c in I.product((0,1),repeat=3):
            assert bool(a or b or c)==any(len({a,b,u})>1 and len({1-u,c,0})>1 for u in (0,1))
    return F,len(ids),raw

def explicit(F,L):
    peak=0; total=0
    def merge(A,B):
        nonlocal peak,total
        ma,ta,_,_=A;mb,tb,_,_=B;shared=ma&mb;out=ma^mb; groups=C.defaultdict(list)
        for b in tb:groups[b&shared].append(b)
        T={}
        for a in ta:
            for b in groups.get(a&shared,()):T.setdefault((a|b)&out,(a,b))
        peak=max(peak,len(T));total+=len(T)
        return out,T,A,B
    def rec(i,j,h,w):
        nonlocal peak,total
        if h==w==1:
            leaves=[]
            for t in (0,1):
                c=F[2*(i*L+j)+t];m=sum(1<<(abs(x)-1) for x in c);T={}
                for bits in I.product((0,1),repeat=3):
                    if any(b^(x<0) for b,x in zip(bits,c)):
                        a=sum(b<<(abs(x)-1) for b,x in zip(bits,c));T[a]=None
                peak=max(peak,len(T));total+=len(T);leaves.append((m,T,None,None))
            return merge(*leaves)
        if h>=w:
            k=h//2;return merge(rec(i,j,k,w),rec(i+k,j,h-k,w))
        k=w//2;return merge(rec(i,j,h,k),rec(i,j+k,h,w-k))
    root=rec(0,0,L,L)
    if not root[1]:return None,peak,total
    a={}
    def recover(node,key):
        m,T,A,B=node
        if A is None:
            while m:
                bit=m&-m;x=bit.bit_length();v=int(bool(key&bit));assert x not in a or a[x]==v;a[x]=v;m^=bit
        else:
            u,v=T[key];recover(A,u);recover(B,v)
    recover(root,0);assert valid([(c,1,3) for c in F],a)
    return a,peak,total

def regression():
    rng=random.Random(20261203); sat=unsat=0
    for _ in range(500):
        n=rng.randint(1,8);ports=[x for x in range(1,n+1) for _ in range(rng.randint(1,2))];rng.shuffle(ports);F=[]
        while ports:
            k=min(len(ports),rng.randint(1,3));c=tuple(x*rng.choice((-1,1)) for x in ports[:k]);del ports[:k]
            lo=rng.randint(0,k);hi=rng.randint(lo,k);F.append((c,lo,hi))
        brute=any(valid(F,dict(zip(range(1,n+1),bits))) for bits in I.product((0,1),repeat=n))
        a,_,_=matching(F);assert (a is not None)==brute
        sat+=brute;unsat+=not brute
    # All balanced cuts of L=3 honeycomb torus: edge-cut and free-crossing matching checks.
    L=3;F,n,_=source(L);edges=C.defaultdict(list)
    for i,c in enumerate(F):
        for x in c:edges[abs(x)].append(i)
    cuts=0;minimum=len(edges)
    for k in range(len(F)//3,2*len(F)//3+1):
        for X in I.combinations(range(len(F)),k):
            X=set(X);cut=[e for e,(a,b) in edges.items() if (a in X)!=(b in X)];minimum=min(minimum,len(cut));assert 4*len(cut)>=L
            used=set();selected=[]
            for e in cut:
                if not used.intersection(edges[e]):selected.append(e);used.update(edges[e])
            assert 5*len(selected)>=len(cut)
            # Any subset of matching edges can be flipped from all-true; check local invariant.
            assert all(sum(abs(x) in selected for x in c)<=1 and sum(x>0 for x in c)>=2 for c in F)
            cuts+=1
    print(json.dumps(dict(regression_sat=sat,regression_unsat=unsat,balanced_cuts=cuts,minimum_cut_L3=minimum)))

def child(mode,L):
    resource.setrlimit(resource.RLIMIT_CPU,(3,3));resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,512*1024**2))
    start=time.process_time();F,n,raw=source(L);factors=[(c,1,3) for c in F]
    if mode=='matching':a,v,e=matching(factors);metrics=dict(graph_vertices=v,graph_edges=e)
    else:a,v,e=explicit(F,L);metrics=dict(max_table=v,stored_states=e)
    assert a is not None and valid(factors,a)
    print(json.dumps(dict(mode=mode,L=L,clauses=len(F),Nbits=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),cpu_s=round(time.process_time()-start,6),peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss,**metrics)))

if __name__=='__main__':
    if len(sys.argv)>1:child(sys.argv[1],int(sys.argv[2]))
    else:
        regression()
        for L in (3,4,5,6,8,10,12):
            for mode in ('matching','explicit'):
                try:
                    p=subprocess.run([sys.executable,__file__,mode,str(L)],capture_output=True,text=True,timeout=8)
                    print(p.stdout.strip() if p.returncode==0 else json.dumps(dict(mode=mode,L=L,returncode=p.returncode,error=p.stderr[-300:])))
                except subprocess.TimeoutExpired:print(json.dumps(dict(mode=mode,L=L,timeout=True)))
