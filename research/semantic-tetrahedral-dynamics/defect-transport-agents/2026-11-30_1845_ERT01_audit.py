import itertools as it, json, hashlib, networkx as nx

def prism(n): return [sorted([(i-1)%n,i,(i+1)%n]) for i in range(n)]
def grid(k):
    C=[[24*d+c for c in t] for d in range(k*k) for t in prism(24)]
    def swap(a,i,b,j):
        x,y=24*a+i,24*b+j; c,d=x+1,y+1
        C[x].remove(c); C[x].append(d); C[y].remove(d); C[y].append(c)
    for a in range(k*k):
        if a%k<k-1: swap(a,8,a+1,20)
        if a//k<k-1: swap(a,14,a+k,2)
    return [sorted(t) for t in C]
def check_native(C):
    n=len(C); G=nx.Graph(); G.add_nodes_from(range(2*n)); G.add_edges_from((v,n+c) for v,t in enumerate(C) for c in t)
    assert nx.is_connected(G) and nx.is_bipartite(G) and all(d==3 for _,d in G.degree()) and nx.check_planarity(G)[0]
def cover(C,P):
    a=[0]*len(C)
    for v in P:
        for c in C[v]: a[c]+=1
    return a
def classify(C,P):
    owner={c:v for v in P for c in C[v]}; assert len(owner)==3*len(P)
    R=[]; owned={p:[] for p in P}
    for v,t in enumerate(C):
        if v in P: continue
        hits=[owner.get(c) for c in t]; ps=[p for p in set(hits) if p is not None and hits.count(p)>=2]
        assert len(ps)<=1 and (not ps or hits.count(ps[0])==2)
        if ps: owned[ps[0]].append(v)
        else: R.append(v)
    return R,owned
def rank(rows):
    B={}
    for v in rows:
        while v:
            b=v.bit_length()-1
            if b in B: v^=B[b]
            else: B[b]=v; break
    return len(B)
def matrixrows(C):
    rows=[0]*len(C)
    for v,t in enumerate(C):
        for c in t: rows[c]|=1<<v
    return rows
def digest(C):
    b=json.dumps(C,separators=(',',':')).encode(); return len(b)*8,hashlib.sha256(b).hexdigest()
def exact(C,Z=None,R=None):
    n=len(C); R=set(R or []); Z=set(Z or []); allowed=set(range(n))-(R-Z)
    a=cover(C,Z)
    if max(a,default=0)>1: return None,1,{'overlap':True}
    masks=[sum(1<<c for c in t) for t in C]; inc=[[v for v in sorted(allowed) if c in C[v]] for c in range(n)]
    left=((1<<n)-1)^sum(1<<c for c,x in enumerate(a) if x); nodes=0
    def solve(rem):
        nonlocal nodes
        nodes+=1
        if not rem: return [],None
        c=min((c for c in range(n) if rem>>c&1),key=lambda c:sum(masks[v]&rem==masks[v] for v in inc[c]))
        children=[]
        for v in inc[c]:
            if masks[v]&rem!=masks[v]: continue
            sol,t=solve(rem^masks[v])
            if sol is not None: return [v]+sol,None
            children.append((v,t))
        return None,(c,children)
    sol,proof=solve(left)
    if sol is not None:
        sol=sorted(Z|set(sol)); assert cover(C,sol)==[1]*n and set(sol)&R==Z
    else:
        def verify(rem,t):
            c,children=t; assert rem>>c&1
            expected={v for v in range(n) if v not in R-Z and c in C[v] and all(rem>>x&1 for x in C[v])}
            assert len(children)==len(expected) and {v for v,_ in children}==expected
            for v,ch in children: verify(rem^sum(1<<x for x in C[v]),ch)
        verify(left,proof)
    return sol,nodes,proof

def affine(rows,n):
    B={}
    for r in rows:
        for j,v in sorted(B.items(),reverse=True):
            if r>>j&1: r^=v
        m=r&((1<<n)-1)
        if not m:
            if r>>n&1: return None
            continue
        j=m.bit_length()-1
        for k in list(B):
            if B[k]>>j&1: B[k]^=r
        B[j]=r
    off=sum(((v>>n)&1)<<j for j,v in B.items())
    free=[j for j in range(n) if j not in B]; forms=[0]*n
    for i,j in enumerate(free):
        forms[j]=1<<i
        for k,v in B.items():
            if v>>j&1: forms[k]|=1<<i
    return off,forms

