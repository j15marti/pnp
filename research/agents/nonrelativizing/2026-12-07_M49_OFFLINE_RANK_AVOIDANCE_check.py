from itertools import combinations, product
from math import comb
from fractions import Fraction
from collections import Counter

def vol(n,k): return sum(comb(n,j) for j in range(min(n,k)+1))
def xor(xs):
    v=0
    for x in xs:v^=x
    return v
def rank(rows):
    b={}
    for x in rows:
        while x:
            j=x.bit_length()-1
            if j in b:x^=b[j]
            else:b[j]=x;break
    return len(b)
def rows(r,k):
    N=2**r; d=[[] for _ in range(N)]
    for j in range(k+1):
        for s in combinations(range(1,N),j):
            d[xor(s)].append(sum(1<<(a-1) for a in s))
    return d
counts=Counter()
for r,k,T in [(2,1,4),(2,2,4),(3,1,4),(3,2,3),(3,2,4)]:
    N=2**r; d=rows(r,k); B=vol(N-1,k-1)
    for v in d:
        assert len(v)<=B;counts['fiber']+=1
    hist=Counter()
    for xs in product(range(N),repeat=T):
        R=min(rank(v) for v in product(*(d[x] for x in xs)))
        hist[R]+=1;counts['offline_min_rank']+=1
    for R in range(T+1):
        prob=Fraction(sum(n for j,n in hist.items() if j<=R),N**T)
        bound=comb(T,R)*B**R*min(Fraction(1),Fraction(vol(R,k),N))**(T-R)
        assert prob<=bound; counts['tail']+=1
    # Subset union bound for m=T-1, exact minimum over all omitted positions
    m=T-1
    hist=Counter()
    for xs in product(range(N),repeat=T):
        R=min(rank(v) for I in combinations(range(T),m) for v in product(*(d[xs[i]] for i in I)))
        hist[R]+=1;counts['subset_min_rank']+=1
    for R in range(m+1):
        prob=Fraction(sum(n for j,n in hist.items() if j<=R),N**T)
        bound=comb(T,m)*comb(m,R)*B**R*min(Fraction(1),Fraction(vol(R,k),N))**(m-R)
        assert prob<=bound; counts['subset_tail']+=1
# Three independent prefix syndromes, any next syndrome can be dependent with offline choice.
d=rows(3,2)
for x4 in range(8):
    assert min(rank(v) for v in product(*(d[x] for x in (1,2,4,x4))))==3
    counts['lookahead_counterexample']+=1
# A source-independent good tape with r=4,k=1,T=4 and any 3 positions distinct nonzero.
for I in combinations(range(4),3):
    assert rank([1<<i for i in I])==3;counts['good_tape']+=1
# Non-vacuous asymptotic finite parameter using exact integer inequality.
r=40;N=2**r;k=2;T=1024;m=922;R=230
B=vol(N-1,k-1);V=vol(R,k)
num=comb(T,m)*comb(m,R)*B**R*V**(m-R);den=N**(m-R)
assert num<den;counts['nonvacuous']+=1
print(dict(counts), 'total',sum(counts.values()))
print('finite bad-event bound: < 2^(-%d)' % (den.bit_length()-num.bit_length()-1))
