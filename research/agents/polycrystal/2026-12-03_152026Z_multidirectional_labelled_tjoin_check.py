#!/usr/bin/env python3
"""LTC-1. Exact labelled T-joins, independent component messages, weighted 3-CNF adapter.
Run: python polycrystal_labelled_tjoin.py --check; or --bench METHOD G R MODE.
No third party dependencies. Edge tuples (u,v,weight,label); vertices 0..n-1.
"""
import argparse, hashlib, heapq, itertools, json, random, resource, time
from functools import lru_cache
INF=float('inf')

def xor(a,b): return a^b

def put(a,k,c,m):
    if c<a.get(k,(INF,0))[0]: a[k]=(c,m)

def combine(a,b):
    out={}
    for s,(c,m) in a.items():
        for t,(d,z) in b.items(): put(out,s^t,c+d,m^z)
    return out

def component(n,edges,T,r):
    """Return exact minima for every achievable syndrome, with edge-mask witnesses."""
    if len(T)%2:return {}
    q=1<<r; adj=[[] for _ in range(n)]
    for i,(u,v,w,h) in enumerate(edges):
        adj[u].append((v,w,h,i));adj[v].append((u,w,h,i))
    T=tuple(sorted(T)); pairs={}; loops={0:(0,0)}
    for a in range(n):
        start=a*q; dist={start:(0,0)}; heap=[(0,start)]
        while heap:
            c,k=heapq.heappop(heap)
            if c!=dist[k][0]:continue
            v,h=divmod(k,q); mask=dist[k][1]
            for u,w,l,i in adj[v]:
                z=u*q+(h^l); d=c+w
                if d<dist.get(z,(INF,0))[0]:
                    dist[z]=(d,mask^(1<<i));heapq.heappush(heap,(d,z))
        for h in range(q):
            if a*q+h in dist:put(loops,h,*dist[a*q+h])
        if a in T:
            for b in T:
                if b>a:pairs[a,b]={h:dist[b*q+h] for h in range(q) if b*q+h in dist}
    # At most r closed walks suffice: delete any zero-XOR dependency.
    cyc={0:(0,0)}
    for _ in range(r):cyc=combine(cyc,loops)
    @lru_cache(None)
    def dp(ts):
        if not ts:return {0:(0,0)}
        a=ts[0];out={}
        for j in range(1,len(ts)):
            for h,(c,m) in combine(pairs[a,ts[j]],dp(ts[1:j]+ts[j+1:])).items():put(out,h,c,m)
        return out
    out=combine(dp(T),cyc)
    for h,(c,m) in out.items():
        assert evaluate(n,edges,m)==(set(T),h,c)
    return out

def evaluate(n,edges,mask):
    t=set();h=c=0
    for i,(u,v,w,l) in enumerate(edges):
        if mask>>i&1:t.symmetric_difference_update([u]);t.symmetric_difference_update([v]);h^=l;c+=w
    return t,h,c

def solve(comps,r,target,reverse=False):
    msg={0:(0,0)}; offsets=[];o=0
    for n,e,t in comps:offsets.append(o);o+=len(e)
    for i in (range(len(comps)-1,-1,-1) if reverse else range(len(comps))):
        n,e,t=comps[i];m=component(n,e,t,r)
        msg=combine(msg,{h:(c,z<<offsets[i]) for h,(c,z) in m.items()})
    return msg.get(target,(INF,0))

def brute(comps,r,target):
    # Enumerate only the affine feasible solution space, not all edge assignments.
    rows=[];weights=[];offset=0;labels=[0]*r
    for n,e,T in comps:
        local=[0]*n
        for i,(u,v,w,h) in enumerate(e):
            bit=1<<(offset+i);local[u]^=bit;local[v]^=bit;weights.append(w)
            for j in range(r):
                if h>>j&1:labels[j]^=bit
        rows.extend((v,int(i in T)) for i,v in enumerate(local));offset+=len(e)
    rows.extend((v,target>>j&1) for j,v in enumerate(labels))
    piv={}
    for v,b in rows:
        while v:
            k=v.bit_length()-1
            if k not in piv:piv[k]=(v,b);break
            z,c=piv[k];v^=z;b^=c
        if not v and b:return INF,0,0
    free=[i for i in range(offset) if i not in piv]
    def complete(x,hom=False):
        for k,(v,b) in sorted(piv.items()):
            if ((v&x).bit_count()&1) != (0 if hom else b):x^=1<<k
        return x
    x=complete(0);basis=[complete(1<<i,True) for i in free];best=(INF,0);prev=0
    for i in range(1<<len(free)):
        gray=i^(i>>1)
        if i:x^=basis[(gray^prev).bit_length()-1]
        prev=gray
        c=sum(w for j,w in enumerate(weights) if x>>j&1)
        if c<best[0]:best=c,x
        if c==0:break
    return *best,len(free)

def honeycomb(radius):
    def nbr(p):
        x,y=p;return [(x-1,y),(x+1,y),(x,y+1 if (x+y)%2==0 else y-1)]
    ps={(0,0)};front=ps.copy()
    for _ in range(radius):front={q for p in front for q in nbr(p)}-ps;ps|=front
    idx={p:i for i,p in enumerate(sorted(ps))};return len(ps),[(idx[p],idx[q]) for p in idx for q in nbr(p) if q in idx and idx[p]<idx[q]]

