import itertools as it, random, json, hashlib
from pathlib import Path
import networkx as nx
import numpy as np

def qeval(prefix, factors):
    used=set(v for scope,_ in factors for v in scope)
    p=[(q,v) for q,v in prefix if v in used]
    env={}
    def rec(i):
        if i==len(p):
            return all(table[sum(env[v]<<j for j,v in enumerate(scope))] for scope,table in factors)
        q,v=p[i]; env[v]=0; a=rec(i+1)
        if (q=='E' and a) or (q=='A' and not a): return a
        env[v]=1; return rec(i+1)
    return bool(rec(0))

def relation(scope, f):
    return (scope,[bool(f(*[(w>>j)&1 for j in range(len(scope))])) for w in range(1<<len(scope))])

def random_games():
    rng=random.Random(321201); checks=0; outcomes={}; child_calls=0
    for z in range(480):
        h=z%3; m=rng.randint(3,5); g=[f'g{i}' for i in range(h)]
        before=['s0','s1']; shared_after=['t0','t1']; private_e=[f'e{i}' for i in range(m)]; private_u=[f'u{i}' for i in range(m)]
        tail=[('A',v) for v in shared_after]+[('E',v) for v in private_e]+[('A',v) for v in private_u[:2]]
        rng.shuffle(tail); prefix=[('A',v) for v in before]+[('E',v) for v in g]+tail
        factors=[]
        for i in range(m):
            scope=g+[private_e[i]]+rng.sample(before+shared_after,rng.randint(1,3))
            if i<2: scope += [private_u[i]]
            factors.append((scope,[rng.random()<rng.choice([.55,.75,.95]) for _ in range(1<<len(scope))]))
        expected=qeval(prefix,factors); t=min(2**h,m)
        values=[qeval(prefix,[factors[i] for i in idx]) for idx in it.combinations(range(m),t)]
        child_calls+=len(values); assert expected==all(values); checks+=1
        outcomes[str(expected)]=outcomes.get(str(expected),0)+1
    return {'games':checks,'child_calls':child_calls,'outcomes':outcomes}

def counterexample():
    p=[('E','a'),('E','b'),('E','c'),('A','s'),('E','g')]
    fs=[relation(['a','g'],lambda a,g:g==a),relation(['b','s','g'],lambda b,s,g:g==(b|s)),relation(['c','s','g'],lambda c,s,g:g==(c&s))]
    vals=[qeval(p,[fs[i] for i in idx]) for idx in it.combinations(range(3),2)]
    assert all(vals) and not qeval(p,fs)
    sharp=[]
    for h in range(1,5):
        g=list(range(h)); p2=[('E',v) for v in g]; size=2**h
        f=[(g,[j!=i for j in range(size)]) for i in range(size)]
        assert not qeval(p2,f)
        for i in range(size): assert qeval(p2,f[:i]+f[i+1:])
        sharp.append({'h':h,'minimal_false_regions':size})
    return {'pairwise_true':vals,'global_false':not qeval(p,fs),'sharp':sharp}

def grid(k):
    G=nx.Graph(); dirs=[(-1,0),(0,1),(1,0),(0,-1)]
    for r,c in it.product(range(k),repeat=2):
        ds=[i for i,(dr,dc) in enumerate(dirs) if 0<=r+dr<k and 0<=c+dc<k]
        cyc=[(r,c,d,b) for d in ds for b in [0,1]]
        G.add_edges_from(zip(cyc,cyc[1:]+cyc[:1]))
        for d in ds:
            dr,dc=dirs[d]
            for b in [0,1]: G.add_edge((r,c,d,b),(r+dr,c+dc,(d+2)%4,1-b))
    assert nx.is_connected(G) and nx.is_bipartite(G) and nx.check_planarity(G)[0] and all(d==3 for _,d in G.degree())
    return G

def gf3_exact(clauses,n):
    A=np.zeros((len(clauses),n+1),dtype=np.int8); A[:,-1]=1
    for i,c in enumerate(clauses): A[i,c]=1
    piv=[]
    for j in range(n):
        r=len(piv); w=np.flatnonzero(A[r:,j])
        if not len(w): continue
        t=r+int(w[0]); A[[r,t]]=A[[t,r]]; A[r]=(A[r]*A[r,j])%3
        active=np.flatnonzero(A[:,j]); active=active[active!=r]
        A[active]=(A[active]-A[active,j,None]*A[r])%3; piv.append(j)
        if len(piv)==len(clauses): break
    r=len(piv); free=sorted(set(range(n))-set(piv))
    if np.any((np.count_nonzero(A[:,:-1],axis=1)==0)&(A[:,-1]!=0)):
        return {'rank':r,'nullity':len(free),'inconsistent':True,'boolean_solutions':0,'free_words':0}
    if len(free)>12: return {'rank':r,'nullity':len(free),'decline':True}
    count=0; words=0
    for v in it.product([0,1],repeat=len(free)):
        x=np.zeros(n,dtype=np.int64); x[free]=v
        x[piv]=(A[:r,-1].astype(np.int64)-A[:r,free].astype(np.int64)@x[free])%3
        words+=1
        if np.any(x==2): continue
        assert all(sum(x[j] for j in c)==1 for c in clauses); count+=1
    return {'rank':r,'nullity':len(free),'inconsistent':False,'boolean_solutions':count,'free_words':words}

def native_audit():
    rng=random.Random(5412); rows=[]
    for k in [3,4,6,8,12,20]:
        G=grid(k); vs=sorted(v for v in G if v[3]==0); cs=sorted(set(G)-set(vs)); idx={v:i for i,v in enumerate(vs)}
        clauses=[sorted(idx[v] for v in G.neighbors(c)) for c in cs]
        raw=json.dumps({'n':len(vs),'clauses':clauses},separators=(',',':')).encode()
        tests=0; minratio=1
        for h in [0,1,2,min(4,k-1)]:
            for _ in range(30):
                rm=rng.sample(vs,h); H=G.copy(); H.remove_nodes_from(rm)
                giant=max(nx.connected_components(H),key=lambda cc:sum(v[3]==0 for v in cc)); count=sum(v[3]==0 for v in giant)
                # Clean row/column union contains >= k^2-h^2 intact cells, each >=2 variable vertices.
                assert count>=2*(k*k-h*h)
                tests+=1; minratio=min(minratio,count/len(vs))
        rows.append({'k':k,'n':len(vs),'N_bits':len(raw)*8,'sha256':hashlib.sha256(raw).hexdigest(),'guard_tests':tests,'min_giant_ratio':minratio,'gf3':gf3_exact(clauses,len(vs))})
    return rows

if __name__=='__main__':
    out={'random':random_games(),'counterexample':counterexample(),'native':native_audit()}
    Path(__file__).with_name('results.json').write_text(json.dumps(out,indent=2)+'\n'); print(json.dumps(out,indent=2))
