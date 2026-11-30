import itertools as it, random, collections, hashlib, time, resource, json
import networkx as nx
rng=random.Random(8311)
st=collections.Counter()
def split(F,n):
    C=collections.Counter(tuple(sorted(c)) for c in F); occ=collections.Counter(l for c in F for l in c)
    assert all(len(set(map(abs,c)))==3 for c in F) and all(occ[i]==occ[-i]==2 for i in range(1,n+1))
    P=[];U=[]
    for c,k in sorted(C.items()):
        neg=tuple(sorted(-l for l in c)); j=min(k,C[neg])
        if c<neg:P.extend([c]*j)
        U.extend([c]*(k-j))
    return P,U
def lit(l,x):return x[abs(l)]^(l<0)
def energy(F,x):return sum(not any(lit(l,x) for l in c) for c in F)
def solve(F,n,guard):
    P,U=split(F,n); B=sorted({abs(l) for c in U for l in c}-guard.keys()); best=len(F)+1; bx=None
    for bits in it.product((0,1),repeat=len(B)):
        st['branches']+=1; g=guard|dict(zip(B,bits)); G=nx.Graph(); slots={}; ends=collections.defaultdict(list); H=4*n+1; baseline=0
        f=lambda t:int(t in (1,2))
        for v,c in enumerate(P):
            fixed=sum(lit(l,g) for l in c if abs(l) in g); free=[l for l in c if abs(l) not in g]; baseline+=f(fixed)
            slots[v]=[(('s',v,j),f(fixed+j)-f(fixed+j-1)) for j in range(1,len(free)+1)]
            G.add_nodes_from(s for s,d in slots[v])
            for l in free:ends[abs(l)].append((v,l<0))
        gadgets={}
        for i,es in ends.items():
            assert len(es)==2; (u,a),(v,b)=es; assert u!=v
            p=('p',i); q=('q',i); G.add_node(p)
            if a==b:
                G.add_edge(p,q,weight=2*H)
                for s,d in slots[u]:G.add_edge(p,s,weight=H+d)
                for s,d in slots[v]:G.add_edge(q,s,weight=H+d)
            else:
                for z in (u,v):
                    for s,d in slots[z]:G.add_edge(p,s,weight=H+d)
            gadgets[i]=(p,q,u,a,b)
        M=nx.max_weight_matching(G,weight='weight'); mate={a:b for e in M for a,b in (e,e[::-1])}; x=g.copy()
        for i,(p,q,u,a,b) in gadgets.items():
            assert p in mate and (a!=b or q in mate)
            x[i]=int((mate[p]!=q) if a==b else mate[p][1]==u)^a
        E=energy(F,x); reward=sum(G[a][b]['weight'] for a,b in M)-H*sum(1+(a==b) for p,q,u,a,b in gadgets.values())
        assert E==energy(U,g)+len(P)-baseline-reward
        st['matches']+=1;st['graph_nodes']+=len(G);st['graph_edges']+=G.number_of_edges();st['checked_clauses']+=len(F)
        if E<best:best,bx=E,x
    return best,bx
def gen(v):
    while True:
        a=list(range(v))*3;rng.shuffle(a);es=list(zip(a[::2],a[1::2]))
        if any(u==w for u,w in es):continue
        G=nx.Graph(es)
        if not nx.is_connected(G):continue
        C=[[] for _ in range(v)]
        for i,(u,w) in enumerate(es,1):
            C[u].append(i*rng.choice([-1,1])); C[w].append(i*rng.choice([-1,1]))
        F=[d for c in C for d in (c,[-l for l in c])]
        if len({tuple(sorted(c)) for c in F})==len(F):return F,len(es)
def brute(F,n,g):
    free=[i for i in range(1,n+1) if i not in g];h=collections.Counter()
    for b in it.product((0,1),repeat=len(free)):
        x=g|dict(zip(free,b));h[energy(F,x)]+=1;st['brute_words']+=1
    return h
def cap(F,n,g,e,K):
    todo=[g];count=0
    while todo and count<K:
        a=todo.pop();m,x=solve(F,n,a)
        if m>e:continue
        i=next((i for i in range(1,n+1) if i not in a),None)
        if i is None:count+=1
        else:todo.extend([a|{i:1},a|{i:0}])
    return count
def dimacs(F,n):return ('p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
if __name__=='__main__':
    t=time.monotonic();rows=[];cell=0;pos=neg=0;partial=0
    for v in (4,6,8):
        for j in range(8):
            F,n=gen(v)
            if j%2:
                opts=[(i,k) for i in range(len(F)) for k in range(i+1,len(F)) if len(set(map(abs,F[i]))&set(map(abs,F[k])))==1 and any(-l in F[k] for l in F[i])]
                if opts:
                    i,k=rng.choice(opts);l=next(l for l in F[i] if -l in F[k]);F[i]=[-z if z==l else z for z in F[i]];F[k]=[-z if z==-l else z for z in F[k]];partial+=1
            for r in (0,2,min(5,n)):
                g={i:rng.randrange(2) for i in rng.sample(range(1,n+1),r)}; h=brute(F,n,g); e,x=solve(F,n,g);assert e==min(h) and energy(F,x)==e;cell+=1;pos+=e==0;neg+=e>0
                P,U=split(F,n);D={abs(l) for c in U for l in c}|g.keys()
                for threshold in h:
                    assert sum(c for z,c in h.items() if z<=threshold)>=2**max(0,n-len(D)-len(P));st['affine_bound_checks']+=1
                if v==4 and j<3:
                    for threshold in (0,1):assert cap(F,n,g,threshold,7)==min(7,sum(c for z,c in h.items() if z<=threshold));st['cap_checks']+=1
    for v in (16,32,64,128,256):
        F,n=gen(v); e,x=solve(F,n,{});assert e==0;g={abs(l):int(l>0) for l in F[0]};f,y=solve(F,n,g);assert f>=1;raw=dimacs(F,n);rows.append(dict(n=n,N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),root=e,guarded=f,guard=g))
    print(json.dumps(dict(cells=cell,sat=pos,unsat=neg,perturbed=partial,counts=st,growth=rows,seconds=time.monotonic()-t,maxrss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),indent=2))
