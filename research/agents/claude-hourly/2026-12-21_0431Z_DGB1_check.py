# DGB-1 checker: universal occupancy-switched GJ embedding F_n.
# For n=3 variables, slots = all 8 sign patterns on (x1,x2,x3). For every phi subset of slots,
# completion (x<=a, o_v + sum x_e = 1 at every vertex) exists iff phi satisfiable.
import itertools, sys
def build(n, slots):
    K=len(slots); F=[]
    for i in range(n):
        for j in range(K):
            F.append((('nt',i,j),('a',i,j),('b',i,j)))            # T^t: uses negative tip
            F.append((('pt',i,j),('a',i,(j+1)%K),('b',i,j)))      # T^f: uses positive tip
    for j,cl in enumerate(slots):
        for (i,s) in cl:
            F.append(((('pt' if s else 'nt'),i,j),('s1',j),('s2',j)))
    G=K*n
    for k in range(G):
        for i in range(n):
            for j in range(K):
                F.append((('pt',i,j),('g1',k),('g2',k))); F.append((('nt',i,j),('g1',k),('g2',k)))
    return F,G
def exact_cover(F, occupied):
    verts=set(v for e in F for v in e)
    free=verts-occupied
    inc={v:[e for e in F if v in e and not (set(e)&occupied)] for v in free}
    covered=set()
    def rec():
        unc=[v for v in free if v not in covered]
        if not unc: return True
        v=min(unc,key=lambda u:sum(1 for e in inc[u] if not (set(e)&covered)))
        for e in inc[v]:
            if set(e)&covered: continue
            covered.update(e)
            if rec(): return True
            covered.difference_update(e)
        return False
    return rec()
n=3; slots=[tuple((i,s) for i,s in enumerate(p)) for p in itertools.product([0,1],repeat=3)]
F,G=build(n,slots); K=len(slots)
deg={}
for e in F:
    for v in e: deg[v]=deg.get(v,0)+1
print("h=|F|=",len(F),"max degree",max(deg.values()))
fails=0; tested=0
for mask in range(1<<K):
    phi=[j for j in range(K) if mask>>j&1]
    occ=set()
    for j in range(K):
        if j not in phi: occ|={('s1',j),('s2',j)}
    for k in range(len(phi)): occ|={('g1',k),('g2',k)}
    sat=any(all(any(asg[i]==s for (i,s) in slots[j]) for j in phi) for asg in itertools.product([0,1],repeat=n))
    ok=exact_cover(F,occ); tested+=1
    if ok!=sat: fails+=1; print("FAIL",phi,sat,ok)
print("formulas tested",tested,"failures",fails)
# Control 2: slots = all 2-literal clauses on distinct variable pairs (12 slots); 600 random phi (seeded).
import random; random.seed(20261221)
slots2=[((i,s),(k,t)) for i in range(3) for k in range(i+1,3) for s in (0,1) for t in (0,1)]
F2,_=build(3,slots2); K2=len(slots2); f2=0; ns=nu=0
for _ in range(600):
    phi=[j for j in range(K2) if random.random()<0.5]
    occ=set()
    for j in range(K2):
        if j not in phi: occ|={('s1',j),('s2',j)}
    for k in range(len(phi)): occ|={('g1',k),('g2',k)}
    sat=any(all(any(asg[i]==s for (i,s) in slots2[j]) for j in phi) for asg in itertools.product([0,1],repeat=3))
    ns+=sat; nu+=not sat
    if exact_cover(F2,occ)!=sat: f2+=1
print("control2 |F|=",len(F2),"SAT",ns,"UNSAT",nu,"failures",f2)
