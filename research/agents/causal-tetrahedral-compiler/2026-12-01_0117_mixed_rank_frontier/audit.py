import itertools as it, random, json
rng=random.Random(20261201)

def rank_basis(cols,p,d):
    basis=[]; piv=[]
    for c in cols:
        v=list(c)
        for b,r in zip(basis,piv):
            z=v[r];v=[(a-z*t)%p for a,t in zip(v,b)]
        if any(v):
            r=next(i for i,a in enumerate(v) if a);z=pow(v[r],-1,p)
            basis.append(tuple(a*z%p for a in v));piv.append(r)
    return basis

def states(b,p,d):
    return [tuple(sum(c*v[j] for c,v in zip(co,b))%p for j in range(d)) for co in it.product(range(p),repeat=len(b))]

def brute(n,Q,F):
    def rec(x):
        i=len(x)
        if i==n:
            return all(tuple(sum(a*b for a,b in zip(row,x))%p for row in A) in allowed for p,A,allowed in F)
        v=[rec(x+[0]),rec(x+[1])]
        return any(v) if Q[i] else all(v)
    return rec([])

def frontier(n,Q,F):
    support=[{j for row in A for j,a in enumerate(row) if a} for p,A,ok in F]
    if any(not s and (0,)*len(A) not in ok for s,(p,A,ok) in zip(support,F)):return False,0
    active=[]; universe=[];maxd=1
    for i in range(n+1):
        ar={p:[(f,r) for f,(pp,A,ok) in enumerate(F) if p==pp and support[f] and min(support[f])<i<=max(support[f]) for r in range(len(A))] for p in (2,3)}
        pools=[]
        for p,rows in ar.items():
            cols=[tuple(F[f][1][r][j] for f,r in rows) for j in range(i)]
            pools.append(states(rank_basis(cols,p,len(rows)),p,len(rows)))
        layer=[a+b for a,b in it.product(*pools)];maxd=max(maxd,len(layer));universe.append(layer);active.append(ar[2]+ar[3])
    table={():True}
    for i in range(n-1,-1,-1):
        nxt={}
        for s in universe[i]:
            old=dict(zip(active[i],s));res=[]
            for bit in (0,1):
                def val(f,r):
                    p,A,_=F[f];return (old.get((f,r),0)+A[r][i]*bit)%p
                good=all(tuple(val(f,r) for r in range(len(A))) in ok for f,(p,A,ok) in enumerate(F) if support[f] and max(support[f])==i)
                new=tuple(val(f,r) for f,r in active[i+1]);res.append(good and table[new])
            nxt[s]=any(res) if Q[i] else all(res)
        table=nxt
    return table[()],maxd

hist={};checks=0
for k in range(1800):
    n=rng.randint(1,8);Q=[rng.randrange(2) for _ in range(n)];F=[]
    for _ in range(rng.randint(1,7)):
        p=rng.choice((2,3));r=rng.randint(1,3)
        A=[[rng.randrange(p) if rng.random()<.32 else 0 for _ in range(n)] for _ in range(r)]
        ok={v for v in it.product(range(p),repeat=r) if rng.random()<.65};F.append((p,A,ok))
    actual,D=frontier(n,Q,F);expected=brute(n,Q,F);assert actual==expected,(n,Q,F)
    hist[str(D)]=hist.get(str(D),0)+1;checks+=1

def change(z,rows,offset):
    return [((row&z).bit_count()+(offset>>i&1))%2 for i,row in enumerate(rows)]
obdd_checks=0
for m in range(1,7):
    for trial in range(20):
        rows=[(1<<i)|rng.randrange(1<<i) for i in range(2*m)];offset=rng.randrange(1<<(2*m))
        residuals=set()
        for a in range(1<<m):
            signature=0
            for b in range(1<<m):
                x=change(a|(b<<m),rows,offset)
                signature|=(sum(x[i]*x[m+i] for i in range(m))%2)<<b
            residuals.add(signature)
        assert len(residuals)==1<<m;obdd_checks+=1
print(json.dumps({'mixed_games':checks,'max_states':max(map(int,hist)), 'distinct_state_counts':len(hist),'affine_changes':obdd_checks,'discrepancies':0},indent=2))

clauses=[(0,6,11),(0,1,7),(1,2,8),(2,3,9),(3,4,10),(5,9,11),(0,6,7),(1,5,7),(2,4,8),(3,9,10),(4,8,10),(5,6,11)]
n=12; F=[(3,[[int(j in c) for j in range(n)]],{(1,)}) for c in clauses]
assert all(sum(j in c for c in clauses)==3 for j in range(n))
import networkx as nx
G=nx.Graph();G.add_edges_from((j,n+i) for i,c in enumerate(clauses) for j in c);assert nx.is_connected(G) and nx.check_planarity(G)[0]
controls=[]
for Q in [[1]*n,[0]+[1]*(n-1),[1,0,1,0]+[1]*8]:
    v,D=frontier(n,Q,F);b=brute(n,Q,F);assert v==b;controls.append({'prefix':Q,'truth':v,'max_states':D})
print(json.dumps({'native_controls':controls,'native_discrepancies':0},indent=2))
