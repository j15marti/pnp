import itertools, hashlib, json, time, resource
from collections import deque, Counter

def S(lits, start):
    a,b,c=range(start,start+3)
    l0,l1,l2=lits
    return [(l0,-a,b),(l1,-b,c),(l2,a,-c),(a,b,c),(-a,-b,-c)]

def audit(F):
    n=max(abs(l) for c in F for l in c); m=len(F)
    assert all(len(c)==len(set(map(abs,c)))==3 for c in F)
    assert len(set(tuple(sorted(c)) for c in F))==m
    counts=Counter(l for c in F for l in c)
    assert all(counts[i]==2 and counts[-i]==2 for i in range(1,n+1)) and 3*m==4*n
    raw=('p cnf %d %d\n'%(n,m)+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
    return n,m,len(raw)*8,hashlib.sha256(raw).hexdigest()

def lift(F):
    F0=list(F)
    counts=Counter(abs(l) for c in F0 for l in c)
    copies=1 if len(F0)%2==0 and min(counts.values())>=2 else 2
    F=F0*copies
    L=3*len(F); H=[]; section={}; group={}; signs={}; nextid=L+1
    def new(v):
        nonlocal nextid
        a=nextid;nextid+=1;section[a]=('c',v);return a
    def gadget(lits,bits):
        a=new(bits[0]);new(bits[1]);new(bits[2]);H.extend(S(lits,a))
    for C in F:
        row=[]
        for l in C:
            i=len(signs)+1; signs[i]=1 if l>0 else -1
            section[i]=('v',abs(l));group.setdefault(abs(l),[]).append(i)
            row.append(signs[i]*i)
        H.append(tuple(row))
    for i in range(1,L+1,2):
        y=new(0)
        for j in [i,i+1]:gadget((-signs[j]*j,y,-y),(0,0,1))
    succ={i:g[(j+1)%len(g)] for g in group.values() for j,i in enumerate(g)}
    for i in range(1,L+1,2):
        a=new(1);H.extend([(-j,succ[j],-a) for j in [i,i+1]])
        y=new(0)
        gadget((a,y,y),(1,0,0));gadget((a,-y,-y),(1,0,0))
    n,m,N,h=audit(H);assert (n,m)==(51*len(F)//2,34*len(F))
    projected=[]
    for C in H:
        P=[];taut=False
        for l in C:
            typ,val=section[abs(l)]
            if typ=='c':taut |= (val==(l>0))
            else:P.append(val if l>0 else -val)
        if taut or any(-l in P for l in P):continue
        projected.append(tuple(P))
    assert projected==F
    return H,section,dict(n=n,m=m,N=N,sha256=h,projected=len(projected),tautologies=len(H)-len(projected))

def val(l,x):return bool((x>>(abs(l)-1))&1)==(l>0)
def verify_local():
    checks=0
    for l in itertools.product([0,1],repeat=3):
        ext=0
        for a,b,c in itertools.product([0,1],repeat=3):
            ext+=all([l[0] or not a or b,l[1] or not b or c,l[2] or a or not c,a or b or c,not a or not b or not c]);checks+=1
        assert bool(ext)==any(l)
    return checks

def source(n,odd):
    E=[(i,(i+j)%n) for i in range(n) for j in range(4)]
    if odd:E.append((0,4))
    F=[]
    for side in [0,1]:
        for i in range(n):
            ls=[(j+1)*(1 if side==0 else -1) for j,e in enumerate(E) if e[side]==i]
            F.extend(itertools.combinations(ls,3))
    x=sum(1<<j for j,(i,v) in enumerate(E) if (v-i)%n in [0,1])
    assert sum(not any(val(l,x) for l in c) for c in F)==int(odd)
    return F,x

def seed():
    return S((1,2,2),4)+S((1,-2,-2),7)+S((-1,3,3),10)+S((-1,-3,-3),13)

def exhaustive(F):
    n,m,_,_=audit(F); best=m; witness=None; sats=0
    for x in range(1<<n):
        occ=[sum(val(l,x) for l in c) for c in F]
        assert sum(occ)==2*n
        u=occ.count(0); sats+=u==0
        if u<best:best,witness=u,x
    return best,witness,sats

def portflow(F):
    n,m,N,sha=audit(F); source=0; agg=n+m+1; sink=agg+1
    G=[{} for _ in range(sink+1)]
    def add(u,v,c):G[u][v]=c;G[v][u]=0
    for i in range(1,n+1):add(source,i,2)
    for j,c in enumerate(F,n+1):
        add(j,sink,1);add(j,agg,1)
        for l in c:add(abs(l),j,1)
    add(agg,sink,2*n-m)
    total=0; scans=0; augments=0
    while total<2*n:
        parent={source:source};q=deque([source])
        while q and sink not in parent:
            u=q.popleft()
            for v,r in G[u].items():
                scans+=1
                if r and v not in parent:parent[v]=u;q.append(v)
        assert sink in parent
        v=sink
        while v!=source:
            u=parent[v];G[u][v]-=1;G[v][u]+=1;v=u
        augments+=1;total+=1
    chosen=[(j,l) for j,c in enumerate(F) for l in c if G[abs(l)][n+1+j]==0]
    assert len(chosen)==2*n
    pos=[0]*(n+1); neg=[0]*(n+1); occ=[0]*m
    for j,l in chosen:
        occ[j]+=1; (pos if l>0 else neg)[abs(l)]+=1
    assert all(a+b==2 for a,b in zip(pos[1:],neg[1:])) and all(t in (1,2) for t in occ)
    mixed=sum(a==b==1 for a,b in zip(pos[1:],neg[1:]))
    x=sum((a>=b)<<(i-1) for i,(a,b) in enumerate(zip(pos,neg)) if i)
    u=sum(not any(val(l,x) for l in c) for c in F)
    assert u<=mixed
    return dict(n=n,m=m,N=N,sha256=sha,mixed=mixed,rounded_violations=u,ones=occ.count(1),twos=occ.count(2),arc_scans=scans,augments=augments)

def repeat(F,k):
    return [tuple((abs(l)+15*j)*(1 if l>0 else -1) for l in c) for j in range(k) for c in F]

if __name__=='__main__':
    t=time.perf_counter();checks=verify_local();res=[]
    for k in [5,8,16,32,64]:
        for odd in [False,True]:
            F,x=source(k,odd);H,section,r=lift(F)
            y=sum((v if typ=='c' else ((x>>(v-1))&1))<<(i-1) for i,(typ,v) in section.items())
            u=sum(not any(val(l,y) for l in c) for c in H);assert u==int(odd)
            r.update(k=k,source_m=len(F),label='UNSAT' if odd else 'SAT',lifted_section_violations=u)
            res.append(r)
    F=seed();sat=[list(c) for c in F];sat[0][0]*=-1;sat[10][0]*=-1;sat=list(map(tuple,sat))
    seeds={'UNSAT':F,'SAT':sat};exact={s:exhaustive(f) for s,f in seeds.items()}
    assert exact['UNSAT'][0]==1 and exact['SAT'][0]==0
    flows=[]
    for k in [1,2,4,8,16,32,64]:
        for label,f in seeds.items():
            q=portflow(repeat(f,k));q.update(k=k,label=label,exact_opt=k*exact[label][0]);flows.append(q)
    print(json.dumps(dict(local_checks=checks,lifts=res,exact_seeds=exact,flows=flows,seconds=time.perf_counter()-t,ru_maxrss_linux_KiB=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss),indent=2))
