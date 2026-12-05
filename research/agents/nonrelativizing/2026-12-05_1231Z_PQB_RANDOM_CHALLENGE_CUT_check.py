"""Finite checks for PQB-RCC49-1/2/3. Python 3, standard library only."""
from functools import lru_cache
from itertools import product
from math import comb
import random


def check_cache(n,w,labels):
    M=n//w; mask=(1<<w)-1; U=1<<n
    cells=tuple(tuple(x for x in range(U) if labels[x]==z) for z in sorted(set(labels)))
    C=len(cells); tests=0
    for q in range(M+1):
        exact=bias=0
        for a in range(U):
            @lru_cache(None)
            def opt(xs, available, budget):
                if not xs:return (0,0)
                imbalance=abs(sum(1 if (x&a).bit_count()%2==0 else -1 for x in xs))
                best_e=len(xs) if imbalance==len(xs) else 0
                best_b=imbalance
                if budget:
                    for j in available:
                        children=[tuple(x for x in xs if ((x>>(j*w))&mask)==v) for v in range(1<<w)]
                        vals=[opt(ch,tuple(k for k in available if k!=j),budget-1) for ch in children]
                        best_e=max(best_e,sum(v[0] for v in vals))
                        best_b=max(best_b,sum(v[1] for v in vals))
                return best_e,best_b
            for cell in cells:
                e,b=opt(cell,tuple(range(M)),q);exact+=e;bias+=b
        K=sum(comb(M,i)*((1<<w)-1)**i for i in range(q+1))
        assert exact <= C*K*U, (n,w,q,labels,exact)
        assert bias*bias <= C*K*U**3, (n,w,q,labels,bias)
        tests+=2
    return tests


def linear_check(n,w,rows):
    U=1<<n;M=n//w; mask=(1<<w)-1
    span={0}
    for row in rows:span|={x^row for x in span}
    kernel=[x for x in range(U) if all((x&r).bit_count()%2==0 for r in rows)]
    tests=0
    for a in range(U):
        dist=min(sum(bool(((a^z)>>(w*j))&mask) for j in range(M)) for z in span)
        @lru_cache(None)
        def worst(xs,available):
            vals={(x&a).bit_count()%2 for x in xs}
            if len(vals)<=1:return 0
            return min(1+max(worst(tuple(x for x in xs if ((x>>(w*j))&mask)==v),tuple(k for k in available if k!=j)) for v in range(1<<w)) for j in available)
        assert dist==worst(tuple(kernel),tuple(range(M))), (n,w,rows,a,dist)
        tests+=1
    return tests


if __name__=='__main__':
    rng=random.Random(49); c=t=l=0
    for n in (1,2,3):
        for labels in product(range(2),repeat=1<<n):
            c+=1;t+=check_cache(n,1,labels)
    for n,w in [(4,1),(4,2),(6,2)]:
        for _ in range(24):
            labels=[rng.randrange(1<<rng.randrange(1,4)) for x in range(1<<n)]
            c+=1;t+=check_cache(n,w,labels)
    for n,w in [(3,1),(4,1),(4,2),(6,2)]:
        for _ in range(25):
            rows=[rng.randrange(1<<n) for _ in range(rng.randrange(n+1))]
            l+=linear_check(n,w,rows)
    print(f'cache partitions={c}; exact/Fourier inequalities={t}; linear distance comparisons={l}; discrepancies=0')
