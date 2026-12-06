from itertools import product
from fractions import Fraction
from math import prod
checks=mutations=cuts=0
for m in range(1,4):
    p=3
    bs=list(product(range(2),repeat=m))
    fs=list(product(range(p),repeat=m))
    for table in product(range(2),repeat=2**m):
        def f(u):
            return sum(v*prod(z if b else 1-z for z,b in zip(u,x))
                       for x,v in zip(bs,table))%p
        G={m:{u:f(u) for u in fs}}
        for i in range(m-1,-1,-1):
            G[i]={u:(G[i+1][u+(0,)]+G[i+1][u+(1,)])%p
                  for u in product(range(p),repeat=i)}
        def audit():
            return (all(G[m][u]==f(u) for u in fs)
                    and all(v==(G[i+1][u+(0,)]+G[i+1][u+(1,)])%p
                            for i in range(m) for u,v in G[i].items()))
        assert audit() and G[0][()]==sum(table)%p
        checks+=1
        for i in range(m+1):
            for u in G[i]:
                old=G[i][u]
                G[i][u]=(old+1)%p
                assert not audit()
                G[i][u]=old
                mutations+=1
for L in (2,4,8):
    tables=list(product(range(2),repeat=L))
    for x in tables:
        for y in tables:
            if x!=y:
                j=next(i for i in range(L) if x[i]!=y[i])
                assert x[j]!=y[j]
                cuts+=1
assert Fraction(1,2)**2 != Fraction(1,2)
print(dict(ladders=checks,one_entry_mutations=mutations,
           ordered_distinct_cut_pairs=cuts))
