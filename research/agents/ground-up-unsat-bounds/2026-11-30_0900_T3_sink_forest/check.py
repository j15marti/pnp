import itertools as it, random, hashlib, json, time
from collections import Counter,deque

def make(n,rng):
    p=list(range(n));q=p[:]
    while True:
        rng.shuffle(p);rng.shuffle(q)
        if all(i!=p[i] and i!=q[i] and p[i]!=q[i] for i in range(n)): break
    v=list(range(n));rng.shuffle(v)
    return list(zip(p,q)),[tuple(v[i:i+3]) for i in range(0,n,3)]

def grid(L):
    g=L*L;n=6*g;v=lambda i,j:6*i+j
    return [(v(i,(j+1)%6),v((i+1)%g,j)) for i in range(g) for j in range(6)],[(v(i,0),v(i,1),v(i,2)) for i in range(g)]+[(v(i,3),v((i+L)%g,4),v(i,5)) for i in range(g)]

def manifest(D,P):
    n=len(D);C=[(i+1,-a-1,-b-1) for i,(a,b) in enumerate(D)]+[tuple(i+1 for i in t) for t in P]
    c=Counter(x for t in C for x in t)
    assert len(C)==4*n//3 and all(c[i]==c[-i]==2 for i in range(1,n+1))
    assert all(len(set(map(abs,t)))==3 for t in C) and len({tuple(sorted(t)) for t in C})==len(C)
    raw=(f'p cnf {n} {len(C)}\n'+''.join(' '.join(map(str,t))+' 0\n' for t in C)).encode()
    return {'n':n,'N':8*len(raw),'sha256':hashlib.sha256(raw).hexdigest()}

def exhaust(D,P,G):
    n=len(D);free=sorted(set(range(n))-G);h=Counter();sat=[]
    for word in range(1<<len(free)):
        U={v for i,v in enumerate(free) if word>>i&1}
        # Independent literal evaluator in the all-one anchor gauge.
        e=sum(i in U and a not in U and b not in U for i,(a,b) in enumerate(D))
        f=sum(all(i in U for i in t) for t in P)
        h[e,f]+=1
        if e==f==0:sat.append(U)
    return h,sat,1<<len(free)

def sector(D,P,G,sat,e,K):
    n=len(D);V=set(range(n))-G;rev=[[] for _ in D];triple={}
    for v,ns in enumerate(D):
        for u in ns:rev[u].append(v)
    for t in P:
        for v in t:triple[v]=set(t)
    stats=Counter();count=0
    def parent(T,S):
        d={v:0 for v in S};Q=deque(S)
        while Q:
            u=Q.popleft()
            for v in rev[u]:
                stats['reverse_arc_probes']+=1
                if v in T and v not in d:d[v]=d[u]+1;Q.append(v)
        assert len(d)==len(T)
        return max(T-S,key=lambda v:(d[v],v))
    for W in sat:
        assert W<=V and all(any(u in W for u in D[v]) for v in W) and not any(set(t)<=W for t in P)
        allowed=V-W-{u for v in W for u in D[v]}
        for roots in it.combinations(sorted(allowed),e):
            stats['root_tests']+=1;S=set(roots);U=W|S
            if any(u in U for v in S for u in D[v]) or any(triple[v]<=U for v in S):continue
            usable=allowed-{u for v in S for u in D[v]}
            stack=[S]
            while stack:
                T=stack.pop();count+=1;stats['accepted']+=1
                if count==K:return count,dict(stats)
                # Frontier only: candidates with at least one successor in T.
                candidates={v for u in T for v in rev[u] if v in usable and v not in T}
                for v in candidates:
                    stats['child_tests']+=1;Q=T|{v}
                    if triple[v]<=W|Q:continue
                    if parent(Q,S)==v:stack.append(Q)
    return count,dict(stats)

def main():
    rng=random.Random(20261130);summary=Counter();cases=[];t=time.perf_counter()
    for n in (6,9,12,15):
        for j in range(10):
            D,P=make(n,rng);G=set(rng.sample(range(n),n//3));h,sat,words=exhaust(D,P,G);summary['assignments']+=words;summary['roots']+=1;summary['unique']+=len(sat)==1
            for e in (1,2,3):
                for K in (16,1000000):
                    got,st=sector(D,P,G,sat,e,K);assert got==min(K,h[e,0]),(n,j,e,K,got,h[e,0]);summary.update(st);summary['comparisons']+=1
            cases.append(dict(manifest(D,P),guard=sorted(G),sat=len(sat),sink_only=[h[e,0] for e in range(4)],total=[sum(z for (a,b),z in h.items() if a+b==e) for e in range(4)]))
    grows=[]
    for L in (2,4,8,16,32):
        D,P=grid(L);G=set(range(6));K=min(len(D)**2,4096);got,st=sector(D,P,G,[set()],1,K);assert got==K
        grows.append(dict(manifest(D,P),L=L,K=K,count=got,guard=sorted(G),**st))
    print(json.dumps({'summary':dict(summary),'cases':cases,'grid':grows,'elapsed_seconds':time.perf_counter()-t},indent=2))
if __name__=='__main__':main()
