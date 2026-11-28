import itertools, random, networkx as nx, time, tracemalloc
rng=random.Random(20261128)
edges=list(itertools.combinations(range(5),2))
def make(types,signs):
    adj=[[] for _ in types]
    for k,(u,v) in enumerate(edges):adj[u].append((k,0));adj[v].append((k,signs[k]))
    return adj

def brute(types,adj):
    for x in itertools.product(range(2),repeat=10):
        vals=[[x[k]^s for k,s in a] for a in adj]
        if all((len(set(a))==1 if t=='E' else sum(a)==2) for t,a in zip(types,vals)):return True
    return False

def solve(types,adj):
    # Collapse E constraints over edge variables. Keep exact signed maps.
    p=list(range(10));z=[0]*10
    def f(i):
        if p[i]==i:return i,0
        a,b=f(p[i]);return a,b^z[i]
    for t,a in zip(types,adj):
        if t!='E':continue
        for (v,s) in a[1:]:
            u,q=a[0];r,b=f(u);w,c=f(v)
            if r==w:
                if b^c^q^s:return False,0,0
            else:p[w]=r;z[w]=b^c^q^s
    rows=[]; seen=set()
    for t,a in zip(types,adj):
        if t!='B':continue
        aa=tuple(sorted((f(v)[0],f(v)[1]^s) for v,s in a))
        key=min(aa,tuple(sorted((v,1^s) for v,s in aa)))
        if key not in seen:seen.add(key);rows.append(aa)
    occ={}
    for i,a in enumerate(rows):
        for v,s in a:occ.setdefault(v,[]).append((i,s))
    high=sorted(v for v,a in occ.items() if len(a)>2)
    # Tiny controls enumerate high words; parity projection unnecessary here.
    ntry=0; calls=0
    for bits in itertools.product(range(2),repeat=len(high)):
        ntry+=1;h=dict(zip(high,bits));need=[2-sum(h[v]^s for v,s in a if v in h) for a in rows]
        private=[0]*len(rows); es=[];intervals=[]; tags={}; priv=[[] for _ in rows]
        for v,a in occ.items():
            if v in h:continue
            if len(a)==1:private[a[0][0]]+=1;priv[a[0][0]].append((v,a[0][1]));continue
            (u,s),(w,t)=a
            if s==t:tags[v]=(len(es),s);es.append((u,w))
            else:
                mid=len(rows)+len(intervals);intervals.append((1,1));tags[v]=(len(es),s);es.extend([(u,mid),(w,mid)])
        deg=[0]*(len(rows)+len(intervals))
        for u,v in es:deg[u]+=1;deg[v]+=1
        bounds=[(max(0,b-private[i]),min(b,deg[i])) for i,b in enumerate(need)]+intervals
        if any(g>f or g<0 or f>deg[i] for i,(g,f) in enumerate(bounds)):continue
        # Weighted matching: all incidence ports and d-f required slots must be covered.
        G=nx.Graph(); ports=[[] for _ in deg]; mandatory=set()
        for k,(u,v) in enumerate(es):
            a=('p',k,0);b=('p',k,1);ports[u].append(a);ports[v].append(b);mandatory.update([a,b]);G.add_edge(a,b,weight=2)
        for i,(g,upper) in enumerate(bounds):
            for k in range(deg[i]-g):
                a=('s',i,k);required=k<deg[i]-upper
                if required:mandatory.add(a)
                for b in ports[i]:G.add_edge(a,b,weight=1+required)
        G.add_nodes_from(mandatory);calls+=1
        M=nx.max_weight_matching(G); covered={a for e in M for a in e}
        if mandatory<=covered:
            selected={k for k in range(len(es)) if (('p',k,0),('p',k,1)) in M or (('p',k,1),('p',k,0)) in M}
            for v,(k,s) in tags.items():h[v]=int(k in selected)^s
            used=[0]*len(deg)
            for k in selected:
                u,v=es[k];used[u]+=1;used[v]+=1
            for i,a in enumerate(priv):
                left=need[i]-used[i]
                assert 0<=left<=len(a)
                for k,(v,s) in enumerate(a):h[v]=int(k<left)^s
            x=[h.get(f(i)[0],0)^f(i)[1] for i in range(10)]
            vals=[[x[k]^s for k,s in a] for a in adj]
            assert all((len(set(a))==1 if t=='E' else sum(a)==2) for t,a in zip(types,vals))
            return True,ntry,calls
    return False,ntry,calls

stats={'cases':0,'SAT':0,'UNSAT':0,'UNKNOWN':0,'mismatch':0,'factor_calls':0,'high_trials':0,'all_B_cases':0,'all_B_unknown':0}
tracemalloc.start();t=time.perf_counter()
for i in range(160):
    types='BBBBB' if i<80 else ''.join(rng.choice('EB') for j in range(5)); signs=[rng.randrange(2) for _ in edges]; adj=make(types,signs)
    ref=brute(types,adj);res,nt,nc=solve(types,adj);stats['cases']+=1;stats['SAT' if ref else 'UNSAT']+=1;stats['UNKNOWN']+=res is None;stats['mismatch']+=res is not None and res!=ref;stats['factor_calls']+=nc;stats['high_trials']+=nt;stats['all_B_cases']+=i<80;stats['all_B_unknown']+=i<80 and res is None
print(stats, 'elapsed_s',round(time.perf_counter()-t,3),'tracemalloc_peak',tracemalloc.get_traced_memory()[1])
