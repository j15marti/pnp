from itertools import combinations, product
from collections import deque
import random

def sat(v, clauses):
    return any(all(any(a[abs(x)-1] == (x>0) for x in c) for c in clauses) for a in product((False,True),repeat=v))

def witness(v, clauses):
    G={x:[] for x in range(-v,v+1) if x}
    for j,c in enumerate(clauses):
        if not c: return ('empty',j)
        u,w=(c[0],c[-1]); G[-u].append((w,j)); G[-w].append((u,j))
    def path(a,b):
        q=deque([a]); prev={a:None}
        while q:
            x=q.popleft()
            if x==b:
                p=[]
                while prev[x] is not None:
                    y,j=prev[x]; p.append((y,x,j)); x=y
                return p[::-1]
            for y,j in G[x]:
                if y not in prev: prev[y]=(x,j); q.append(y)
        return None
    for x in range(1,v+1):
        p,q=path(x,-x),path(-x,x)
        if p is not None and q is not None:return ('paths',x,p,q)
    return None

def valid(v,clauses,w):
    if w is None:return False
    if w[0]=='empty':return 0<=w[1]<len(clauses) and not clauses[w[1]]
    _,x,p,q=w
    if not 1<=x<=v:return False
    for path,a,b in [(p,x,-x),(q,-x,x)]:
        if len(path)>2*v-1:return False
        for u,z,j in path:
            if a!=u or not 0<=j<len(clauses) or not clauses[j]:return False
            c=clauses[j]; l,r=c[0],c[-1]
            if (u,z) not in ((-l,r),(-r,l)):return False
            a=z
        if a!=b:return False
    return True

def check(v,cs):
    w=witness(v,cs); expected=not sat(v,cs)
    assert valid(v,cs,w)==expected
    assert (w is not None)==expected
    return expected

count=unsat=0
for v in range(3):
    lits=[x for x in range(-v,v+1) if x]
    universe=[()]+[(x,) for x in lits]+[(x,y) for x,y in combinations(lits,2) if x!=-y]
    for flags in product((False,True),repeat=len(universe)):
        cs=[c for c,f in zip(universe,flags) if f]
        unsat+=check(v,cs);count+=1
rng=random.Random(20261204)
random_count=0
for _ in range(500):
    v=rng.randrange(0,7); lits=[x for x in range(-v,v+1) if x]
    cs=[tuple(rng.choice(lits) for _ in range(rng.randrange(3))) if lits else () for _ in range(rng.randrange(20))]
    check(v,cs);random_count+=1
# Shared global assignment: each row is a list of residual components.
boundary_count=0
for _ in range(300):
    v=rng.randrange(1,5); g=rng.randrange(4); cnum=rng.randrange(1,5)
    rows=[]
    for a in product((False,True),repeat=g):
        components=[]
        for c in range(cnum):
            lits=[x for x in range(-v,v+1) if x]
            components.append([tuple(rng.choice(lits) for _ in range(rng.randrange(3))) for _ in range(rng.randrange(8))])
        rows.append(components)
    truth=any(all(sat(v,cs) for cs in row) for row in rows)
    audit=any(not any(valid(v,cs,witness(v,cs)) for cs in row) for row in rows)
    assert truth==audit
    boundary_count+=1
print(dict(exhaustive=count,unsat=unsat,random=random_count,boundary=boundary_count,discrepancies=0))
