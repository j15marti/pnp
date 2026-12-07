from itertools import product
from random import Random
L,M,T,E,D,LP,LN,HP,HN=range(9)
clauses=[('+',M,L,D),('+',D,M,L),('+',T,M,E),('+',E,T,M),('-',D,T,E),('-',LP,T,L),('-',LN,T,L),('+',HP,L,T),('+',HN,L,T),('+',M,LP,LN),('-',L,LP,LN),('-',M,HP,HN),('+',T,HP,HN),('+',HP,LN,T),('+',HN,LP,T)]
def ok(v,c):
    s,a,b,d=c
    return (v[a]>v[b] or v[a]>v[d]) if s=='+' else (v[a]<v[b] or v[a]<v[d])
def lift(bit,k):
    if k==3: return (1,2,3,3,2,1 if bit else 2,2 if bit else 1,3 if bit else 2,2 if bit else 3)
    return (1,3,4,4,2,1 if bit else 2,2 if bit else 1,4 if bit else 3,3 if bit else 4)
assert all(len(set(c[1:]))==3 for c in clauses)
for k in (2,3):
    feasible=[v for v in product(range(1,k+1),repeat=9) if all(ok(v,c) for c in clauses)]
    assert set(feasible)==(set() if k==2 else {lift(0,3),lift(1,3)})
    print(k,k**9,len(feasible))
for k,bits,signs in product((3,4),product((0,1),repeat=3),product((0,1),repeat=3)):
    vals=[lift(x,k) for x in bits]
    assert all(all(ok(v,c) for c in clauses) for v in vals)
    h=vals[0][HP if signs[0] else HN]; lo=[vals[i][LP if signs[i] else LN] for i in (1,2)]
    assert (h>min(lo))==(k==4 or any(b==s for b,s in zip(bits,signs)))
print('128 signed clause cases passed')
rng=Random(49)
F=[s for s in product((0,1),repeat=3)]
for _ in range(5000):
    vals=[tuple(rng.randrange(1,4) for _ in range(9)) if rng.random()<.6 else lift(rng.randrange(2),3) for i in range(3)]
    bad=[not all(ok(v,c) for c in clauses) for v in vals]
    bits=[int(v[LP]==1) if not bad[i] else 0 for i,v in enumerate(vals)]
    local=sum(not ok(v,c) for v in vals for c in clauses)
    ext=sum(vals[0][HP if s[0] else HN]<=min(vals[1][LP if s[1] else LN],vals[2][LP if s[2] else LN]) for s in F)
    decoded=sum(not any(b==s for b,s in zip(bits,signs)) for signs in F)
    assert decoded<=ext+8*local
print('5000 rounded gap checks passed')
