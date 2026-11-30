"""Standalone exact finite certificate for BAL-NEAR phase obstruction.
Run with Python 3. No third-party dependencies. Full original lifts in projected.py.
"""
from itertools import product
from collections import Counter

B = (0, 1)
def local_tables():
    S = [(1,-4,5),(2,-5,6),(3,4,-6),(4,5,6),(-4,-5,-6)]
    P = [(1,4,-5),(2,5,6),(3,-4,6),(4,-5,-6),(-4,5,-6)]
    for a in product(B, repeat=3):
        for F, expected in ((S,6-sum(a)),(P,3-sum(a)+3*(a[0] and (a[1] or a[2])))):
            z=min(sum((0,2,1,0)[sum(x[abs(l)-1]^(l<0) for l in C)] for C in F) for x in (a+b for b in product(B,repeat=3)))
            assert z==expected

def changes(seq):
    return sum(a!=b for a,b in zip(seq,seq[1:]+seq[:1]))

def cycle_dp(cost):
    best=10**9
    for start in B:
        dp={start:cost[0][start]}
        for c in cost[1:]:
            dp={v:min(w+(u!=v)+c[v] for u,w in dp.items()) for v in B}
        best=min(best,min(w+(v!=start) for v,w in dp.items()))
    return best

def verify(extra,sat):
    F=[tuple(-v if k>>(v-1)&1 else v for v in (1,2,3)) for k in range(8)]
    if sat:F[7]=F[0]
    for j in range(extra):F.append((1,4+2*j,5+2*j))
    n=3+2*extra;s,p,q=n+1,n+2,n+3
    G=[];t=q
    for a,b,c in F:
        for _ in B:
            t+=1;G.extend([(s,a,t),(-t,b,c)])
    G.extend([(-s,u,v) for u in (p,-p) for v in (q,-q)])
    C=[];occ=Counter()
    for row in G:
        z=[]
        for l in row:
            v=abs(l);z.append((v,(occ[v]%2)^(l<0)));occ[v]+=1
        C.append(z)
    assert all(v%2==0 for v in occ.values())
    best=10**9;checks=0
    for phase in product(B,repeat=5):
        x=dict(zip((1,2,3,p,q),phase));x.update((v,0) for v in range(4,n+1))
        truth=lambda l:x[l[0]]^l[1]
        req=[];cost=[]
        for i in range(2*len(F)):
            a,b=C[2*i],C[2*i+1];danger=truth(a[1])==0 and truth(b[1])!=truth(b[2])
            if i<16 and danger:req.append(1^a[0][1])
            cost.append(tuple(2*int(danger and (z^a[0][1])==0) for z in B))
        tail=[]
        for a in C[-4:]:
            danger=truth(a[1])!=truth(a[2])
            if danger:tail.append(1^a[0][1])
            cost.append(tuple(2*int(danger and (z^a[0][1])==0) for z in B))
        assert changes(req)>=2 and len(tail)==2 and changes(tail)==2 and changes(req+tail)>=4
        best=min(best,cycle_dp(cost));checks+=1
    assert best==4
    return len(G),23*len(G)//2-2,checks

if __name__=='__main__':
    local_tables()
    for e in (0,4,16,64,256):
        for sat in (False,True):print(e,sat,verify(e,sat))
