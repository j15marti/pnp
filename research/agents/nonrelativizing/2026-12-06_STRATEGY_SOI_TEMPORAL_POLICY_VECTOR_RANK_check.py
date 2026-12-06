import random, itertools
from fractions import Fraction as F
rng=random.Random(20261206)
checks=0; cases=0; worst=F(0); max_exact=0; max_pruned=0
for trial in range(120):
    n=rng.randint(2,4); H=3; A=2; O=2; D=8
    reward=tuple(rng.randrange(2) for _ in range(n))
    exact={reward}; kept={reward}; denom=1; delta=F(1,16)
    for stage in range(H):
        kernels=[]
        for a in range(A):
            rows=[]
            for s in range(n):
                row=[0]*(O*n)
                for _ in range(D):row[rng.randrange(O*n)]+=1
                rows.append(row)
            kernels.append(rows)
        def gen(prev, rows):
            for children in itertools.product(prev,repeat=O):
                yield tuple(sum(row[o*n+j]*children[o][j] for o in range(O) for j in range(n)) for row in rows)
        exact=set().union(*(set(gen(exact,rows)) for rows in kernels))
        denom*=D
        new=set()
        for rows in kernels:
            selected=[]
            for v in sorted(set(gen(kept,rows))):
                if not any(max(abs(x-y) for x,y in zip(v,w))*delta.denominator<=denom*delta.numerator for w in selected):selected.append(v)
            new.update(selected)
        kept=new
        assert kept<=exact
        for v in exact:
            dist=min(max(abs(x-y) for x,y in zip(v,w)) for w in kept)
            assert F(dist,denom)<=(stage+1)*delta
            worst=max(worst,F(dist,denom)); checks+=1
        for _ in range(8):
            weights=[rng.randrange(1,9) for _ in range(n)]
            exactval=max(sum(x*w for x,w in zip(v,weights)) for v in exact)
            got=max(sum(x*w for x,w in zip(v,weights)) for v in kept)
            assert 0<=F(exactval-got,denom*sum(weights))<=(stage+1)*delta
            checks+=1
        cases+=1;max_exact=max(max_exact,len(exact));max_pruned=max(max_pruned,len(kept))
print({'stages':cases,'checks':checks,'worst_vector_error':str(worst),'largest_exact_set':max_exact,'largest_retained_set':max_pruned})
