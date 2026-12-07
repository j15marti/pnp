from itertools import product
from random import Random
rng=Random(49)
def q(v,m):
    mask=(1<<m)-1
    return ((v&mask)&((v>>m)&mask)).bit_count()%2 ^ ((v>>(2*m))&1)
def spans(rows):
    S={0}
    for r in rows:S |= {x^r for x in S}
    return frozenset(S)
flat_checks=cover_checks=block_checks=0
for m in (1,2,3):
    n=2*m+1; M=1<<n
    if m<=2:
        spaces={frozenset({0})}; todo=list(spaces)
        for S in todo:
            for v in range(1,M):
                if v not in S:
                    T=S|frozenset(x^v for x in S)
                    if T not in spaces:spaces.add(T);todo.append(T)
    else:spaces={spans([rng.randrange(M) for _ in range(rng.randrange(n+1))]) for _ in range(1500)}
    for S in spaces:
        for b in range(M):
            vals={q(x^b,m) for x in S}
            if len(vals)==1:assert len(S)<=1<<m
            flat_checks+=1
for m in range(1,7):
    for x,y,z in product(range(1<<m),range(1<<m),range(2)):
        rejects=sum(x==s and z!=((s&y).bit_count()%2) for s in range(1<<m))
        assert rejects==q(x|(y<<m)|(z<<(2*m)),m)
        cover_checks+=1
    for a in range(min(m,4)):
        blocks=[list(range(i*m//(a+1),(i+1)*m//(a+1))) for i in range(a+1)]
        for x,y,z in product(range(1<<m),range(1<<m),range(2)):
            p=[sum(((x>>i)&1)*((y>>i)&1) for i in b)%2 for b in blocks]
            valid=0
            for t in product(range(2),repeat=a):
                valid+=int(list(t)==p[:-1] and (z^(sum(t)%2))==p[-1])
            assert valid==int(q(x|(y<<m)|(z<<(2*m)),m)==0)
            block_checks+=1
print(dict(flat_checks=flat_checks,cover_checks=cover_checks,block_checks=block_checks,total=flat_checks+cover_checks+block_checks))
