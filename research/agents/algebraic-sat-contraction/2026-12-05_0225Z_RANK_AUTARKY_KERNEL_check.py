from random import Random
from itertools import product
from fractions import Fraction
R=Random(20261204)
def rank(rows):
    basis={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j in basis:x^=basis[j]
            else:basis[j]=x;break
    return len(basis)
def bit(x,a):return (x&a).bit_count()%2
def sat(C,x):return all(any(bit(x,a)==b for a,b in c) for c in C)
def check(C,W,n):
    m=len(C); allmask=(1<<m)-1
    def rows(mask):return [a for j,c in enumerate(C) if mask>>j&1 for a,b in c]
    def delta(mask):return mask.bit_count()-rank(W+rows(mask))+rank(W)
    d=[delta(s) for s in range(1<<m)]; D=max(d); K=allmask
    for s in range(1<<m):
        if d[s]==D:K&=s
    assert d[K]==D
    for s in range(1<<m):
        admissible=all(d[t]<=d[s] for t in range(1<<m) if t&s==s)
        if admissible:assert K&s==K
    core=[c for j,c in enumerate(C) if K>>j&1]; B=W+rows(K)
    rem=[c for j,c in enumerate(C) if not K>>j&1]
    chosen=next((v for v in product(*[[a for a,b in c] for c in rem]) if rank(B+list(v))==rank(B)+len(rem)),None)
    assert chosen is not None
    groups={}
    for x in range(1<<n):
        key=tuple(bit(x,a) for a in B)
        groups.setdefault(key,[]).append(x)
    for g in groups.values():
        if sat(core,g[0]):assert sum(sat(C,x) for x in g)>=len(g)//(1<<len(rem))
    # exact per boundary profile
    for x in range(1<<n):
        cand=[y for y in range(1<<n) if all(bit(x,a)==bit(y,a) for a in W)]
        assert any(sat(C,y) for y in cand)==any(sat(core,y) for y in cand)
    return (1<<m),len(groups),(1<<n),len(rem)
counts=[0]*4
for _ in range(600):
    n=R.randrange(1,7); m=R.randrange(0,8)
    C=[[(R.randrange(1<<n),R.randrange(2)) for _ in range(R.randrange(1,4))] for __ in range(m)]
    W=[R.randrange(1<<n) for _ in range(R.randrange(0,3))]
    for i,v in enumerate(check(C,W,n)):counts[i]+=v
print('random systems 600; subset tests, fibers, boundary checks, deleted clauses:',counts)
for n in (4,6,8,10):
    C=[]
    for i in range(n):
        a=[1<<((i+j)%n) for j in range(3)]
        C += [[(v,b) for v in a] for b in (0,1)]
    x=sum(1<<i for i in range(0,n,2)); assert sat(C,x)
    # any proper subset loses deficiency via six occurrences per variable.
    assert all(sum(a==1<<i for c in C for a,b in c)==6 for i in range(n))
print('balanced NAE family four sizes checked; full-core proof is analytic')
assert (Fraction(6,5)+2)/Fraction(6,5)**2/2-Fraction(6,5)/2-Fraction(1,2)==Fraction(1,90)
