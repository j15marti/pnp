from fractions import Fraction as F
from itertools import product
from math import isqrt
from random import Random

def prime_above(n):
    p=max(2,n+1)
    while any(p%d==0 for d in range(2,isqrt(p)+1)): p+=1
    return p

def fp(s,r,p):
    z=1
    for bit in s: z=(z*r+int(bit))%p
    return z

def seed(labels):
    groups=[[x for x in labels if labels[x]==c] for c in range(2)]
    default=0 if len(groups[1])<=len(groups[0]) else 1
    minority=groups[1-default]; majority=groups[default]
    M=max(map(len,labels),default=0)
    p=prime_above(len(minority)*len(majority)*M)
    for r in range(p):
        ks={fp(x,r,p) for x in minority}
        if not any(fp(x,r,p) in ks for x in majority):
            assert len(ks)<=len(minority)
            return default,p,r,ks
    raise AssertionError('no root-free base')

def lookup(s,S):
    c,p,r,ks=S
    return c ^ (fp(s,r,p) in ks)

strings=['']+[''.join(x) for n in (1,2) for x in product('01',repeat=n)]
cases=checks=0
for vals in product((-1,0,1),repeat=len(strings)):
    labels={s:v for s,v in zip(strings,vals) if v>=0}
    S=seed(labels)
    for s,v in labels.items(): assert lookup(s,S)==v; checks+=1
    cases+=1
rng=Random(20261201)
pred_cases=pred_checks=0
for _ in range(300):
    qs=set(''.join(rng.choice('01') for _ in range(rng.randrange(1,12))) for _ in range(16))
    truth={q:rng.randrange(2) for q in qs}
    labels={str(pred)+q:pred^truth[q] for q in qs for pred in range(2) if rng.randrange(2)}
    S=seed(labels)
    for z,e in labels.items():
        assert (int(z[0])^lookup(z,S))==truth[z[1:]];pred_checks+=1
    pred_cases+=1
paths=fake_checks=0
for _ in range(100):
    states=3; steps=5; nq=5
    qs=[''.join(x) for x in product('01',repeat=3)][:nq]
    truth={q:rng.randrange(2) for q in qs}
    tab={(i,s):(rng.choice(qs),rng.randrange(states),rng.randrange(states)) for i in range(steps) for s in range(states)}
    def replay(ans):
        s=0;trace=[]
        for i in range(steps):
            q,t0,t1=tab[i,s];c=ans(q);trace.append((q,c));s=t1 if c else t0
        return s,trace
    actual,tr=replay(truth.__getitem__)
    S=seed(dict(tr)); assert replay(lambda q:lookup(q,S))==(actual,tr)
    for bits in product(range(2),repeat=nq):
        end,fake=replay(dict(zip(qs,bits)).__getitem__)
        if all(truth[q]==c for q,c in fake): assert (end,fake)==(actual,tr)
        fake_checks+=1
    paths+=1
k=12;b=F(4,5);v=F(127,40);w=F(203,200)
O=lambda j:b+(v-b)/(j-1)
H=lambda j:max(w,b+(v-b)/j)
A=F(1);rows=[]
for j in range(k,30):
    e=A*min(O(j),H(j));rows.append((j,float(e)))
    if e<1:
        assert j==17
        break
    A*=e
else:raise AssertionError('no crossing')
A=F(1);scale=10**12
for j in range(k,60):
    assert A*O(j)>=1
    A=F((A*A*O(j)*scale).__floor__(),scale)
    if A*b>=1:break
else:raise AssertionError('no noncross certificate')
print('label sets',cases,'lookup checks',checks,'predictor sets',pred_cases,'predictor checks',pred_checks,'adaptive paths',paths,'false-seed maps',fake_checks)
print('mixed rows',rows,'pure oracle certified at level',j,'lower A*b',float(A*b))
print('exact e17',e)
