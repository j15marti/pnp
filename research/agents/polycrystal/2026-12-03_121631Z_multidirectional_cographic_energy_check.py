import sys, itertools, random, collections, resource, time, json, hashlib, subprocess
import networkx as nx

# A K3,3 cycle basis, with chord masks 1,2,4,8.
BLOCK={(0,3):7,(0,4):13,(0,5):10,(1,3):3,(1,4):1,(1,5):2,(2,3):4,(2,4):12,(2,5):8}
CHORD=[e for e,m in BLOCK.items() if m.bit_count()==1]
def honeycomb(r):
    cells=[(0,0)]; depth={(0,0):0}; parent=[-1]; ids={(0,0):0}
    for x,y in cells:
        if depth[x,y]==r: continue
        for v in [(x-1,y),(x+1,y),(x,y+ (1 if (x+y)%2==0 else -1))]:
            if v not in ids:
                ids[v]=len(cells); cells.append(v); depth[v]=depth[x,y]+1; parent.append(ids[x,y])
    return parent

def graph(r,hard):
    parent=honeycomb(r); k=len(parent); E={}; maps=[]; used=[0]*k; n=0
    for i,p in enumerate(parent):
        a={}
        if p>=0:
            e=CHORD[used[p]]; used[p]+=1; f=CHORD[0]; used[i]=1
            a[f[0]]=maps[p][e[0]]; a[f[1]]=maps[p][e[1]]
        for j in range(6):
            if j not in a: a[j]=n; n+=1
        maps.append(a)
        for (u,v),m in BLOCK.items():
            e=tuple(sorted((a[u],a[v]))); E[e]=E.get(e,0)^(m<<(4*i))
    assert len(E)==8*k+1 and max(m.bit_count() for m in E.values())<=3 and len(set(E.values()))==len(E)
    rng=random.Random(2026+r); x=rng.getrandbits(4*k); G=nx.Graph(); G.add_edges_from(E)
    b={e:(x&m).bit_count()%2 for e,m in E.items()}
    if hard:
        ends=[0,n-1] if n<10 else [0,1,n-2,n-1]
        for u,v in zip(ends[::2],ends[1::2]):
            path=nx.shortest_path(G,u,v) if len(ends)==2 else nx.shortest_path(G,u,ends[-1] if u==0 else 1)
            # For four defects use pairs (0,n-1),(n-2,1).
            for a,c in zip(path,path[1:]): b[tuple(sorted((a,c)))]^=1
    return k,E,b

def source(k,E,b,r):
    F=[]; n=4*k; rng=random.Random(39+r)
    for e,m in E.items():
        ids=[i+1 for i in range(m.bit_length()) if (m>>i)&1]; w=rng.randint(1,3)
        for bits in itertools.product((0,1),repeat=len(ids)):
            if sum(bits)%2==b[e]: continue
            L=[-i if bit else i for i,bit in zip(ids,bits)]; pad=list(range(n+1,n+4-len(L))); n+=len(pad)
            for signs in itertools.product((-1,1),repeat=len(pad)):
                F.extend([tuple(L+[s*i for s,i in zip(signs,pad)])]*w)
    return F,n

def walsh(F):
    a=collections.defaultdict(int)
    for C in F:
        for s in range(8):
            mask=0; sign=1
            for j,l in enumerate(C):
                if (s>>j)&1: mask^=1<<(abs(l)-1); sign*=1 if l>0 else -1
            a[mask]+=sign
    return {m:c for m,c in a.items() if c}

def eliminate(rows):
    piv={}
    for m,b in rows:
        while m:
            i=m.bit_length()-1
            if i not in piv: piv[i]=(m,b); break
            q,c=piv[i]; m^=q; b^=c
        else:
            if b: raise ValueError('inconsistent')
    x=0
    for i,(m,b) in sorted(piv.items()):
        if ((m&x).bit_count()%2)^b: x|=1<<i
    return len(piv),x

def tjoin(E,A,k):
    G=nx.Graph(); defect=set(); target={}; incidence=collections.defaultdict(int)
    for (u,v),m in E.items():
        c=A[m]; G.add_edge(u,v,weight=2*abs(c)); target[u,v]=int(c>0)
        incidence[u]^=m; incidence[v]^=m
        if c>0: defect.symmetric_difference_update((u,v))
    assert all(v==0 for v in incidence.values())
    assert eliminate([(m,0) for m in E.values()])[0]==4*k==len(E)-G.number_of_nodes()+1 and nx.is_connected(G)
    H=nx.Graph(); H.add_nodes_from(defect); paths={}
    for u in sorted(defect):
        lengths,p=nx.single_source_dijkstra(G,u,weight='weight')
        for v in sorted(defect):
            if u<v: H.add_edge(u,v,weight=lengths[v]); paths[u,v]=p[v]
    correction=set()
    for u,v in nx.min_weight_matching(H,weight='weight'):
        path=paths[tuple(sorted((u,v)))]; correction.symmetric_difference_update(tuple(sorted(e)) for e in zip(path,path[1:]))
    x=eliminate([(m,target[e]^int(e in correction)) for e,m in E.items()])[1]
    energy=A.get(0,0)-sum(abs(A[m]) for m in E.values())+sum(2*abs(A[E[e]]) for e in correction)
    return energy,x,len(defect)

def brute(A,k):
    terms=[(m,c) for m,c in A.items() if m]; best=None; sol=0
    for x in range(1<<(4*k)):
        v=A.get(0,0)+sum(c*(1-2*((x&m).bit_count()%2)) for m,c in terms)
        if best is None or v<best: best=v; sol=x
        if best==0: break
    return best,sol,None

def run(r,hard,method):
    k,E,b=graph(r,hard); F,n=source(k,E,b,r); A=walsh(F)
    assert set(A)-{0}==set(E.values()) and all(m.bit_length()<=4*k for m in A)
    raw=('p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,C))+' 0\n' for C in F)).encode()
    val,x,d=tjoin(E,A,k) if method=='tjoin' else brute(A,k)
    assert val%8==0
    orig=0; nae=0
    for C in F:
        a,b,c=[int(bool(x&(1<<(abs(l)-1))))^int(l<0) for l in C]
        orig+=int(not(a or b or c))
        nae+=min(int(a==b==u)+int((1-u)==c==0) for u in (0,1))
    assert orig==nae==val//8
    print(json.dumps(dict(radius=r,blocks=k,rank=4*k,edges=len(E),clauses=len(F),bytes=len(raw),sha256=hashlib.sha256(raw).hexdigest(),hard=hard,method=method,energy=orig,defects=d,cpu=time.process_time(),rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))

if __name__=='__main__':
    if len(sys.argv)>1:
        resource.setrlimit(resource.RLIMIT_CPU,(2,3)); resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,)*2)
        run(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3])
    else:
        for r in (0,1,2,3,6,12,20):
            for hard in (0,1):
                for method in ('tjoin','brute') if r<=3 else ('tjoin',):
                    p=subprocess.run([sys.executable,__file__,str(r),str(hard),method],capture_output=True,text=True)
                    print(p.stdout.strip() if p.returncode==0 else json.dumps(dict(radius=r,hard=hard,method=method,returncode=p.returncode,error=p.stderr[-300:])),flush=True)
