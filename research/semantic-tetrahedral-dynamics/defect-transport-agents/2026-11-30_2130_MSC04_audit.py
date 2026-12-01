"""MSC04 affine factorwise retraction audit. Python 3.10+, networkx.
Run without arguments. Source encoding: clause-indexed sorted triples,
compact UTF-8 JSON (no newline). Exact GF(2) integer bit arithmetic.
"""
import itertools as it, random, collections, hashlib, json, networkx as nx

def echelon(rows):
    d={}
    for a in rows:
        while a:
            p=a.bit_length()-1
            if p in d:a^=d[p]
            else:d[p]=a;break
    return d

def rank(rows):return len(echelon(rows))

def solve(rows,n):
    d={}
    for a,b in rows:
        while a:
            p=a.bit_length()-1
            if p in d:
                c,e=d[p];a^=c;b^=e
            else:d[p]=(a,b);break
        if not a and b:return None
    free=[i for i in range(n) if i not in d]
    def complete(x,hom=False):
        for p,(a,b) in sorted(d.items()):
            if ((a&x).bit_count()%2)^(0 if hom else b):x^=1<<p
        return x
    x0=complete(0);basis=[complete(1<<i,True) for i in free]
    L=[sum(1<<j for j,v in enumerate(basis) if v>>i&1) for i in range(n)]
    return x0,L,len(free)

def evalmap(x0,L,z):return x0^sum(((a&z).bit_count()%2)<<i for i,a in enumerate(L))

def norm(rows):
    d={}
    for a,b in rows:
        while a:
            p=a.bit_length()-1
            if p in d:c,e=d[p];a^=c;b^=e
            else:d[p]=(a,b);break
        if not a and b:return None
    return tuple(sorted(d.values()))

def factors(C,x0,L):
    out=set()
    for c in C:
        q=norm([(L[i],1^(x0>>i&1)) for i in c])
        if q is not None:out.add(q)
    return sorted(out)

def vectors(f):
    out={0}
    for a,_ in f:out|={a^b for b in out}
    return out-{0}

def search(F,h,k,protected=()):
    cand=sorted(set().union(*(vectors(f) for f in F))) if F else []
    trials=0
    for r in range(1,min(k,h)+1):
        for W in it.combinations(cand,r):
            if rank(W)!=r:continue
            for b in range(1<<r):
                trials+=1; pins=tuple((w,b>>i&1) for i,w in enumerate(W))
                killed=[f for f in F if norm(f+pins) is None]
                if not killed:continue
                S=list(protected)+[a for f in F if f not in killed for a,_ in f]
                if rank(S+list(W))==rank(S)+r:return pins,len(killed),trials
    return None,0,trials

def run(C,k):
    n=len(C); A=[(sum(1<<i for i in c),1) for c in C]
    x0,L,h=solve(A,n);raw=h;steps=[];trials=0
    while True:
        F=factors(C,x0,L)
        if () in F:return 'UNSAT',raw,h,steps,trials,None
        if not F:
            assert all(sum(x0>>i&1 for i in c)==1 for c in C)
            return 'SAT',raw,h,steps,trials,x0
        pins,kill,t=search(F,h,k);trials+=t
        if not pins:return 'DECLINE',raw,h,steps,trials,None
        z0,K,h2=solve(pins,h)
        L2=[0]*n
        for i,a in enumerate(L):
            for j in range(h):
                if a>>j&1:L2[i]^=K[j]
        x0,L,h=evalmap(x0,L,z0),L2,h2;steps.append((len(pins),kill,h))

def native(C):
    n=len(C);G=nx.Graph()
    G.add_edges_from((('c',i),('x',j)) for i,c in enumerate(C) for j in c)
    assert len(G)==2*n and all(d==3 for _,d in G.degree) and nx.is_connected(G) and nx.check_planarity(G)[0]
    x0,L,h=solve([(sum(1<<i for i in c),1) for c in C],n)
    ref=None if h>18 else sum(all(sum(x>>i&1 for i in c)==1 for c in C) for x in (evalmap(x0,L,z) for z in range(1<<h)))
    r=run(C,2)
    assert r[0]=='DECLINE' or ref is None or (r[0]=='SAT')==bool(ref)
    src=json.dumps([sorted(c) for c in C],separators=(',',':')).encode()
    return r,ref,hashlib.sha256(src).hexdigest(),8*len(src)

