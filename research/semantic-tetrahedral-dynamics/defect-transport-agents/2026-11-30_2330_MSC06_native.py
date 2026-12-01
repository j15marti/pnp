import json, hashlib, random
import networkx as nx
H=[[0,5,12],[1,2,6],[4,7,12],[3,11,14],[2,4,14],[1,7,13],[3,10,15],[4,6,9],[0,3,14],[6,8,9],[11,12,15],[8,9,13],[2,7,11],[5,10,15],[1,8,13],[0,5,10]]
B=[[6,7,10],[1,5,7],[0,3,5],[0,1,4],[2,3,4],[6,8,10],[8,9,11],[1,2,10],[0,3,4],[7,9,11],[6,8,9],[2,5,11]]
L0,L0b,L1=625,10502,54408
ports=[3,10,12]
def occ(V,x):
    a=[0]*len(V)
    for i,row in enumerate(V):
        if (x>>i)&1:
            for j in row:a[j]+=1
    return a
def prism(m):
    return [sorted([i,(i+1)%m,m+i]) for i in range(m)]+[sorted([i,m+i,m+(i-1)%m]) for i in range(m)]
def root_covers(m):
    return [sum(1<<i for i in range(m) if i%3==p)+sum(1<<(m+i) for i in range(m) if (i-2)%3==p) for p in range(3)]
def inflate(V):
    n=len(V);out=[]
    for i,row in enumerate(V):
        for j,r in enumerate(H):
            out.append(sorted([row[ports.index(j)] if c==11 else n+15*i+c-(c>11) for c in r]))
    return out
def source_meta(V):
    raw=json.dumps(V,separators=(',',':')).encode();n=len(V)
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+c) for i,row in enumerate(V) for c in row)
    assert nx.is_connected(G) and all(d==3 for _,d in G.degree()) and nx.is_bipartite(G) and nx.check_planarity(G)[0]
    return {'n':n,'N':8*len(raw),'sha256':hashlib.sha256(raw).hexdigest()}
def lift(n,x):return sum((L1 if (x>>i)&1 else L0)<<(16*i) for i in range(n))
def columns_apply(cols,x):
    a=0
    while x:
        v=x&-x;a^=cols[v.bit_length()-1];x^=v
    return a
def solve_basis(vs,t):
    p={}
    for i,v in enumerate(vs):
        a=1<<i
        while v:
            j=v.bit_length()-1
            if j not in p:p[j]=(v,a);break
            w,b=p[j];v^=w;a^=b
    a=0
    while t:
        j=t.bit_length()-1
        if j not in p:return None
        v,b=p[j];t^=v;a^=b
    return a
def solve_tag(V,roots,cols,t):
    n=len(V);d=L0^L0b
    for x in roots:
        w=lift(n,x);ids=[i for i in range(n) if not (x>>i)&1]
        vs=[d<<(16*i) for i in ids];a=solve_basis([columns_apply(cols,v) for v in vs],t^columns_apply(cols,w))
        if a is not None:
            for j,v in enumerate(vs):
                if (a>>j)&1:w^=v
            return w
    return None
if __name__=='__main__':
    hs=[x for x in range(1<<16) if all(v==1 for i,v in enumerate(occ(H,x)) if i!=11)]
    assert hs==[625,10502,54408] and all(len({(x>>i)&1 for i in ports})==1 for x in hs)
    assert all((x>>3)&1==0 for x in [L0,L0b]) and (L1>>3)&1==1
    assert all(any(v!=1 for v in occ(B,x)) for x in range(1<<12))
    rng=random.Random(630);out=[]
    for m in [6,12,24,48,96]:
        V=prism(m);R=root_covers(m);n=len(V);W=inflate(V);N=len(W);d=L0^L0b
        assert all(all(v==1 for v in occ(V,x)) for x in R)
        if m==6:assert set(R)=={x for x in range(1<<n) if all(v==1 for v in occ(V,x))}
        r=source_meta(W);r['base_sha256']=hashlib.sha256(json.dumps(V,separators=(',',':')).encode()).hexdigest();r['roots']=R if m==6 else 'three periodic phases';r['fiber_rank']=2*n//3;r['full_identity_hull_rank']=n+2
        x=R[0];i=next(i for i in range(n) if (x>>i)&1);j=next(j for j in [1,2] if not (R[j]>>i)&1);a=lift(n,x);b=lift(n,R[j]);delta=d<<(16*i);hole=a^delta
        assert all(v==1 for v in occ(W,a)) and all(v==1 for v in occ(W,b)) and all(v==1 for v in occ(W,b^delta)) and any(v!=1 for v in occ(W,hole))
        assert hole==a^b^(b^delta)
        cols=[1<<i for i in range(N)];assert solve_tag(V,R,cols,hole) is None
        r['identity_hole_verified']=True
        cols=[rng.getrandbits(24) for _ in range(N)];checks=0
        for x in R:
            w=lift(n,x)
            for i in range(n):
                if not (x>>i)&1 and rng.randrange(2):w^=d<<(16*i)
            t=columns_apply(cols,w);z=solve_tag(V,R,cols,t);assert z is not None and columns_apply(cols,z)==t and all(v==1 for v in occ(W,z));checks+=1
        if m==6:
            ref=set()
            for x in R:
                ids=[i for i in range(n) if not (x>>i)&1]
                for s in range(1<<len(ids)):
                    w=lift(n,x)
                    for j,i in enumerate(ids):
                        if (s>>j)&1:w^=d<<(16*i)
                    assert all(v==1 for v in occ(W,w));ref.add(columns_apply(cols,w))
            for t in list(ref)[:50]+[rng.getrandbits(24) for _ in range(100)]:
                z=solve_tag(V,R,cols,t);assert (z is not None)==(t in ref)
                if z is not None:assert columns_apply(cols,z)==t and all(v==1 for v in occ(W,z))
                checks+=1
            r['reference_lifts']=3*(1<<(2*n//3));r['reference_distinct_tags']=len(ref)
        r['target_checks']=checks;out.append(r)
    u=source_meta(inflate(B));assert solve_tag(B,[],[0]*u['n'],0) is None
    print(json.dumps({'native_SAT':out,'native_UNSAT':u,'gadget_words':65536,'base_UNSAT_words':4096},indent=2))
