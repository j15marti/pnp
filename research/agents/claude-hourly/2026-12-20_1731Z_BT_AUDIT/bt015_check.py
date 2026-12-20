# Independent check of BT015 per-class pair bound: a class of s vertices split into two
# relative colors (a, s-a); forced pairs form a bipartite graph across the split with max degree 4.
# Max edges E(s) = max_a min(a(s-a), 4*min(a,s-a)). Claim: E(s) <= min(floor(s^2/4), 2s) <= 16(s-1)/7,
# equality in the last step only at s=8.
from fractions import Fraction as F
worst=F(0); eq=[]
for s in range(2,2001):
    E=max(min(a*(s-a),4*min(a,s-a)) for a in range(0,s+1))
    B=min(s*s//4,2*s)
    assert E<=B, s
    r=F(E,s-1); assert r<=F(16,7), s
    if r==F(16,7): eq.append(s)
    worst=max(worst,r)
print("max E(s)/(s-1) =",worst,"attained at s =",eq)
# exhaustive tiny check: for s<=8 enumerate all bipartite graphs across best split with maxdeg<=4
import itertools
for s in range(2,9):
    best=0
    for a in range(1,s):
        L=range(a); R=range(a,s); edges=[(u,v) for u in L for v in R]
        if len(edges)>16: # use flow-free bound: degree-capped bipartite max = min(|E|, 4*min(a,b)) (b-matching on complete bipartite)
            best=max(best,min(len(edges),4*min(a,s-a))); continue
        for k in range(len(edges),-1,-1):
            ok=False
            for sub in itertools.combinations(edges,k):
                deg=[0]*s
                for u,v in sub: deg[u]+=1; deg[v]+=1
                if max(deg)<=4: ok=True;break
            if ok: best=max(best,k);break
    print(s,best,min(s*s//4,2*s))