def prism(n):return [sorted(((i-1)%n,i,(i+1)%n)) for i in range(n)]

def bary(faces):
    tris=[]
    for i,f in enumerate(faces):
        for a,b in it.permutations(f,2):tris.append([('v',a),('e',*sorted((a,b))),('f',i)])
    d=collections.defaultdict(list)
    for i,t in enumerate(tris):
        for e in it.combinations(t,2):d[tuple(sorted(e))].append(i)
    G=nx.Graph();G.add_edges_from(tuple(a) for a in d.values());col=nx.bipartite.color(G)
    X={v:i for i,v in enumerate(sorted(v for v in G if col[v]==0))}
    return [sorted(X[w] for w in G[v]) for v in sorted(v for v in G if col[v]==1)]

def grid(k):
    C=[]
    for tile in range(k*k):C.extend([[24*tile+x for x in c] for c in prism(24)])
    for i in range(k):
        for j in range(k):
            for di,dj,p,q in [(0,1,2,14),(1,0,8,20)]:
                if i+di>=k or j+dj>=k:continue
                A=24*(i*k+j);B=24*((i+di)*k+j+dj);a=A+p;b=B+q;u=A+(p+1)%24;v=B+(q+1)%24
                C[u]=sorted([x for x in C[u] if x!=a]+[b]);C[v]=sorted([x for x in C[v] if x!=b]+[a])
    return C

def valid(z,f):return not all((a&z).bit_count()%2==b for a,b in f)

def getdirs(F,h,pins,E=()):
    S=list(E)+[a for f in F if norm(f+pins) is not None for a,b in f]
    W=[a for a,b in pins]
    return [solve([(a,0) for a in S]+[(a,int(i==j)) for i,a in enumerate(W)],h)[0] for j in range(len(W))]

def retract(z,pins,vs):
    zz=z
    for (a,b),v in zip(pins,vs):
        if (a&z).bit_count()%2!=b:zz^=v
    return zz

def abstract(h,F,k):
    pins,kill,t=search(F,h,k)
    if pins:
        vs=getdirs(F,h,pins)
        for z in range(1<<h):
            zz=retract(z,pins,vs)
            assert all((a&zz).bit_count()%2==b for a,b in pins)
            assert all(not valid(z,f) or valid(zz,f) for f in F)
    return pins

def brute(h,F,k):
    # Independent exhaustive projection-direction test. Search all nonzero
    # observations, not only the observed vectors used in the new finder.
    for r in range(1,k+1):
        for W in it.combinations(range(1,1<<h),r):
            if rank(W)!=r:continue
            for b in range(1<<r):
                pins=tuple((a,b>>i&1) for i,a in enumerate(W))
                if not any(norm(f+pins) is None for f in F):continue
                choices=[[v for v in range(1<<h) if all((a&v).bit_count()%2==int(i==j) for i,a in enumerate(W))] for j in range(r)]
                for vs in it.product(*choices):
                    if all(all(not valid(z,f) or valid(retract(z,pins,vs),f) for f in F) for z in range(1<<h)):
                        return True
    return False

