import itertools as it, random, hashlib, json, time, collections
import networkx as nx
from pathlib import Path

def val(l,x):return x[abs(l)]^(l<0)
def ok(F,x):return all(any(val(l,x) for l in c) for c in F)
def split(F):
    slots=collections.defaultdict(list)
    for i,c in enumerate(F):slots[tuple(sorted(c))].append(i)
    P=[]; U=set(range(len(F)))
    for i,c in enumerate(F):
        if i not in U:continue
        other=slots[tuple(sorted(-l for l in c))]
        while other and other[-1] not in U:other.pop()
        if other:
            j=other.pop(); U.remove(i);U.remove(j);P.append(c)
    return P,[F[i] for i in sorted(U)]

def factor(P,pin):
    # (g,f)-factor with distinct edge IDs, then matching on incidence vertices.
    occurrences=collections.defaultdict(list); intervals={}; edges=[]; nextv=len(P)
    for i,c in enumerate(P):
        t=sum(val(l,pin) for l in c if abs(l) in pin)
        free=[l for l in c if abs(l) not in pin]
        lo=max(0,1-t); hi=min(len(free),2-t)
        if lo>hi:return None
        intervals[i]=(lo,hi)
        for l in free:occurrences[abs(l)].append((i,l<0))
    mapvar={}
    def edge(a,b):edges.append((a,b));return len(edges)-1
    for v,os in occurrences.items():
        assert len(os)<=2
        a,s=os[0]
        if len(os)==1:
            b=nextv;nextv+=1;intervals[b]=(0,1);e=edge(a,b)
        else:
            b,t=os[1]
            if s==t:e=edge(a,b)
            else:
                w=nextv;nextv+=1;intervals[w]=(1,1);e=edge(a,w);edge(b,w)
        mapvar[v]=(e,s)
    H=nx.Graph(); by=collections.defaultdict(list); mandatory=set()
    for j,(a,b) in enumerate(edges):
        p=(0,j,0);q=(0,j,1);H.add_edge(p,q,weight=2);mandatory.update((p,q));by[a].append(p);by[b].append(q)
    for v,(lo,hi) in intervals.items():
        d=len(by[v]);assert 0<=lo<=hi<=d
        for j in range(d-lo):
            q=(1,v,j);H.add_node(q);required=j<d-hi
            if required:mandatory.add(q)
            for p in by[v]:H.add_edge(q,p,weight=1+required)
    M=nx.max_weight_matching(H,weight='weight');matched=set(it.chain.from_iterable(M))
    if not mandatory<=matched:return None
    chosen={a[1] for a,b in M if a[0]==b[0]==0}
    x=dict(pin)
    for v,(e,s) in mapvar.items():x[v]=int(e in chosen)^s
    assert all(1<=sum(val(l,x) for l in c)<=2 for c in P)
    return x

def solve(F):
    P,U=split(F); V=sorted({abs(l) for c in U for l in c})
    for a in it.product(range(2),repeat=len(V)):
        x=dict(zip(V,a))
        if ok(U,x):
            z=factor(P,x)
            if z is not None:
                assert ok(F,z);return z
    return None

def gen(extra,sat):
    F=[[(-v if (k>>(v-1))&1 else v) for v in (1,2,3)] for k in range(8)]
    if sat:F[7]=F[0][:]
    n=3
    for j in range(extra):F.append([1,n+1,n+2]);n+=2
    s=n+1;p=n+2;q=n+3;n+=3;G=[]
    for a,b,c in F:
        for r in range(2):n+=1;G.extend([[s,a,n],[-n,b,c]])
    for u in (p,-p):
        for v in (q,-q):G.append([-s,u,v])
    B=[]; h=0; groups=[[] for _ in range(n+1)];ports=[]
    def fresh():
        nonlocal h
        h+=1;return h
    def S(l,a,b,c):return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]
    def P(l,a,b,c):return [[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]]
    for C in G:
        D=[]
        for l in C:
            a=fresh();groups[abs(l)].append(a);D.append(a if l>0 else -a);ports.append(-D[-1])
        B.append(D)
    for g in groups:
        for j,u in enumerate(g):
            v=g[(j+1)%len(g)];a=fresh();z=fresh();B.append([-u,v,-a]);ports.append(-a)
            for l in ([a,z,z],[a,-z,-z]):B.extend(S(l,fresh(),fresh(),fresh()))
    for i in range(0,len(ports),3):B.extend(P(ports[i:i+3],fresh(),fresh(),fresh()))
    return B,h

def digest(F,n):
    s=(f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode();return hashlib.sha256(s).hexdigest(),8*len(s)
def strict(F,n):
    d=collections.Counter(l for c in F for l in c);assert all(d[v]==d[-v]==2 for v in range(1,n+1));assert all(len(c)==len(set(map(abs,c)))==3 for c in F);assert len(set(tuple(sorted(c)) for c in F))==len(F)
def cubic(G,rng):
    P=[[] for v in G.nodes];
    for i,(a,b) in enumerate(G.edges,1):
        P[a].append(i*rng.choice([-1,1]));P[b].append(i*rng.choice([-1,1]))
    return P

def run():
    start=time.perf_counter();rng=random.Random(328);rows=[];pin_tests=0; satpin=0; unsatpin=0; bruteassign=0
    for size in (4,6,8,10):
        for seed in range(6):
            P=cubic(nx.random_regular_graph(3,size,seed=seed),rng); n=3*size//2;F=P+[[-l for l in c] for c in P];strict(F,n);assert solve(F) is not None
            for r in range(12):
                V=rng.sample(range(1,n+1),rng.randrange(n+1));pin={v:rng.randrange(2) for v in V};U=[v for v in range(1,n+1) if v not in pin];found=False
                for a in it.product(range(2),repeat=len(U)):
                    bruteassign+=1;x=pin|dict(zip(U,a))
                    if ok(F,x):found=True;break
                res=factor(P,pin);assert (res is not None)==found;pin_tests+=1;satpin+=found;unsatpin+=not found
    for k in (3,5,7,11,31,101):
        G=nx.circular_ladder_graph(k);P=cubic(G,rng);n=3*k;F=P+[[-l for l in c] for c in P];strict(F,n);t=time.perf_counter();x=solve(F);assert x is not None and ok(F,x);rows.append(dict(k=k,n=n,m=len(F),sha256=digest(F,n)[0],N=digest(F,n)[1],seconds=time.perf_counter()-t))
    common=[]
    for extra in (0,4,16,64,256):
        for sat in (False,True):
            F,n=gen(extra,sat);strict(F,n);P,U=split(F);V={abs(l) for c in U for l in c};sha,N=digest(F,n);common.append(dict(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),n=n,m=len(F),sha256=sha,N=N,pairs=len(P),unpaired=len(U),pinned=len(V),uncovered=n-len(V)))
    print(json.dumps(dict(pin_tests=pin_tests,satpin=satpin,unsatpin=unsatpin,bruteassign=bruteassign,ring_controls=rows,common=common,seconds=time.perf_counter()-start),indent=2))
if __name__=='__main__':run()
