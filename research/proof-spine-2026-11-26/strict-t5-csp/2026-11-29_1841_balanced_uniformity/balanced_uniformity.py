import hashlib, json, itertools, time, collections

def gen(extra,sat):
    F=[[(-1 if k>>i&1 else 1)*(i+1) for i in range(3)] for k in range(8)]
    if sat:F[7]=F[0][:]
    n=3
    for j in range(extra):F.append([1,n+1,n+2]);n+=2
    source_n=n;s=n+1;p=n+2;q=n+3;n+=3;G=[];ts=[]
    for a,b,c in F:
        for _ in range(2):n+=1;ts.append(n);G.extend([[s,a,n],[-n,b,c]])
    for u in [p,-p]:
        for v in [q,-q]:G.append([-s,u,v])
    B=[];sec=[None];groups=[[] for _ in range(n+1)];ports=[]
    def fresh(v):sec.append(v);return len(sec)-1
    def S(l,a,b,c):return [[l[0],-a,b],[l[1],-b,c],[l[2],a,-c],[a,b,c],[-a,-b,-c]]
    def P(l,a,b,c):return [[l[0],a,-b],[l[1],b,c],[l[2],-a,c],[a,-b,-c],[-a,b,-c]]
    for cl in G:
        c=[]
        for l in cl:
            a=fresh(abs(l));groups[abs(l)].append(a);c.append(a if l>0 else -a);ports.append(-a if l>0 else a)
        B.append(c)
    for g in groups:
        for j,u in enumerate(g):
            v=g[(j+1)%len(g)];a=fresh('1');z=fresh('0');B.append([-u,v,-a]);ports.append(-a)
            for l in [[a,z,z],[a,-z,-z]]:B.extend(S(l,fresh('1'),fresh('0'),fresh('0')))
    for i in range(0,len(ports),3):B.extend(P(ports[i:i+3],fresh('1'),fresh('1'),fresh('1')))
    x=[0]*(n+1);x[s]=1
    y=[0]*(n+1)
    for i in range(1,source_n+1):y[i]=1
    for j,t in enumerate(ts):y[t]=int(F[j//2][0]<0)
    lift=lambda z:[0]+[int(v) if isinstance(v,str) else z[v] for v in sec[1:]]
    return F,source_n,B,len(sec)-1,lift(x),lift(y) if sat else None

def dimacs(F,n):return (f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def bits(w):return ''.join(map(str,w[1:])).encode()
def audit(B,n):
    counts=collections.Counter(l for c in B for l in c)
    assert all(counts[i]==counts[-i]==2 for i in range(1,n+1))
    assert all(len(set(map(abs,c)))==3 for c in B) and 3*len(B)==4*n
    C={tuple(sorted(c)) for c in B};assert len(C)==len(B)
    pairs=sum(tuple(sorted(-l for l in c)) in C for c in C)//2
    return pairs

def occ(B,w):
    a=[0]*4;R=0;one=0
    for c in B:
        s=[2*w[abs(l)]-1 if l>0 else 1-2*w[abs(l)] for l in c]
        k=sum(v==1 for v in s);a[k]+=1;R+=s[0]*s[1]+s[0]*s[2]+s[1]*s[2];one+=sum(s)
    d=a[0]+a[2];assert one==0 and R+2*d==8*a[0]
    return dict(A=a,parity_defect=d,pair_sum=R)

def source_dec(F,n):
    if all(any(l>0 for l in c) for c in F):return 'SAT'
    groups=collections.defaultdict(set)
    for c in F:
        sc=sorted(c,key=abs);groups[tuple(map(abs,sc))].add(tuple(l>0 for l in sc))
    if any(len(v)==8 for v in groups.values()):return 'UNSAT'
    return 'UNKNOWN'

def run():
    start=time.perf_counter();rows=[]
    for e in [0,4,16,64,256]:
        for sat in [False,True]:
            F,sn,B,n,w,y=gen(e,sat);b=dimacs(B,n);pairs=audit(B,n);assert pairs>0
            near=occ(B,w);assert near['A'][0]==1
            yes=occ(B,y) if y else None
            if yes:assert yes['A'][0]==0 and yes['parity_defect']>=pairs
            assert near['parity_defect']>=pairs
            source=source_dec(F,sn);assert source==('SAT' if sat else 'UNSAT')
            rows.append(dict(id=f'BAL-NEAR-{e}-'+source,n=n,m=len(B),N=8*len(b),sha256=sha(b),sourceSha256=sha(dimacs(F,sn)),nearWitnessSha256=sha(bits(w)),satWitnessSha256=sha(bits(y)) if y else None,complement_pairs=pairs,near=near,sat=yes,source_decision=source,target_parity='INCONSISTENT',target_SAT_from_parity='UNKNOWN'))
    for t in itertools.product([-1,1],repeat=3):
        p0=int(sum(t)==-3);d=int(t[0]*t[1]*t[2]==-1);r=t[0]*t[1]+t[0]*t[2]+t[1]*t[2]
        assert r+2*d-sum(t)==8*p0
    return {'rows':rows,'seconds':time.perf_counter()-start,'truth_rows_checked':8}
if __name__=='__main__':print(json.dumps(run(),indent=2))
