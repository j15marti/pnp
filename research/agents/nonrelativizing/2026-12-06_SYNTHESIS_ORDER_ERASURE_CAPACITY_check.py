from collections import Counter
from math import log2
from random import Random

rng=Random(49)
checks=Counter()

def grid(n):
    N=n*n
    e=[(i*n+j,i*n+j+1) for i in range(n) for j in range(n-1)]+[(i*n+j,(i+1)*n+j) for i in range(n-1) for j in range(n)]
    adj=[0]*N
    for u,v in e:
        adj[u]|=1<<v; adj[v]|=1<<u
    return e,adj

def entropy(c):
    s=sum(c.values());return sum(-v/s*log2(v/s) for v in c.values())

def rank2(rows):
    piv={}
    for v in rows:
        while v:
            j=v.bit_length()-1
            if j not in piv: piv[j]=v;break
            v^=piv[j]
    return len(piv)

for n in (2,3,4):
    N=n*n; full=(1<<N)-1; e,adj=grid(n)
    ind=[x for x in range(1<<N) if all(not ((x>>u)&1 and (x>>v)&1) for u,v in e)]
    cuts=[a for a in range(1<<N) if N<=3*a.bit_count()<=2*N] if n<=3 else list({sum(1<<i for i in rng.sample(range(N),rng.randint(6,10))) for _ in range(700)})
    for a in cuts:
        b=full^a
        cross=[(u,v) if a>>u&1 else (v,u) for u,v in e if ((a>>u)^(a>>v))&1]
        assert 3*len(cross)>=n; checks['balanced cut']+=1
        rem=cross[:]; matching=[]
        while rem:
            u,v=rem.pop(); matching.append((u,v)); banned=adj[u]|adj[v]|(1<<u)|(1<<v)
            rem=[(p,q) for p,q in rem if not (banned & ((1<<p)|(1<<q)))]
        m=len(matching); assert 40*m>=len(cross); checks['induced matching']+=1
        rows=[sum((int((i&j)==0)<<j) for j in range(1<<m)) for i in range(1<<m)]
        mask=(1<<(1<<m))-1
        assert rank2(rows)==1<<m and rank2([row^mask for row in rows])>=(1<<m)-1; checks['rank']+=1
        endpoints=sum((1<<u)|(1<<v) for u,v in matching)
        outside=full^endpoints
        active_masks=[(adj[u]|adj[v])&outside for u,v in matching]
        states=Counter(); conditioned={}; active_total=0; active_each=[0]*m
        for x in ind:
            prefix=x&a; forbidden=0
            for i in range(N):
                if prefix>>i&1: forbidden|=adj[i]&b
            states[forbidden]+=1
            o=x&outside
            conditioned.setdefault(o,Counter())[forbidden]+=1
            for j,maskj in enumerate(active_masks):
                if not (x&maskj): active_total+=1;active_each[j]+=1
        Hcond=sum(sum(c.values())/len(ind)*entropy(c) for c in conditioned.values())
        h=-1/3*log2(1/3)-2/3*log2(2/3)
        assert entropy(states)+1e-10>=Hcond>=h*active_total/len(ind)-1e-10; checks['conditional entropy']+=1
        for a_count,maskj in zip(active_each,active_masks):
            assert a_count*(1<<maskj.bit_count())>=len(ind); checks['clearing injection']+=1
print(dict(checks));print('Total',sum(checks.values()),'assertion groups; 0 failures')
rect_checks=0
for m in range(1,4):
    subsets=range(1,1<<(1<<m))
    masks=[0]*(1<<(1<<m))
    for s in subsets:
        j=(s&-s).bit_length()-1
        masks[s]=masks[s&(s-1)]|j
    for a in subsets:
        for b in subsets:
            if masks[a]&masks[b]==0:
                assert a.bit_count()*b.bit_count()<=1<<m
                rect_checks+=1
print('Accepting rectangle controls:',rect_checks)
