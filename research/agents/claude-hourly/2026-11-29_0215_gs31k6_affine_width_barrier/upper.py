import sys, json
from collections import deque
# Upper bound on kappa: find a contradictory cycle in the ">=2-of-3" implication graph
# (edges  ~li -> lj  for each pair of literals of a clause) of minimum CLAUSE-SPAN.
# Any such cycle certifies a non-doubly-satisfiable subformula; its clause set G' has
# aff(Sol(G')) != full, so kappa <= |Vars(G')|.
def read(p):
    L=open(p).read().rstrip('\n').split('\n'); n=int(L[0].split()[2])
    return n,[tuple(int(t) for t in l.split()[:-1]) for l in L[1:]]
def run(path):
    n,cls=read(path)
    adj={}
    for ci,c in enumerate(cls):
        for a in c:
            for b in c:
                if a!=b: adj.setdefault(-a,[]).append((b,ci))
    def bfs(src,dst):
        prev={src:None}; q=deque([src])
        while q:
            u=q.popleft()
            for v,ci in adj.get(u,[]):
                if v not in prev:
                    prev[v]=(u,ci); q.append(v)
                    if v==dst:
                        path=[]; x=v
                        while prev[x] is not None:
                            u2,c2=prev[x]; path.append(c2); x=u2
                        return path[::-1]
        return None
    best=None
    for v in range(1,n+1):
        for x in (v,-v):
            p1=bfs(x,-x)
            if p1 is None: continue
            p2=bfs(-x,x)
            if p2 is None: continue
            G=set(p1)|set(p2)
            span=set()
            for ci in G: span|=set(abs(l) for l in cls[ci])
            cand=(len(span),len(G),sorted(span),x,len(p1),len(p2))
            if best is None or cand[0]<best[0]: best=cand
    if best is None: return dict(instance=path,n=n,m=len(cls),contradictory_cycle=None)
    return dict(instance=path,n=n,m=len(cls),kappa_upper_bound=best[0],cycle_clauses=best[1],
                leg_lengths=[best[4],best[5]],pivot_literal=best[3],span_vars=best[2])
for p in sys.argv[1:]:
    print(json.dumps(run(p)))
