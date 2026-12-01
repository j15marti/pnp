import itertools as it, random, json, hashlib, math
import networkx as nx
BASE=[(0,1,11),(0,1,2),(1,2,3),(2,3,4),(3,4,11),(5,6,16),(5,7,9),(6,7,8),(7,8,9),(6,8,10),(4,9,10),(10,11,12),(12,13,17),(12,13,14),(13,14,15),(14,15,16),(15,16,17),(0,5,17)]
TABLE={(0,0):{1,4,5,8,12,15},(0,1):{2,6,9,11,14,17},(1,0):{0,3,7,10,13,16},(1,1):{0,3,6,9,12,15}}
def basecheck():
    covers=[]
    for s in it.combinations(range(18),6):
        s=set(s)
        if all(sum(x in s for x in c)==1 for c in BASE):covers.append(s)
    assert len(covers)==4 and {(int(0 in s),int(6 in s)):s for s in covers}==TABLE
    for (a,b),s in TABLE.items():
        assert (2 in s)==((1-a)*b) and (12 in s)==(1-(a^b))
def build(m):
    clauses=[[18*g+x for x in c] for g in range(2*m) for c in BASE]
    def splice(a,x,c,b,y,d):
        i,j=18*a+c,18*b+d; v,w=18*a+x,18*b+y
        assert v in clauses[i] and w in clauses[j]
        clauses[i][clauses[i].index(v)]=w; clauses[j][clauses[j].index(w)]=v
    for i in range(m):
        splice(2*i,12,11,2*i+1,0,0)
        if i:splice(2*i-1,2,1,2*i+1,6,5)
    n=36*m; guards=[24]+[18*(2*i)+j for i in range(m) for j in (0,6)]+[18*(2*m-1)+2]
    assert len(set(guards))==2*m+2
    G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+i) for i,c in enumerate(clauses) for x in c)
    assert all(len(set(c))==3 for c in clauses) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.is_bipartite(G) and nx.check_planarity(G)[0]
    assert len({frozenset(G.neighbors(v)) for v in range(n)})==n
    assert len({frozenset(G.neighbors(v)) for v in range(n,2*n)})==n
    source=json.dumps({'n':n,'clauses':clauses,'guards':guards},separators=(',',':')).encode()
    return clauses,guards,len(source)*8,hashlib.sha256(source).hexdigest()
def f(x):
    return x[0] and all(x[i]^x[i+1] for i in range(1,len(x)-1,2))
def ext(x):
    carry=x[0]; s=set()
    for i in range((len(x)-1)//2):
        a,b=x[2*i+1:2*i+3]; leaf=TABLE[a,b]; z=int(12 in leaf); mul=TABLE[z,carry]
        s.update(36*i+j for j in leaf); s.update(36*i+18+j for j in mul);carry=int(2 in mul)
    return s,carry
def brute(order,qs):
    vals=[0]*len(order)
    def rec(i):
        if i==len(order):return vals[-1]==f(vals[:-1])
        k=order[i];vals[k]=0;a=rec(i+1);vals[k]=1;b=rec(i+1)
        return (a or b) if qs[i]=='E' else (a and b)
    return rec(0)
def dp(order,qs):
    n=len(order);pos={x:i for i,x in enumerate(order)};seq=[]
    for i,x in enumerate(order):
        if x==n-1:seq.append(('Y',qs[i]))
        elif x==0:seq.append(('A',qs[i]))
        else:
            other=x+1 if x%2 else x-1
            if pos[other]<i:seq.append(('A',qs[i]))
    states=list(it.product((0,1),(-1,0,1)));T={(a,y):a==y for a,y in states}
    for typ,q in reversed(seq):
        nxt={}
        for a,y in states:
            z=[T[(a&b,y) if typ=='A' else (a,b)] for b in (0,1)]
            nxt[a,y]=any(z) if q=='E' else all(z)
        T=nxt
    return T[1,-1]
def run():
    basecheck();r=random.Random(20261201); checks=0; isolated=0; games=0; summaries=[]
    for m in (1,2,3,4,8,16,32):
        C,G,N,h=build(m); n=2*m+1
        hist=list(it.product((0,1),repeat=n)) if m<=4 else [tuple(r.randrange(2) for _ in range(n)) for _ in range(256)]
        for x in hist:
            s,y=ext(x);assert y==f(x) and all(sum(v in s for v in c)==1 for c in C) and tuple(int(v in s) for v in G)==x+(y,); checks+=1
            if y:
                bad=x+(0,)
                for k in range(n+1):
                    z=list(bad);z[k]^=1;assert z[-1]==f(z[:-1])
                isolated+=1
        if m<=4:
            # affine-hull basis: zero, each unit input, then one accepted history.
            assert not f([0]*n) and all(not f([int(i==j) for i in range(n)]) for j in range(n))
            assert f([1]+[0,1]*m)
        summaries.append({'m':m,'native_variables':36*m,'matrix_guard_descriptor_bits':N,'sha256':h,'tested_histories':len(hist),'theorem_isolated_holes':2**m})
    # all permutations and quantifier patterns for m=1, random prefixes for m=2..4
    for order in it.permutations(range(4)):
        for qs in it.product('EA',repeat=4):assert brute(order,qs)==dp(order,qs);games+=1
    for m in (2,3,4):
        n=2*m+2
        for _ in range(600):
            order=list(range(n));r.shuffle(order);qs=[r.choice('EA') for _ in order];assert brute(order,qs)==dp(order,qs);games+=1
    return {'seed':20261201,'base_fixed_weight_assignments':math.comb(18,6),'native_extension_checks':checks,'isolated_holes_checked':isolated,'quantified_prefix_checks':games,'discrepancies':0,'instances':summaries}
if __name__=='__main__':print(json.dumps(run(),indent=2))
