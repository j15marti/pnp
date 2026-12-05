"""Finite controls for M49-JRS. Exact rational arithmetic; not a solver benchmark."""
from fractions import Fraction as F
from itertools import product
from random import Random
from math import comb
rng=Random(49)
counts={k:0 for k in ('parseval','pair_threshold','state_union','tight_split','postchallenge','lossy_ball')}

def sign(a,y): return -1 if (a&y).bit_count()%2 else 1

def policy(n,c,e):
    # Rational law over masks; per-mask random outcome (answer sign, restored catalyst).
    weights=[rng.randrange(1,6) for _ in range(1<<n)]
    P=[F(w,sum(weights)) for w in weights]
    outcomes=[[(rng.choice((-1,0,1)),rng.randrange(1<<c)) for _ in range(3)] for a in P]
    nu=[[sum((F(g,3) for g,v in outcomes[a] if (u^v).bit_count()<=e),F(0)) for a in range(1<<n)] for u in range(1<<c)]
    mu=[[sum((P[a]*nu[u][a]*sign(a,y) for a in range(1<<n)),F(0)) for y in range(1<<n)] for u in range(1<<c)]
    B=sum(comb(c,j) for j in range(e+1))
    lhs=sum((x*x for row in mu for x in row),F(0))
    rhs=(1<<n)*sum((P[a]**2*sum(nu[u][a]**2 for u in range(1<<c)) for a in range(1<<n)),F(0))
    cap=(1<<n)*B*sum(x*x for x in P)
    assert lhs==rhs and rhs<=cap
    counts['parseval']+=1
    for t in (F(1,8),F(1,4),F(1,2),F(3,4),F(1)):
        assert sum(x>=t for row in mu for x in row)*t*t<=cap
        counts['pair_threshold']+=1
    return mu,cap

for n,c,e in product(range(1,5),range(0,4),range(0,4)):
    if e>c: continue
    for _ in range(3): policy(n,c,e)
for _ in range(60):
    n=rng.randrange(1,5); c=rng.randrange(0,3); e=rng.randrange(c+1)
    s=rng.randrange(0,3); K=rng.randrange(1,4); t=F(1,2)
    pairs=set(); caps=[]
    for z in range((1<<c)*(1<<s)):
        for p in range(K):
            mu,cap=policy(n,c,e); caps.append(cap)
            pairs.update((u,y) for u,row in enumerate(mu) for y,x in enumerate(row) if x>=t)
    assert len(pairs)*t*t<=sum(caps)
    counts['state_union']+=1
for n in range(1,7):
    for h in range(n+1):
        mask=(1<<h)-1
        for y,u in product(range(1<<n),range(1<<h)):
            v=u^(y&mask); w=y>>h; p=y&mask
            assert v^p==u and (w<<h)|p==y
            for a in range(1<<n):
                assert sign(a,(w<<h)|p)==sign(a,y)
                counts['tight_split']+=1
    for y in range(1<<n):
        for a in range(1<<n):
            # Two constant policies chosen AFTER seeing challenge and target.
            assert (-1,1)[int(sign(a,y)==1)]==sign(a,y)
            counts['postchallenge']+=1
for c in range(8):
    for e in range(c+1):
        B=sum(comb(c,j) for j in range(e+1))
        for v in range(1<<c):
            assert sum((u^v).bit_count()<=e for u in range(1<<c))==B
            counts['lossy_ball']+=1
print(counts)
print('Total checks:',sum(counts.values()))