def audit_abstract_and_switches():
    rng=random.Random(20261130);stats=collections.Counter();sample=None
    for t in range(500):
        h=2+t%4;F=[]
        for _ in range(rng.randint(2,10)):
            a,b=rng.sample(range(1,1<<h),2);F.append(norm(((a,rng.randrange(2)),(b,rng.randrange(2)))))
        F=sorted(set(F));p1=abstract(h,F,1);p2=abstract(h,F,2);stats['charts']+=1;stats['rank1']+=bool(p1);stats['rank2_extra']+=bool(p2 and not p1);stats['none']+=not p2
        if t<100 and h<=4:
            assert bool(p2)==brute(h,F,2);stats['complete_checks']+=1
        if p2 and not p1 and sample is None:sample=(h,F,p2)
    print(stats, 'rank2 abstract sample',sample)
    stats=collections.Counter();samples=[]
    for n in (12,18,24,30,36,48):
        C=prism(n); accepted=0
        for t in range(250):
            i,j=rng.sample(range(n),2);a=rng.choice(C[i]);b=rng.choice(C[j])
            if a in C[j] or b in C[i]:continue
            C2=[c[:] for c in C];C2[i]=sorted([x for x in C[i] if x!=a]+[b]);C2[j]=sorted([x for x in C[j] if x!=b]+[a])
            G=nx.Graph();G.add_edges_from((('c',k),('x',v)) for k,c in enumerate(C2) for v in c)
            if not nx.is_connected(G) or not nx.check_planarity(G)[0]:continue
            C=C2;accepted+=1
            if accepted%2:continue
            r,ref,sha,N=native(C);stats[(r[0],bool(ref) if ref is not None else None)]+=1
            if r[0]=='DECLINE' or any(s[0]==2 for s in r[3]):samples.append((C,r,ref,sha,N))
        stats['accepted']+=accepted
    print(stats);print(json.dumps(samples))

def audit_tags():
    rng=random.Random(4704);stats=collections.Counter()
    for t in range(400):
        h=2+t%5;F=[]
        for _ in range(rng.randint(1,8)):
            a,b=rng.sample(range(1,1<<h),2);F.append(norm(((a,rng.randrange(2)),(b,rng.randrange(2)))))
        F=sorted(set(F));E=rng.sample(range(1,1<<h),rng.randrange(min(3,h)+1));pins,kill,trials=search(F,h,2,E)
        def tag(z):return tuple((a&z).bit_count()%2 for a in E)
        ref={tag(z) for z in range(1<<h) if all(valid(z,f) for f in F)}
        stats['charts']+=1;stats['reference_words']+=1<<h;stats['trials']+=trials
        if not pins:continue
        stats['accepted']+=1;stats['rank2']+=len(pins)==2
        vs=getdirs(F,h,pins,E)
        for z in range(1<<h):
            zz=retract(z,pins,vs)
            assert tag(z)==tag(zz) and (not all(valid(z,f) for f in F) or all(valid(zz,f) for f in F));stats['map_checks']+=1
        new={tag(z) for z in range(1<<h) if all(valid(z,f) for f in F) and all((a&z).bit_count()%2==b for a,b in pins)}
        assert new==ref;stats['exact_support_checks']+=1
    print(stats)

def audit_bary():
    rng=random.Random(331);results=collections.Counter();samples=[]
    for t in range(100):
        F=[(0,1,2),(0,1,3),(0,2,3),(1,2,3)]
        for v in range(4,4+t%13):
            a,b,c=F.pop(rng.randrange(len(F)));F += [(a,b,v),(b,c,v),(c,a,v)]
        C=bary(F);r,ref,sha,N=native(C);results[(r[0],bool(ref) if ref is not None else None)]+=1
        if r[0]=='DECLINE' and not samples:samples.append((C,r,ref,sha,N))
    print(results);print(json.dumps(samples))

if __name__=='__main__':
    for n in (6,12,24,60):print('prism',n,native(prism(n)))
    audit_bary()
    audit_abstract_and_switches()
    audit_tags()
    for k in range(1,6):
        C=grid(k);r,ref,sha,N=native(C)
        print('grid',k,len(C),r[:5],ref,sha,N,'witness_sha',hashlib.sha256(str(r[-1]).encode()).hexdigest() if r[-1] is not None else None)
    C=bary([(a,b,c) for a in (0,1) for b in (2,3) for c in (4,5)])
    print('octa bary',native(C));print('source',C)
    x0,L,h=solve([(sum(1<<i for i in c),1) for c in C],len(C));F=factors(C,x0,L)
    print('chart',x0,L,h,F)
    print('exact solutions',[(z,evalmap(x0,L,z)) for z in range(1<<h) if all(sum(evalmap(x0,L,z)>>i&1 for i in c)==1 for c in C)])
    print('rank3',search(F,h,3))
