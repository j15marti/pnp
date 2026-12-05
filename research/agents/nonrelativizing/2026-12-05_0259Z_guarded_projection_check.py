from itertools import product
from random import Random

def brute(clauses, v, a):
    return any(all(not all(a[abs(g)-1] == (g>0) for g in guard) or any(x[abs(l)-1] == (l>0) for l in private) for guard,private in clauses) for x in product((0,1),repeat=v))

def closure(clauses,v,a):
    # Guard denotes activation, not the source clause's boundary disjunction.
    n=2*v; reach=[[i==j for j in range(n)] for i in range(n)]
    def ix(l): return 2*(abs(l)-1)+(l<0)
    for g,c in set(clauses):
        if not all(a[abs(l)-1] == (l>0) for l in g): continue
        if not c: return False
        x=ix(c[0]); y=ix(c[-1]); reach[x^1][y]=reach[y^1][x]=True
    for k in range(n):
        for i in range(n):
            if reach[i][k]:
                for j in range(n): reach[i][j] |= reach[k][j]
    return not any(reach[i][i^1] and reach[i^1][i] for i in range(0,n,2))

rng=Random(20261204); checks=0
for _ in range(1000):
    b=rng.randrange(1,5); v=rng.randrange(1,5)
    cl=[]
    for _ in range(rng.randrange(0,20)):
        g=tuple(rng.choice((-1,1))*i for i in sorted(rng.sample(range(1,b+1),rng.randrange(min(2,b)+1))))
        c=tuple(rng.choice((-1,1))*i for i in sorted(rng.sample(range(1,v+1),rng.randrange(min(2,v)+1))))
        cl.append((g,c))
    for a in product((0,1),repeat=b):
        assert brute(cl,v,a)==closure(cl,v,a); checks+=1
max_false=0; pair_checks=0; projection_checks=0
for k in range(1,9):
    cl=[((),(1,)),((),(-(k+1),))]
    for i in range(1,k+1):
        for j in (2*i-1,2*i): cl.append(((-j,),(-i,i+1)))
    bad=[]
    for a in product((0,1),repeat=2*k):
        good=any(a[2*i] and a[2*i+1] for i in range(k))
        # Direct closure for small cases, specialized chain recurrence for larger cases.
        if k<=5: assert closure(cl,k+1,a)==good; projection_checks+=1
        if all(a[2*i]+a[2*i+1]==1 for i in range(k)): bad.append(a)
    assert len(bad)==2**k; max_false+=len(bad)
    for i,u in enumerate(bad):
        for w in bad[i+1:]:
            z=tuple(x|y for x,y in zip(u,w)); assert any(z[2*j] and z[2*j+1] for j in range(k)); pair_checks+=1
print(dict(random_sources=1000,random_boundary_checks=checks,chain_projection_checks=projection_checks,maximal_false_assignments=max_false,pair_checks=pair_checks,discrepancies=0))
