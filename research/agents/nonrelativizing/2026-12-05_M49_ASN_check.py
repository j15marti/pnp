from itertools import combinations, product

def span(B):
    S={0}
    for b in B: S |= {x^b for x in S}
    return frozenset(S)

def subspaces(n):
    allS={frozenset({0})}; frontier=set(allS)
    while frontier:
        nxt={frozenset(S|{x^b for x in S}) for S in frontier for b in range(1,1<<n) if b not in S}-allS
        allS |= nxt; frontier=nxt
    return allS

def dot(x,y): return (x&y).bit_count()&1

def rank(B):
    rows={}
    for x in B:
        while x:
            i=x.bit_length()-1
            if i in rows: x^=rows[i]
            else: rows[i]=x; break
    return len(rows)

def affine_on(S,f):
    a=next(iter(S)); V={x^a for x in S}; f0=f(a)
    return all(f(a^u^v)^f(a^u)^f(a^v)^f0==0 for u in V for v in V)

checks=[0,0,0,0,0]
for d in range(5):
    S=frozenset(range(1<<d))
    for u,v,c,e in product(range(1<<d),range(1<<d),range(2),range(2)):
        f=lambda x:(dot(u,x)^c)&(dot(v,x)^e)
        assert affine_on(S,f)==(u==0 or v==0 or u==v); checks[0]+=1
for n in range(1,5):
    edges=list(combinations(range(n),2)); subs=subspaces(n)
    cosets={frozenset(x^a for x in S) for S in subs for a in range(1<<n)}
    good={}
    for S in cosets:
        mask=0
        for j,(u,v) in enumerate(edges):
            if affine_on(S,lambda x: ((x>>u)&1)&((x>>v)&1)):mask|=1<<j
            checks[1]+=1
        good[S]=mask
    for g in range(1<<len(edges)):
        alpha=max(x.bit_count() for x in range(1<<n) if all(not(g>>j&1) or not((x>>u&1) and (x>>v&1)) for j,(u,v) in enumerate(edges)))
        opt=max(len(S).bit_length()-1 for S,mask in good.items() if (mask&g)==g)
        assert opt==alpha; checks[2]+=1
        I=next(x for x in range(1<<n) if x.bit_count()==alpha and all(not(g>>j&1) or not((x>>u&1) and (x>>v&1)) for j,(u,v) in enumerate(edges)))
        vc=((1<<n)-1)^I
        cover={frozenset(x for x in range(1<<n) if x&vc==a) for a in range(1<<n) if a&~vc==0}
        assert len(cover)==1<<(n-alpha) and set().union(*cover)==set(range(1<<n)) and all((good[S]&g)==g for S in cover); checks[3]+=1
for n in range(1,5):
    for b in range(1,1<<n):
        counts=[0]*(1<<n)
        for t in range(1<<(2*n-1)):
            y=sum((sum(((b>>i)&1)*((t>>(i-j+n-1))&1) for i in range(n))&1)<<j for j in range(n))
            counts[y]+=1
        assert counts==[1<<(n-1)]*(1<<n); checks[4]+=1
print(dict(zip(['AND_affineness','coset_edge_tests','graph_optima','optimal_covers','Toeplitz_uniformity'],checks)), 'total',sum(checks))