def ge_terminal(C,P,Z,R,O):
    n=len(C); rows=[x|(1<<n) for x in matrixrows(C)]
    rows += [(1<<v)|((v in Z)<<n) for v in R]
    for p,ds in O.items():
        if len(ds)==3: rows += [(1<<p)|(1<<n)]+[1<<v for v in ds]
    sol=affine(rows,n)
    if sol is None: return None,'parity'
    off,f=sol; obs=[v for v in range(n) if v not in P]
    dirs=sorted(set(f[v] for v in obs)-{0})
    assert rank(dirs)==len(dirs), 'nonindependent observation directions'
    idx={d:i for i,d in enumerate(dirs)}; g=nx.DiGraph(); g.add_nodes_from(range(2*len(dirs)))
    def neg_selected(v):
        o=(off>>v)&1
        return (idx[f[v]]*2+o) if f[v] else bool(1-o)
    def clause(a,b):
        if a is True or b is True: return True
        if a is False and b is False: return False
        if a is False: a=b
        if b is False: b=a
        g.add_edge(a^1,b); g.add_edge(b^1,a); return True
    for c in range(n):
        for v,w in it.combinations([v for v in obs if c in C[v]],2):
            if not clause(neg_selected(v),neg_selected(w)): return None,'constant conflict'
    comps=list(nx.strongly_connected_components(g)); ids={v:i for i,S in enumerate(comps) for v in S}
    if any(ids[2*i]==ids[2*i+1] for i in range(len(dirs))): return None,'2sat conflict'
    order={u:i for i,u in enumerate(nx.topological_sort(nx.condensation(g,comps)))}
    bits=[order[ids[2*i+1]]>order[ids[2*i]] for i in range(len(dirs))]
    rep={f[v]:v for v in obs if f[v]}
    pins=[(1<<rep[d])|((bits[i]^((off>>rep[d])&1))<<n) for i,d in enumerate(dirs)]
    lift=affine(rows+pins,n); assert lift is not None
    Q=[v for v in range(n) if lift[0]>>v&1]; assert cover(C,Q)==[1]*n and set(Q)&set(R)==Z
    return Q,'SAT'

def grid_audit(k):
    C=grid(k); check_native(C); n=len(C)
    P={0,3,8,11,14,17,20}|{24*d+i for d in range(1,k*k) for i in range(2,24,3)}
    a=cover(C,P); assert max(a)==1 and a.count(0)==3 and all(any(a[c] for c in t) for t in C)
    R,O=classify(C,P); rr=set(R); rows=matrixrows(C)
    U=sum(1<<i for i in range(n) if i not in rr); re=len(R)+rank([x&U for x in rows])-rank(rows)
    Q0={24*d+i for d in range(k*k) for i in range(0,24,3)}; assert cover(C,Q0)==[1]*n
    diffs=[]
    for d in range(k*k):
        Q={v for v in Q0 if v//24!=d}|{24*d+i for i in range(1,24,3)}
        assert cover(C,Q)==[1]*n
        diffs.append(sum(1<<i for i in (Q^Q0)&rr))
    witnessrank=rank(diffs); assert witnessrank>=k*k-1 and re>=witnessrank
    if k<=3:
        for Q in [Q0,Q]:
            gs,why=ge_terminal(C,P,Q&rr,R,O); assert gs is not None
    repair={i for i in range(n) if i%3==2}; assert cover(C,repair)==[1]*n
    return dict(k=k,n=n,N_sha=digest(C),P=len(P),D=3,r=len(R),r_eff=re,witnessrank=witnessrank,holes=[c for c,v in enumerate(a) if not v],local_removed=len(P-repair),local_added=len(repair-P))

def prism_audit(L):
    n=9*L+3; C=prism(n); check_native(C); P={j*(3*L+1)+3*i for j in range(3) for i in range(L)}
    a=cover(C,P); assert max(a)==1 and a.count(0)==3 and all(any(a[c] for c in t) for t in C)
    R,O=classify(C,P); assert len(R)==3 and all(len(x)==2 for x in O.values())
    sat=unsat=nodes=0
    for mask in range(8):
        Z={R[i] for i in range(3) if mask>>i&1}
        sol,t,proof=exact(C,Z,R); nodes+=t
        gs,why=ge_terminal(C,P,Z,R,O); assert (gs is None)==(sol is None)
        if sol is None: unsat+=1
        else:
            sat+=1; assert len(P-set(sol))==2*L and len(set(sol)-P)==2*L+1
    assert sat==3 and unsat==5
    return dict(L=L,n=n,N_sha=digest(C),P=sorted(P),D=3,r=3,e=len(P),rainbows=R,branches=[sat,unsat],nodes=nodes,min_removed=2*L,min_added=2*L+1)

UNSAT=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]
def unsat_audit():
    C=UNSAT; check_native(C); n=len(C); sol,nodes,proof=exact(C); assert sol is None
    packings=[]; branches=totalnodes=0
    for P0 in it.combinations(range(n),n//3-1):
        P=set(P0); a=cover(C,P)
        if max(a)>1 or not all(any(a[c] for c in t) for t in C): continue
        R,O=classify(C,P); packings.append((P0,R))
        for m in range(1<<len(R)):
            Z={v for i,v in enumerate(R) if m>>i&1}
            sol,t,pr=exact(C,Z,R); assert sol is None
            gs,why=ge_terminal(C,P,Z,R,O); assert gs is None
            branches+=1; totalnodes+=t
    assert packings
    return dict(n=n,N_sha=digest(C),global_nodes=nodes,global_proof=proof,near_perfect_packings=len(packings),branch_count=branches,branch_nodes=totalnodes,first=packings[0])

if __name__=='__main__':
    print(json.dumps(dict(grid=[grid_audit(k) for k in [2,3,4,6,8]],prism=[prism_audit(L) for L in [1,3,5,11,21]],unsat=unsat_audit()),indent=2))
