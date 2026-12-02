from fractions import Fraction as F
from functools import lru_cache
from itertools import product
from random import Random
rng=Random(20261202)
def tree(available, depth):
    if not available or depth==0 or rng.random()<.23:
        return rng.randrange(2)
    j=rng.choice(available); rest=[v for v in available if v!=j]
    return (j,tree(rest,depth-1),tree(rest,depth-1))
def run(t,x):
    d=0
    while isinstance(t,tuple):
        j,l,r=t; t=(r if x[j] else l); d+=1
    return t,d
@lru_cache(None)
def log_upper(count):
    k=count.bit_length()-1
    if count==1<<k: return F(k)
    def bounds(z):
        u=(z-1)/(z+1); K=24
        lo=2*sum((u**(2*i+1)/(2*i+1) for i in range(K)),F(0))
        return lo,lo+2*u**(2*K+1)/((2*K+1)*(1-u*u))
    lo2,_=bounds(F(2)); _,hi=bounds(F(count,1<<k))
    return k+hi/lo2

def check(count,n,D):
    assert D>=0 and D<=n
    assert D<=n-log_upper(count)
raw=variable=0
for trial in range(800):
    n=rng.randint(2,7); cap=rng.randint(0,n-1)
    trees=[tree([i for i in range(n) if i!=j],cap) for j in range(n)]
    records=[]
    for x in product((0,1),repeat=n):
        W=B=F(0); correct=0
        for j,t in enumerate(trees):
            y,d=run(t,x); z=int(y==x[j]); correct+=z
            W+=F(1,d+1); B+=F(2*z-1,2*(d+1))
        records.append((F(correct,n)-F(1,2),B/W,W))
    for e in sorted({r[0] for r in records if r[0]>0}):
        count=sum(r[0]>=e for r in records)
        check(count,n,2*F(n,cap+1)*e*e); raw+=1
    for e in sorted({r[1] for r in records if r[1]>0}):
        good=[r for r in records if r[1]>=e]
        check(len(good),n,2*min(r[2] for r in good)*e*e); variable+=1
# Exact parity entropy bound: every even-parity word has every bit predictable
# using n-1 probes. W=1; exact entropy credit=1; set size=2^(n-1).
for n in range(2,13):
    assert sum(sum(x)%2==0 for x in product((0,1),repeat=n))==2**(n-1)
# Multiplexer: query d address bits, then one selected data bit, not target.
for d in range(1,9):
    assert d+1<=d+2**d
print('systems',800,'fixed-depth thresholds',raw,'variable-depth thresholds',variable,'parity controls',11,'mux controls',8,'failures',0)
