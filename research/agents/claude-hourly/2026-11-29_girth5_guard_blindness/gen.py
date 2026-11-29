# Generate signed NAE-3SAT instances in the carrier chart: table t = B row on carriers
# (a,b,c,d_t) with signs (sa,sb,sc,0), d_t a fresh carrier. Balance (sum of literal bits = 2)
# with d free is exactly NAE(a^sa, b^sb, c^sc).
import random, json, sys
from collections import deque
def dist_le(adj, s, targets, R):
    seen={s:0}; q=deque([s])
    while q:
        u=q.popleft()
        if u in targets and u!=s: return True
        if seen[u]==R: continue
        for w in adj[u]:
            if w not in seen: seen[w]=seen[u]+1; q.append(w)
    return False
def gen(n, m, mode, seed):
    rnd=random.Random(seed); adj=[set() for _ in range(n)]; T=[]; tries=0
    while len(T)<m and tries<200000:
        tries+=1; a,b,c=rnd.sample(range(n),3)
        if mode=='girth5':   # pairwise primal distance >= 4  <=> no Berge cycle of length <= 4 through it
            if dist_le(adj,a,{b,c},3) or dist_le(adj,b,{c},3): continue
        elif mode=='linear': # only forbid sharing two vertices
            if b in adj[a] or c in adj[a] or c in adj[b]: continue
        T.append((a,b,c,rnd.randrange(2),rnd.randrange(2),rnd.randrange(2)))
        for x,y in ((a,b),(a,c),(b,c)): adj[x].add(y); adj[y].add(x)
    return T
if __name__=='__main__':
    out=[]
    spec=[(n,m,mode,s) for mode in ('girth5','linear','random') for (n,m) in ((60,12),(120,30),(240,70),(480,150)) for s in range(3)]
    for n,m,mode,s in spec:
        T=gen(n,m,mode,20261129+s)
        out.append({'n':n,'m':len(T),'mode':mode,'seed':20261129+s,'tables':T})
    json.dump(out,open('instances.json','w'))
    print(len(out),[ (o['mode'],o['n'],o['m']) for o in out][:24])
