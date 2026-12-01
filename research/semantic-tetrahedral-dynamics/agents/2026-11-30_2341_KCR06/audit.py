"""KCR06: native independent ternary support, exact chart obstruction and causal escape.
Python 3 + networkx. Source encoding ASCII JSON with sorted clause rows.
"""
import itertools as it, json, hashlib, random, math
import networkx as nx
BASE=[(0,1,11),(0,1,2),(1,2,3),(2,3,4),(3,4,11),(5,6,16),(5,7,9),(6,7,8),(7,8,9),(6,8,10),(4,9,10),(10,11,12),(12,13,17),(12,13,14),(13,14,15),(14,15,16),(15,16,17),(0,5,17)]

def check(C):
    n=len(C); G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+i) for i,c in enumerate(C) for x in c)
    assert all(len(set(c))==3 for c in C) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]

def covers(C):
    n=len(C); masks=[0]*n
    for i,c in enumerate(C):
        for v in c:masks[v]|=1<<i
    calls=0;out=[]
    def rec(rem,sel):
        nonlocal calls
        calls+=1
        if not rem:out.append(frozenset(sel));return
        best=None;z=rem
        while z:
            bit=z&-z;z-=bit;i=bit.bit_length()-1
            cand=[v for v in C[i] if masks[v]&rem==masks[v]]
            if not cand:return
            if best is None or len(cand)<len(best):best=cand
            if len(best)==1:break
        for v in best:rec(rem^masks[v],sel+[v])
    rec((1<<n)-1,[]);return out,calls

def backbone(delta):
    sizes=[4]*(4-delta)+[8]+[4]*(4+delta)+[8];off=[0]
    for n in sizes:off.append(off[-1]+n)
    C=[]
    for j,n in enumerate(sizes):
        for i in range(n):
            v=off[(j-1)%len(sizes)]+1 if i==0 else off[(j+1)%len(sizes)] if i==1 else off[j]+i
            C.append([v,off[j]+(i+1)%n,off[j]+(i-1)%n])
    return C

def build(m,delta):
    C=backbone(delta)+[[48+18*j+x for x in row] for j in range(m) for row in BASE]
    def splice(i,x,j,y):
        C[i][C[i].index(x)]=y;C[j][C[j].index(y)]=x
    for j in range(m):
        a=48+18*j
        if j==0:splice(1,2,a+1,a+2)
        else:splice(a-18+2,a-18+2,a+1,a+2)
    C=[sorted(c) for c in C];check(C)
    raw=json.dumps({'n':len(C),'clauses':C},separators=(',',':')).encode()
    return C,8*len(raw),hashlib.sha256(raw).hexdigest()

def maj(a,b,c):return (a&b)|(a&c)|(b&c)
def xor(a,b,c):return a^b^c

def game(S,order,qs):
    def rec(S,i):
        if not S:return False
        if i==len(order):return True
        v=order[i];a=rec([s for s in S if v not in s],i+1);b=rec([s for s in S if v in s],i+1)
        return (a or b) if qs[i]=='E' else (a and b)
    return rec(S,0)

def factor_game(S,order,qs):
    for T in S:
        # T is (owned coordinate set, local exact solution list).
        V,R=T;inds=[i for i,v in enumerate(order) if v in V]
        if not game(R,[order[i] for i in inds],[qs[i] for i in inds]):return False
    return True

def run():
    rng=random.Random(20261130);check(BASE)
    base=[frozenset(s) for s in it.combinations(range(18),6) if all(sum(v in s for v in c)==1 for c in BASE)]
    assert len(base)==4;local=[s for s in base if 2 not in s];assert len(local)==3 and {tuple(v for v in BASE[5] if v in s) for s in local}=={(5,),(6,),(16,)}
    for a,b in it.combinations(local,2):
        assert maj(a,a,b)==a and xor(a,a,b)==b
    assert maj(*local) not in local and xor(*local) not in local
    # Every subset of the three local states is bijunctive/affine iff it has <=2 states (empty allowed).
    for mask in range(8):
        T=[s for i,s in enumerate(local) if mask>>i&1]
        for op in (maj,xor):assert all(op(*t) in T for t in it.product(T,repeat=3))==(len(T)<=2)
    for delta in (0,1):check(backbone(delta))
    B0,c0=covers(backbone(0));B1,c1=covers(backbone(1));assert len(B0)==1 and not B1 and 2 not in B0[0]
    rows=[];game_checks=0;true_games=0;source_checks=0;pair_checks=0
    for m in (1,2,3,4,6,8,16,32,64):
        for delta in (0,1):
            C,N,h=build(m,delta);num=0 if delta else 3**m
            count=None;calls=None
            if m<=6:
                X,calls=covers(C);count=len(X);assert count==num
                if not delta:
                    actual=set(X);expected=set()
                    for choices in it.product(local,repeat=m):
                        s=frozenset(B0[0]|frozenset(48+18*j+v for j,T in enumerate(choices) for v in T));expected.add(s)
                    assert actual==expected
            if not delta:
                local_sets=[(set(range(48)),B0)]+[(set(range(48+18*j,48+18*(j+1))),[frozenset(48+18*j+v for v in T) for T in local]) for j in range(m)]
                for _ in range(32):
                    choices=[rng.choice(T) for _,T in local_sets];s=frozenset().union(*choices);assert all(sum(v in s for v in c)==1 for c in C);source_checks+=1
                if m<=4:
                    for _ in range(100):
                        order=rng.sample(range(len(C)),rng.randint(1, min(10,len(C))));qs=[rng.choice('EA') for v in order]
                        a=game(X,order,qs);b=factor_game(local_sets,order,qs);assert a==b;game_checks+=1;true_games+=a
            rows.append(dict(m=m,n=len(C),N=N,sha256=h,SAT=not delta,theorem_count=num,independent_count=count,exact_cover_calls=calls,chart_floor=(3**m+2**m-1)//2**m if not delta else 0))
    # Validate pair-of-options product chart of maximal size and coverage capacity.
    for m in range(1,7):
        R=set(it.product(range(3),repeat=m));U=set()
        for omissions in it.product(range(3),repeat=m):
            B=set(it.product(*[[v for v in range(3) if v!=o] for o in omissions]));assert len(B)==2**m and B<=R;U|=B;pair_checks+=1
        assert U==R
    return dict(base_covers=[sorted(s) for s in base],leaf_covers=[sorted(s) for s in local],backbone_witness=sorted(B0[0]),backbone_calls=[c0,c1],native_reconstruction_checks=source_checks,causal_game_checks=game_checks,true_games=true_games,product_chart_checks=pair_checks,instances=rows,discrepancies=0)
if __name__=='__main__':print(json.dumps(run(),indent=2))
