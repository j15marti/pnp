from fractions import Fraction as F
from itertools import product, permutations
from math import prod

def recip(pairs):
    r=F(1)
    for u,v in pairs:
        r=r/(u*v)+1/v
    return r

def weights(pairs):
    P=prod(u*v for u,v in pairs)
    w=[v*prod(u2*v2 for u2,v2 in pairs[i+1:]) for i,(u,v) in enumerate(pairs)]
    return P,w

def opt(pairs,t,s,mu,a):
    assert t<=mu<=t+s
    P,w=weights(pairs)
    r=recip(pairs)
    assert r==1/P+sum(1/z for z in w)
    bases=[s]*(len(pairs)-1)+[mu-t]
    E=max(P*max(a,s),(mu+(len(pairs)-1)*s)/r)
    caps=[E/z-b for z,b in zip(w,bases)]
    assert min(caps)>=0
    need=max(F(0),t-E/P)
    assert sum(caps)>=need
    x=[]
    for cap in caps:
        z=min(cap,need);x.append(z);need-=z
    assert need==0 and sum(x)<=t
    actual=max(P*max(a,s),P*(t-sum(x)),*(z*(b+xx) for z,b,xx in zip(w,bases,x)))
    assert actual==E
    return E

costs=(F(1),F(6,5),F(3,2),F(2),F(3))
schedules=orders=obstructions=0
for k in (1,2,3):
    for flat in product(costs,repeat=2*k):
        pairs=list(zip(flat[::2],flat[1::2]))
        for t,s,a in ((F(3,2),F(1,20),F(1,100)),(F(2),F(1,2),F(1,10)),(F(1),F(0),F(0))):
            for mu in {t,t+s/2,t+s}:
                opt(pairs,t,s,mu,a);schedules+=1
        sorted_flat=sorted(flat,reverse=True)
        assert recip(pairs)<=recip(list(zip(sorted_flat[::2],sorted_flat[1::2])))
        orders+=1
for p in (F(2),F(3),F(5),F(20),F(100)):
    expensive=((p,F(1)),(F(1),p),(p,p),(p+1,F(1)))
    for k in range(1,7):
        for pairs in product(expensive,repeat=k):
            assert recip(pairs)<=p/(p-1)<=p
            obstructions+=1
# Check adjacent-pair interchange, including identity pairs
for u,v,U,V in product(costs,repeat=4):
    A=(u,v); B=(U,V)
    diff=recip([A,B])-recip([B,A])
    assert diff==(1/V)*(1-1/(u*v))-(1/v)*(1-1/(U*V))
flat=[F(8,5),F(3,2),F(6,5),F(11,10)]
for f in (flat,flat[::-1]):
    pairs=list(zip(f[::2],f[1::2]))
    print(pairs, 'R',recip(pairs),'E',opt(pairs,F(3,2),F(1,20),F(31,20),F(1,100)))
print('exact envelope constructions:',schedules,'ordering controls:',orders,'obstruction controls:',obstructions,'pair interchange checks:',len(costs)**4)
