from itertools import product, combinations
from collections import Counter
from random import Random

# LSB is a nonzero GF(2)-linear functional. Polynomials use little-endian coefficients.
def mul(a,b,d,mod):
    c=0
    while b:
        if b&1:c^=a
        b>>=1;a<<=1
        if a&(1<<d):a^=mod
    return c

def sign(seed,x,d,mod):
    y=0
    for a in reversed(seed):y=mul(y,x,d,mod)^a
    return 1-2*(y&1)

rng=Random(20261202)
independence=balance=profiles=moment_checks=tail_checks=0
for d,mod,q in [(1,0b11,1),(2,0b111,1),(2,0b111,2),(3,0b1011,1),(3,0b1011,2)]:
    U=1<<d; M=2*U; t=min(2*q,U)
    rows=[tuple(sign(a,x,d,mod) for x in range(U)) for a in product(range(U),repeat=t)]
    for xs in combinations(range(U),t):
        cnt=Counter(tuple(row[x] for x in xs) for row in rows)
        assert len(cnt)==2**t and set(cnt.values())=={len(rows)//2**t}
        independence+=1
    for row in rows:
        assert sum(row)+sum(-v for v in row)==0
        balance+=1
    for R in (1,4):
        for _ in range(12):
            # Each tape has one exit or abstention per input. Cost thresholds may tie.
            tapes=[[(rng.randrange(5),rng.choice((-1,0,1))) for i in range(M)] for j in range(R)]
            profiles+=1
            for threshold in range(5):
                # a[i] is R times expected signed output at i, J is R times expected exits.
                a=[sum(s for tape in tapes for cost,s in [tape[i]] if cost<=threshold) for i in range(M)]
                J=sum(abs(s) for tape in tapes for cost,s in tape if cost<=threshold)
                c=[a[2*x]-a[2*x+1] for x in range(U)]
                assert sum(v*v for v in c)<=2*J*R
                vals=[sum(v*w for v,w in zip(c,row)) for row in rows]
                empirical=sum(v**(2*q) for v in vals)
                independent=sum(sum(v*w for v,w in zip(c,row))**(2*q) for row in product((-1,1),repeat=U))
                assert empirical*2**U==independent*len(rows)
                assert empirical<=len(rows)*(4*q*J*R)**q
                moment_checks+=1
                bad=sum(v*v>8*q*J*R for v in vals)
                assert bad*2**q<=len(rows)
                tail_checks+=1
print(dict(independence=independence,balanced_tables=balance,portfolios=profiles,moment_checks=moment_checks,tail_checks=tail_checks,discrepancies=0))
