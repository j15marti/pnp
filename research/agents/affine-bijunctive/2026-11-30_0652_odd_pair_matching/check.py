import networkx as nx, itertools as it, random, json, hashlib, collections
rng=random.Random(301106)
def pair(F):
    d=collections.defaultdict(lambda:[[],[]]); pairs=[]; U=[]
    for C in F:
        C=tuple(sorted(C,key=abs)); d[tuple(map(abs,C))][sum(x<0 for x in C)%2].append(C)
    for a,b in d.values():
        k=min(len(a),len(b)); U+=a[k:]+b[k:]
        for C,D in zip(a[:k],b[:k]):
            same=[x for x,y in zip(C,D) if x==y]; pairs.append(('OR',same) if same else ('NAE',C))
    return pairs,U
def ev(F,x):
    d=[sum(x[abs(l)-1]==(l>0) for l in C) for C in F]; return sum(v==0 for v in d),sum(v%2==0 for v in d)
def minpair(P,n,pins):
    G=nx.Graph(); slots=[]; by=collections.defaultdict(list); const=0
    for i,(typ,C) in enumerate(P):
        const+=1; S=[('s',i,j) for j in range(len(C))]; slots+=S; G.add_nodes_from(S)
        for j,l in enumerate(C):
            p=('p',i,j); G.add_node(p); by[abs(l)].append((p,l))
            if abs(l) not in pins or pins[abs(l)]==(l>0):
                for s,w in zip(S,[-1,0,1]): G.add_edge(p,s,weight=w)
    def zero(l): return abs(l) not in pins or pins[abs(l)]!=(l>0)
    for v,L in by.items():
        assert len(L)<=2
        if len(L)==1:
            p,l=L[0]; a=('d',v); G.add_node(a); slots.append(a)
            if zero(l): G.add_edge(p,a,weight=0)
        else:
            (p,l),(q,k)=L
            if (l>0)==(k>0):
                if zero(l) and zero(k): G.add_edge(p,q,weight=0)
            else:
                a=('a',v); G.add_node(a)
                if zero(l): G.add_edge(p,a,weight=0)
                if zero(k): G.add_edge(q,a,weight=0)
    if len(G)%2: slots.append(('pad',)); G.add_node(slots[-1])
    G.add_weighted_edges_from((a,b,0) for a,b in it.combinations(slots,2)); M=nx.min_weight_matching(G)
    assert len(M)*2==len(G)
    mate={a:b for e in M for a,b in (e,e[::-1])}; x=[pins.get(i,0) for i in range(1,n+1)]
    for v,L in by.items():
        vals=[(mate[p][0]=='s')==(l>0) for p,l in L]; assert len(set(vals))==1; x[v-1]=int(vals[0]); assert v not in pins or pins[v]==x[v-1]
    return const+sum(G[a][b]['weight'] for a,b in M),tuple(x)
def solve(F,n,pins):
    P,U=pair(F); B=sorted({abs(l) for C in U for l in C}-pins.keys()); ans={}; calls=0
    for z in it.product(range(2),repeat=len(B)):
        g=pins|dict(zip(B,z)); e,x=minpair(P,n,g); eu,tu=ev(U,x); val=e+eu; t=len(P)+tu; assert ev(F,x)==(val,t); calls+=1
        if t not in ans or val<ans[t]: ans[t]=val
    return ans,calls
def gen(v,mode):
    G=nx.random_regular_graph(3,v,seed=rng.randrange(10**9)); edges=list(G.edges()); ids={frozenset(e):i+1 for i,e in enumerate(edges)}; L={i:[] for i in G}; cyc=nx.cycle_basis(G)[0] if mode else []; ce={frozenset((a,b)) for a,b in zip(cyc,cyc[1:]+cyc[:1])}; active={}
    for a,b in edges:
        j=ids[frozenset((a,b))]; s=rng.choice([-1,1]); L[a].append(s*j); L[b].append(-s*j if frozenset((a,b)) in ce else rng.choice([-1,1])*j)
    F=[]
    for a,C in L.items():
        D=[l if a in cyc and frozenset(edges[abs(l)-1]) in ce else -l for l in C]; F.extend([tuple(C),tuple(D)])
    if mode==2:
        for _ in range(1):
            j=rng.randrange(1,len(edges)+1); pp=[(i,k) for i,C in enumerate(F) for k,l in enumerate(C) if l==j]; nn=[(i,k) for i,C in enumerate(F) for k,l in enumerate(C) if l==-j]; a,b=rng.choice(pp),rng.choice(nn); H=[list(C) for C in F]; H[a[0]][a[1]]*=-1; H[b[0]][b[1]]*=-1
            if len({tuple(sorted(C)) for C in H})==len(H): F=list(map(tuple,H))
    assert len({tuple(sorted(C)) for C in F})==len(F)
    assert collections.Counter(l for C in F for l in C)=={s*j:2 for j in range(1,len(edges)+1) for s in [-1,1]}
    return F,len(edges)
R=collections.Counter(); rows=[]
for v in [4,6,8]:
    for mode in range(3):
        for rep in range(3):
            F,n=gen(v,mode); P,U=pair(F); B={abs(l) for C in U for l in C}; hist=[(x,*ev(F,x)) for x in it.product(range(2),repeat=n)]; R['words']+=len(hist); R['formulas']+=1
            for r in [0,1,3]:
                pins={i:rng.randrange(2) for i in rng.sample(range(1,n+1),r)}; a,c=solve(F,n,pins); ref={}; counts=collections.Counter()
                for x,e,t in hist:
                    if all(x[i-1]==b for i,b in pins.items()): ref[t]=min(ref.get(t,e),e); counts[t,e]+=1
                assert a==ref; R['matching_calls']+=c; R['guards']+=1
                for t,emin in ref.items():
                    for e in range(emin,len(F)+1):
                        num=sum(z for (tt,ee),z in counts.items() if tt==t and ee<=e); lo=(max(0,n-len(P)-len(B|pins.keys()))+2)//3; assert num>=2**lo; R['saturation_checks']+=1
                if r==0: rows.append({'n':n,'u':len(U),'b':len(B),'modes':mode,'min':min(a.values()),'sha256':hashlib.sha256(('p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,C))+' 0\n' for C in F)).encode()).hexdigest()})
print(json.dumps({'counts':R,'rows':rows},indent=2))
for v in [8,16,32]:
    F,n=gen(v,1); P,U=pair(F); C=next(C for typ,C in P if typ=='NAE'); pins={abs(l):int(l>0) for l in C}
    a,c=solve(F,n,{}); b,d=solve(F,n,pins); assert min(a.values())==0 and min(b.values())>=1
    z='p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,C))+' 0\n' for C in F)
    print(json.dumps({'n':n,'N':8*len(z),'sha256':hashlib.sha256(z.encode()).hexdigest(),'guard':pins,'root_min':min(a.values()),'guard_min':min(b.values()),'t':list(a),'calls':c+d}))
