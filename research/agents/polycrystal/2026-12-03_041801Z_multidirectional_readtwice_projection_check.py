#!/usr/bin/env python3
"""Exact weighted OR projection, tested without SAT or matching oracles.
Run python polycrystal_readtwice_projection.py (regressions + capped benchmarks).
Clause = (positive integer weight, tuple of signed nonzero variable IDs).
"""
import itertools, random, json, sys, time, subprocess, resource
from collections import defaultdict, deque

def satisfied(c, a):
    return any(a[abs(l)] == (l > 0) for l in c)

def cost(F, a):
    return sum(w for w,c in F if not satisfied(c,a))

def normalize(F):
    out=[]
    for w,c in F:
        s=set(c)
        if not any(-l in s for l in s): out.append((w,tuple(sorted(s))))
    return out

def project(F, H):
    """Graph compiler; returns exact projected clauses and lifting data."""
    F=normalize(F); occ=defaultdict(list)
    for i,(w,c) in enumerate(F):
        for l in c:
            if abs(l) not in H: occ[abs(l)].append((i,l))
    adj=[[] for _ in F]; pure={}; covered=set()
    for x,p in occ.items():
        assert len(p)<=2
        if len(p)==1 or (p[0][1]>0)==(p[1][1]>0):
            pure[x]=p[0][1]>0; covered.update(i for i,l in p)
        else:
            (i,l),(j,k)=p
            adj[i].append((j,x,l));adj[j].append((i,x,k))
    seen=set(); out=[]; records=[]
    for root in range(len(F)):
        if root in seen: continue
        stack=[root]; seen.add(root); vs=[]; tree=set(); edges=set()
        while stack:
            u=stack.pop(); vs.append(u)
            for v,x,l in adj[u]:
                edges.add(x)
                if v not in seen:
                    seen.add(v);stack.append(v);tree.add(x)
        cyclic=edges-tree; pure_roots=covered.intersection(vs)
        if not cyclic and not pure_roots:
            lits={l for i in vs for l in F[i][1] if abs(l) in H}
            out.extend(normalize([(min(F[i][0] for i in vs),tuple(lits))]))
        records.append((vs,tree,cyclic,pure_roots))
    return out,(F,adj,pure,records)

def lift(data,H,a):
    F,adj,pure,records=data; a=dict(a);a.update(pure)
    for vs,tree,cyclic,pure_roots in records:
        external=[i for i in vs if any(abs(l) in H and a[abs(l)]==(l>0) for l in F[i][1])]
        if pure_roots: root=min(pure_roots)
        elif external: root=external[0]
        elif cyclic:
            e=min(cyclic); root=next(i for i in vs if any(x==e for v,x,l in adj[i]))
            l=next(l for v,x,l in adj[root] if x==e);a[e]=l>0
        else: root=min(vs,key=lambda i:F[i][0])
        for e in cyclic: a.setdefault(e,False)
        stack=[root]; seen={root}
        while stack:
            u=stack.pop()
            for v,x,l in adj[u]:
                if x in tree and v not in seen:
                    seen.add(v);stack.append(v);a[x]=l<0
    return a

def sequential(F,H,order):
    """Independent exact one-variable elimination; no clause-width cap."""
    F=normalize(F)
    for x in order:
        assert x not in H
        pos=[(w,c) for w,c in F if x in c]; neg=[(w,c) for w,c in F if -x in c]
        assert len(pos)+len(neg)<=2
        F=[(w,c) for w,c in F if x not in c and -x not in c]
        if pos and neg:
            w,A=pos[0];v,B=neg[0]
            F.extend(normalize([(min(w,v),tuple((set(A)|set(B))-{x,-x}))]))
    return F

def brute(F,H,a):
    low=sorted({abs(l) for w,c in F for l in c}-H)
    best=sum(w for w,c in F)+1
    for bits in itertools.product((False,True),repeat=len(low)):
        b=dict(a);b.update(zip(low,bits));best=min(best,cost(F,b))
        if best==0:break
    return best

def honeycomb(radius):
    # Brick-wall embedding of honeycomb lattice; BFS tree of radius-r ball.
    def nbr(p):
        x,y=p;return [(x-1,y),(x+1,y),(x,y+(1 if (x+y)%2==0 else -1))]
    Q=deque([((0,0),0)]); ids={(0,0):0}; cs=[[]]; nextid=1
    while Q:
        p,d=Q.popleft()
        if d==radius:continue
        for q in nbr(p):
            if q in ids:continue
            ids[q]=len(cs);cs.append([-nextid]);cs[ids[p]].append(nextid)
            nextid+=1;Q.append((q,d+1))
    H=set()
    for c in cs:
        while len(c)<3:c.append(nextid);H.add(nextid);nextid+=1
    return [(1,tuple(c)) for c in cs],H

def check():
    rng=random.Random(20261203);cases=0; formulas=600
    for _ in range(formulas):
        H=set(range(1,4)); F=[(rng.randint(1,9),tuple(rng.sample([1,-1,2,-2,3,-3],rng.randrange(4)))) for i in range(rng.randrange(1,7))]
        F=[(w,list(c)) for w,c in F]
        for x in range(4,10):
            for j in rng.sample(range(len(F)),rng.randint(0,min(2,len(F)))):F[j][1].append(x*rng.choice([-1,1]))
        F=[(w,tuple(c)) for w,c in F]
        P,data=project(F,H);order=list(range(4,10));rng.shuffle(order);S=sequential(F,H,order)
        for bits in itertools.product((False,True),repeat=3):
            a=dict(zip(sorted(H),bits));b=brute(F,H,a);l=lift(data,H,a)
            for w,c in F:
                for x in c:l.setdefault(abs(x),False)
            assert cost(P,a)==cost(S,a)==cost(F,l)==b,(F,a,P,S,b,l)
            cases+=1
    # Pointwise original OR-to-NAE energy identity, both reference orientations.
    nchecks=0
    for a,b,c,g in itertools.product((0,1),repeat=4):
        E=lambda x,y,z:int(x==y==z)
        assert min(E(a,b,u)+E(1-u,c,g) for u in (0,1))==int(a==b==c==g)
        nchecks+=1
    print(json.dumps(dict(random_formulas=formulas,public_assignments=cases,nae_checks=nchecks,discrepancies=0)))

def worker(radius,method):
    resource.setrlimit(resource.RLIMIT_CPU,(4,5));resource.setrlimit(resource.RLIMIT_AS,(512*1024**2,512*1024**2))
    t=time.process_time();F,H=honeycomb(radius);a={x:False for x in H}
    if method=='graph':
        P,data=project(F,H);v=cost(P,a);b=lift(data,H,a);assert cost(F,b)==v
    elif method=='sequential':
        P=sequential(F,H,sorted({abs(l) for w,c in F for l in c}-H,reverse=True));v=cost(P,a)
    else:v=brute(F,H,a)
    assert v==1
    print(json.dumps(dict(radius=radius,clauses=len(F),hubs=len(H),method=method,energy=v,cpu_seconds=round(time.process_time()-t,6),rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)))

if __name__=='__main__':
    if len(sys.argv)>1:worker(int(sys.argv[1]),sys.argv[2])
    else:
        check()
        for r in (1,2,3,5,10,20):
            for meth in ('graph','sequential','brute'):
                p=subprocess.run([sys.executable,__file__,str(r),meth],capture_output=True,text=True,timeout=12)
                print(p.stdout.strip() if p.returncode==0 else json.dumps(dict(radius=r,method=meth,returncode=p.returncode,status='not_completed',stderr=p.stderr[-500:])))