def fixture(G,R,mode,r=3):
    rng=random.Random(7261+G*13+R);n,es=honeycomb(R);comps=[];target=0
    for _ in range(G):
        e=[(u,v,rng.randrange(1,10),rng.randrange(1<<r)) for u,v in es]
        if mode=='zero':T=set()
        else:
            u,v,w,h=e[rng.randrange(len(e))];T={u,v};target^=h
        comps.append((n,e,T))
    return comps,r,target

def encode(comps,r,target):
    """Hard parity checks + soft unit penalties, encoded as proper weighted 3-CNF."""
    n=sum(len(e) for _,e,_ in comps);H=1+sum(w for _,e,_ in comps for _,_,w,_ in e);clauses=[];recipes=[];offset=0;labels=[[] for _ in range(r)]
    def fresh():
        nonlocal n;n+=1;return n
    def add(ls,w):
        if len(ls)==3:clauses.append((tuple(ls),w));return
        pad=[fresh() for _ in range(3-len(ls))]
        for signs in itertools.product([-1,1],repeat=len(pad)):clauses.append((tuple(ls)+tuple(s*v for s,v in zip(signs,pad)),w))
    def parity(xs,b):
        if not xs:
            assert b==0;return
        while len(xs)>2:
            a,c=xs[:2];z=fresh();recipes.append((z,a,c))
            for A,C,Z in itertools.product(range(2),repeat=3):
                if A^C^Z:add([a if not A else -a,c if not C else -c,z if not Z else -z],H)
            xs=[z]+xs[2:]
        if len(xs)==1:add([xs[0] if b else -xs[0]],H)
        else:
            a,c=xs
            for A in range(2):
                C=A^b^1;add([a if not A else -a,c if not C else -c],H)
    for nv,e,T in comps:
        inc=[[] for _ in range(nv)]
        for j,(u,v,w,h) in enumerate(e):
            i=offset+j+1;inc[u].append(i);inc[v].append(i);add([-i],w)
            for k in range(r):
                if h>>k&1:labels[k].append(i)
        for i,x in enumerate(inc):parity(x,int(i in T))
        offset+=len(e)
    for k,x in enumerate(labels):parity(x,target>>k&1)
    raw='\n'.join(str(w)+' '+ ' '.join(map(str,ls))+' 0' for ls,w in clauses).encode()
    return n,clauses,recipes,H,hashlib.sha256(raw).hexdigest(),len(raw)*8

def verify(src,mask,expected):
    n,clauses,recipes,H,_,_=src;x=mask
    for z,a,b in recipes:
        if ((x>>(a-1))^(x>>(b-1)))&1:x|=1<<(z-1)
    total=nae=0
    def val(l):return ((x>>(abs(l)-1))&1)^(l<0)
    for ls,w in clauses:
        a,b,c=map(val,ls);bad=int(not(a or b or c));total+=w*bad
        nae+=w*min(int(a==b==u)+int((1-u)==c==0) for u in (0,1))
    assert total==nae==expected and total<H

def check():
    rng=random.Random(18);tests=0;infeasible=0
    for _ in range(240):
        r=rng.randrange(4);comps=[]
        for i in range(rng.randrange(1,4)):
            n=rng.randrange(1,6);e=[(rng.randrange(n),rng.randrange(n),rng.randrange(6),rng.randrange(1<<r)) for _ in range(rng.randrange(7))];T={i for i in range(n) if rng.randrange(2)};comps.append((n,e,T))
        for h in range(1<<r):
            a,m=solve(comps,r,h);b,z,d=brute(comps,r,h);assert a==b,(comps,r,h,a,b);tests+=1;infeasible+=a==INF
    for G in (1,2,4,8):
        for mode in ('zero','positive'):
            c,r,h=fixture(G,2,mode);src=encode(c,r,h);a,m=solve(c,r,h);b,z=solve(c,r,h,True);assert a==b;verify(src,m,a);verify(src,z,b)
    print(json.dumps({'random_syndrome_comparisons':tests,'infeasible':infeasible,'source_and_nae_checks':16,'discrepancies':0}))

def bench(method,G,R,mode):
    resource.setrlimit(resource.RLIMIT_CPU,(2,3));resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,512*1024**2));st=time.process_time();c,r,h=fixture(G,R,mode);src=encode(c,r,h)
    if method=='brute':a,m,d=brute(c,r,h)
    else:a,m=solve(c,r,h,method=='reverse');d=None
    verify(src,m,a);print(json.dumps(dict(method=method,G=G,R=R,mode=mode,vertices=sum(n for n,e,t in c),edges=sum(len(e) for n,e,t in c),defects=sum(len(t) for n,e,t in c),r=r,clauses=len(src[1]),bits=src[-1],sha=src[-2],opt=a,free=d,cpu=round(time.process_time()-st,6),rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--check',action='store_true');p.add_argument('--bench',nargs=4);a=p.parse_args()
    if a.check:check()
    if a.bench:method,G,R,mode=a.bench;bench(method,int(G),int(R),mode)
