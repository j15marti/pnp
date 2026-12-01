import itertools as it, random, json, collections

def qtruth(q, table, p=0, depth=0):
    if depth == len(q): return bool((table >> p)&1)
    r=[qtruth(q,table,2*p+b,depth+1) for b in (0,1)]
    return any(r) if q[depth]=='E' else all(r)

def active(q, table, prefix, a, b):
    # Direct causal guard game. A chosen midpoint precedes the branch;
    # next endpoints are existentially selected and tested by equalities.
    i=len(prefix)
    if i == len(q):
        p=0
        for v in prefix:p=2*p+v
        return not ((table>>p)&1) or a==b
    for mid in ((0,1) if q[i]=='A' else (0,)):
        ok=True
        for u in (0,1):
            good=False
            for c,d in it.product((0,1),repeat=2):
                if q[i]=='E': target=(a,b)
                else: target=(a,mid) if u==0 else (mid,b)
                if (c,d)==target and active(q,table,prefix+(u,),c,d):
                    good=True;break
            if not good:ok=False;break
        if ok:return True
    return False

def graph(q, table):
    edges=collections.defaultdict(set)
    def add(x,y):edges[x].add(y);edges[y].add(x)
    def build(p):
        a,b=(p,'a'),(p,'b'); i=len(p)
        if i==len(q):
            j=0
            for bit in p:j=2*j+bit
            if (table>>j)&1:add(a,b)
            return
        for bit in (0,1):
            child=p+(bit,);c,d=(child,'a'),(child,'b')
            if q[i]=='E': left,right=a,b
            else:
                mid=(p,'m');left,right=(a,mid) if bit==0 else (mid,b)
            add(left,c);add(right,d);build(child)
    build(())
    dist={((),'a'):0};queue=collections.deque(dist)
    while queue:
        v=queue.popleft()
        for w in edges[v]:
            if w not in dist:dist[w]=dist[v]+1;queue.append(w)
    return dist.get(((),'b'))

def leaf_chain(terms, u, a,b):
    # Independent feasibility of conditioned equalities on each term path.
    for term in terms:
        if not term:
            if a!=b:return False
            continue
        feasible=False
        for middle in it.product((0,1),repeat=len(term)-1):
            p=(a,)+middle+(b,)
            if all(u[i]!=sign or p[j]==p[j+1] for j,(i,sign) in enumerate(term)):
                feasible=True;break
        if not feasible:return False
    return True

def main():
    rng=random.Random(9192026);games=0;true=0;leafchecks=0
    def check(q,t):
        nonlocal games,true
        a=qtruth(q,t);b=active(q,t,(),0,1);d=graph(q,t)
        assert a== (not b)==(d is not None),(q,t,a,b,d)
        games+=1;true+=a
    for n in range(4):
        for q in it.product('EA',repeat=n):
            for t in range(1<<(1<<n)):check(q,t)
    for _ in range(500):
        n=rng.randint(4,8);q=tuple(rng.choice('EA') for _ in range(n));t=rng.getrandbits(1<<n);check(q,t)
    for _ in range(500):
        n=rng.randint(1,5);terms=[[(rng.randrange(n),rng.randrange(2)) for _ in range(rng.randint(0,3))] for _ in range(rng.randint(0,7))]
        for u in it.product((0,1),repeat=n):
            val=any(all(u[i]==s for i,s in term) for term in terms)
            for a,b in it.product((0,1),repeat=2):
                assert leaf_chain(terms,u,a,b)==(a==b or not val)
                leafchecks+=1
    paths=[]
    for m in range(13):
        d=graph('A'*m,(1<<(1<<m))-1)
        assert d==5*(1<<m)-4
        paths.append({'m':m,'distance':d,'min_contradiction_rows':d+2})
    print(json.dumps(dict(games=games,true_original=true,false_original=games-true,leaf_checks=leafchecks,paths=paths,discrepancies=0),indent=2))
if __name__=='__main__':main()
