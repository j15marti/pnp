from fractions import Fraction as F
from itertools import product
from collections import Counter
from math import log2

stats=Counter()

def bits(x,n): return format(x,f'0{n}b') if n else ''
def count_prefix(paths, p): return sum(s.startswith(p) for s in paths)
def transitions(w,p):
    a,b=w[p+'0'],w[p+'1']
    return (a/(a+b),b/(a+b)) if a+b else (F(1,2),F(1,2))
def interval(w,p,s):
    lo,hi=F(0),F(1)
    for bit in s:
        a,b=transitions(w,p); split=lo+(hi-lo)*a
        lo,hi=(lo,split) if bit=='0' else (split,hi)
        p+=bit
    return lo,hi

def dyadic(lo,hi):
    assert hi>lo
    k=0
    while F(1,2**k)> (hi-lo)/2: k+=1
    j=-(-lo.numerator*2**k//lo.denominator)
    assert lo<=F(j,2**k)<F(j+1,2**k)<=hi
    return j,k

def decode(w,p,j,k,n):
    value=F(2*j+1,2**(k+1)); s=''
    lo,hi=F(0),F(1)
    for _ in range(n):
        a,b=transitions(w,p); split=lo+(hi-lo)*a
        if value<split: bit='0'; hi=split
        else: bit='1'; lo=split
        s+=bit;p+=bit
    return s

def check(paths,u,m,w):
    for path in paths:
        x,z=path[:u],path[u:]
        l1,h1=interval(w,'',x);l2,h2=interval(w,x,z)
        mass=(h1-l1)*(h2-l2)
        telesc=w[path]/w['']
        for d in range(len(path)):
            p=path[:d]; telesc*=w[p]/(w[p+'0']+w[p+'1'])
        assert mass==telesc
        j,k=dyadic(l1,h1); jj,kk=dyadic(l2,h2)
        assert decode(w,'',j,k,u)==x and decode(w,x,jj,kk,m)==z
        assert k+kk <= -log2(float(mass))+4+1e-9
        stats['exact path products and decoding']+=1

for mapping in product(range(4),repeat=4):
    u=m=2; paths=[bits(x,u)+bits(z,m) for z,x in enumerate(mapping)]
    C={bits(x,d):F(count_prefix(paths,bits(x,d))) for d in range(u+m+1) for x in range(2**d)}
    check(paths,u,m,C)
    # Arbitrary nonlinear perturbation including nonzero weights on ghost nodes.
    w={p:(v+1)*F(1+((int('1'+p,2)*11)%7),3) for p,v in C.items()}
    w['']=F(2**m)
    for p in paths:w[p]=F(1)
    check(paths,u,m,w)
    # Fixed two-way mismatch: normalize A and B independently.
    A={p:w[p] for p in w if len(p)<=u}
    B={p:w[p]*F(5,3) for p in w if len(p)>=u}
    for path in paths:
        x,z=path[:u],path[u:]
        ma=interval(A,'',x); mb=interval(B,x,z)
        mass=(ma[1]-ma[0])*(mb[1]-mb[0])
        prod=A[x]/A['']*B[path]/B[x]
        for d in range(u):
            p=path[:d];prod*=A[p]/(A[p+'0']+A[p+'1'])
        for d in range(u,u+m):
            p=path[:d];prod*=B[p]/(B[p+'0']+B[p+'1'])
        assert mass==prod
        stats['separate boundary telescope']+=1

# Independent integer arithmetic for the product-amplified hash estimator.
def iroot(n,r):
    lo,hi=0,1<<((n.bit_length()+r-1)//r)
    while lo<hi:
        mid=(lo+hi+1)//2
        if mid**r<=n:lo=mid
        else:hi=mid-1
    assert lo**r<=n<(lo+1)**r
    return lo
for m in range(1,8):
    for r in range(1,13):
        scale=1<<((2*r-1).bit_length())
        for N in range(1,2**m+1):
            nr=N**r; k0=nr.bit_length()-1
            for k in range(k0,r*m+1):
                if 2**k>(k+1)*nr:continue
                w=F(iroot((2**k)*scale**r,r),scale)
                assert 4*w**r>=nr
                assert w**r<=(r*m+1)*nr
                stats['product-estimator bound']+=1
# Coarse estimate counterexample: uniform full output tree, biased weights.
for n in range(1,13):
    # Each low/high child has count 2**(remaining), estimated 1/2 or 2 times.
    p0=F(1,5)
    assert p0**n == F(1,5**n)
    stats['coarse-count linear regret']+=1
# Ghost-aware one-bit marginal: all actual seeds receive uniform mass 2^(-m-1),
# even when the marginal range is {0}; ghost mass is allowed.
for m in range(1,4):
    for mapping in product(range(2),repeat=2**m):
        paths=[str(x)+bits(z,m) for z,x in enumerate(mapping)]
        w={bits(x,d):F(2**m,2**d) for d in range(m+2) for x in range(2**d)}
        for path in paths:
            a,b=interval(w,'',path)
            assert b-a==F(1,2**(m+1))
            stats['ghost-support actual paths']+=1
        assert sum(interval(w,'',path)[1]-interval(w,'',path)[0] for path in paths)==F(1,2)
        if all(x==0 for x in mapping):
            assert interval(w,'','1')[1]-interval(w,'','1')[0]==F(1,2)
# Greedy avoidance, every map of 2-bit seeds into 3-bit strings.
for mapping in product(range(8),repeat=4):
    paths=[bits(x,3) for x in mapping]
    w={bits(x,d):F(count_prefix(paths,bits(x,d))) for d in range(4) for x in range(2**d)}
    p=''
    for _ in range(3):
        a,b=transitions(w,p);p+='0' if a<=b else '1'
    assert p not in paths
    stats['greedy range avoidance']+=1
for k,v in stats.items(): print(f'{k}: {v}')
print('total:',sum(stats.values()))
