import itertools, json, hashlib, random
import networkx as nx
C=[(0,1,11),(0,1,2),(1,2,3),(2,3,4),(3,4,11),(5,6,16),(5,7,9),(6,7,8),(7,8,9),(6,8,10),(4,9,10),(10,11,12),(12,13,17),(12,13,14),(13,14,15),(14,15,16),(15,16,17),(0,5,17)]
S=[]
for a in itertools.combinations(range(18),6):
    w=sum(1<<i for i in a)
    if all(sum(w>>i&1 for i in c)==1 for c in C): S.append(w)
assert len(S)==4
D={(w&1,(w>>6)&1):w for w in S}
assert len(D)==4 and all((w>>2&1)==(1-a)*b for (a,b),w in D.items())

def make(t):
    cs=[list(c) for c in C]
    for g in range(1,t-1):
        # previous x2 in clause 1; fresh x6 in clause 5
        i=18*(g-1)+1; j=18*g+5
        cs.extend([[v+18*g for v in c] for c in C])
        cs[i][cs[i].index(18*(g-1)+2)]=18*g+6
        cs[j][cs[j].index(18*g+6)]=18*(g-1)+2
    n=18*(t-1); U=[6]+[18*g for g in range(t-1)]
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+i) for i,c in enumerate(cs) for v in c)
    assert len(cs)==n and all(len(set(c))==3 for c in cs) and all(d==3 for _,d in G.degree())
    assert nx.is_connected(G) and nx.check_planarity(G)[0]
    raw=json.dumps({'n':n,'clauses':cs,'universals':U},separators=(',',':')).encode()
    return n,cs,U,raw

def lift(bits):
    b=bits[0]; w=0
    for g,a in enumerate(bits[1:]):
        s=D[a,b];w|=s<<(18*g);b=s>>2&1
    return w,b

def anf(vals,t):
    z=vals[:]
    for i in range(t):
        for a in range(1<<t):
            if a>>i&1: z[a]^=z[a^(1<<i)]
    return z

rng=random.Random(20261130);checks=0;rows=[]
for t in [2,3,4,5,6,7,8,9,10,16,32,64]:
    n,cs,U,raw=make(t);vals=[]
    histories=range(1<<t) if t<=10 else [rng.getrandbits(t) for _ in range(256)]
    for h in histories:
        bits=[h>>i&1 for i in range(t)]; w,b=lift(bits)
        assert all((w>>u&1)==bit for u,bit in zip(U,bits))
        assert all(sum(w>>v&1 for v in c)==1 for c in cs)
        assert b==int(h==1);vals.append(b);checks+=1
    if t<=10:
        z=anf(vals,t);assert sum(z)==1<<(t-1) and z[-1]==1
    rows.append(dict(t=t,n=n,N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),histories=len(vals),anf_terms=(sum(z) if t<=10 else None)))
print(json.dumps(dict(base_support=sorted(S),base_enumerated=18564,checks=checks,rows=rows),indent=2))

def pair_product(m):
    n=36*m; cs=[[v+18*g for v in c] for g in range(2*m) for c in C]
    def splice(g,i,x,h,j,y):
        k=18*g+i;l=18*h+j;a=18*g+x;b=18*h+y
        cs[k][cs[k].index(a)]=b;cs[l][cs[l].index(b)]=a
    for i in range(m):
        splice(2*i,11,12,2*i+1,0,0)
        if i: splice(2*i-1,1,2,2*i+1,5,6)
    U=[24]+[36*i+j for i in range(m) for j in [0,6]]
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((v,n+i) for i,c in enumerate(cs) for v in c)
    assert len(cs)==n and all(len(set(c))==3 for c in cs) and all(d==3 for _,d in G.degree())
    assert nx.is_connected(G) and nx.check_planarity(G)[0]
    raw=json.dumps({'n':n,'clauses':cs,'universals':U},separators=(',',':')).encode()
    return n,cs,U,raw

def pair_lift(bits):
    b=bits[0];w=0
    for i in range((len(bits)-1)//2):
        u,v=bits[2*i+1:2*i+3];s=D[u,v];a=s>>12&1
        assert a==1-(u^v)
        r=D[a,b];b=r>>2&1
        w|=s<<(36*i);w|=r<<(36*i+18)
    return w,b

checks2=0;rows2=[]
for m in [1,2,3,4,5,8,16,32]:
    t=2*m+1;n,cs,U,raw=pair_product(m);vals=[]
    histories=range(1<<t) if m<=5 else [rng.getrandbits(t) for _ in range(256)]
    for h in histories:
        bits=[h>>i&1 for i in range(t)];w,b=pair_lift(bits)
        assert all((w>>u&1)==bit for u,bit in zip(U,bits))
        assert all(sum(w>>v&1 for v in c)==1 for c in cs)
        assert b==bits[0]*int(all(bits[i]!=bits[i+1] for i in range(1,t,2)));vals.append(b);checks2+=1
    if m<=5:
        z=anf(vals,t);assert sum(z)==1<<m and max(i.bit_count() for i,a in enumerate(z) if a)==m+1
    rows2.append(dict(m=m,t=t,n=n,N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest(),histories=len(vals),anf_terms=(sum(z) if m<=5 else None)))
print(json.dumps(dict(pair_checks=checks2,rows=rows2),indent=2))
