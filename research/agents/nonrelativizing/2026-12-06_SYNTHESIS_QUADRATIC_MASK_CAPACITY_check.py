from itertools import product
from random import Random
from math import comb, sqrt
from fractions import Fraction

# Q(x) = (x0*x1, x2*x3, ...), represented in bits.
def q(x,m):
    return sum(((x>>(2*i)&1)&(x>>(2*i+1)&1))<<i for i in range(m))
def parity(x): return x.bit_count()&1
def sign(x): return 1-2*(x&1)
def affine(x,a,n): return parity(x&(a&((1<<n)-1)))^(a>>n)

def circuit_table(m,g,rng):
    n=2*m; gates=[]
    for i in range(g):
        gates.append((rng.randrange(1<<(n+i+1)),rng.randrange(1<<(n+i+1))))
    out=rng.randrange(1<<(n+g+1)); result=[]
    for x in range(1<<n):
        y=x
        for i,(a,b) in enumerate(gates):
            y|=(affine(y,a,n+i)&affine(y,b,n+i))<<(n+i)
        result.append(affine(y,out,n+g))
    return result

checks={'walsh':0,'nonlinear_correlation':0,'second_moment':0,'cache':0,'vector_cover':0,'greedy_cover':0}
for m in range(1,5):
    n=2*m; N=1<<n
    for v in range(1<<m):
        t=v.bit_count()
        for a in range(1<<(n+1)):
            corr=sum(sign(parity(v&q(x,m))^affine(x,a,n)) for x in range(N))
            assert abs(corr)<=N//(1<<t)
            checks['walsh']+=1
rng=Random(49)
for m in range(1,6):
    n=2*m; N=1<<n; M=1<<m
    for g in range(3):
        K=sum(Fraction(comb(m,t),M)*min(1,Fraction(1<< (2*g),1<<t)) for t in range(m+1))
        for _ in range(24):
            C=1<<rng.randrange(0,4); scores=[]
            for c in range(C):
                z=[0]*N
                for v in range(M):
                    table=circuit_table(m,g,rng)
                    w=[sign(table[x]^parity(v&q(x,m))) for x in range(N)]
                    assert abs(sum(w))<=N*min(1,Fraction(1<<g,1<<v.bit_count()))
                    checks['nonlinear_correlation']+=1
                    z=[a+b for a,b in zip(z,w)]
                assert Fraction(sum(a*a for a in z),N*M*M)<=K
                checks['second_moment']+=1
                scores.append(z)
            # Omniscient optimal choice of state separately at every x.
            corr=Fraction(sum(max(z[x] for z in scores) for x in range(N)),N*M)
            assert max(0,corr)**2<=C*K
            checks['cache']+=1
for m in range(1,6):
    N=1<<(2*m); good={x for x in range(N) if q(x,m)==0}
    assert len(good)==3**m
    for a in range(N):
        for x in range(N):
            L=q(x^a,m)^q(x,m)^q(a,m)
            assert L^q(a,m)==q(x,m) if x^a in good else L^q(a,m)!=q(x,m)
            checks['vector_cover']+=1
    uncovered=set(range(N)); shifts=[]
    while uncovered:
        a=max(range(N),key=lambda a:sum((x^a) in good for x in uncovered))
        shifts.append(a); uncovered={x for x in uncovered if (x^a) not in good}
    assert all(any((x^a) in good for a in shifts) for x in range(N))
    assert len(shifts)*len(good)>=N
    print('m',m,'cover shifts',len(shifts),'lower',Fraction(N,len(good)))
    checks['greedy_cover']+=1
print(checks,'total',sum(checks.values()))
