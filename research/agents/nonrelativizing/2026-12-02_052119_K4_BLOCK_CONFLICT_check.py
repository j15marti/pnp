from functools import lru_cache
from fractions import Fraction
from itertools import product
from random import Random
from scipy.optimize import linprog

rng=Random(20261202)
checks=states=0

def audit(labels, queried, m):
    global checks,states
    M=1<<m
    assert len(labels)==len(queried)==M
    for a in range(M):
        rivals=[b for b in range(M) if labels[b]!=labels[a]]
        if not rivals: continue
        rows=[[int(bool((a^b)&(1<<i))) for i in range(m)] for b in rivals]
        lp=linprog([1]*m,A_ub=[[-v for v in row] for row in rows],b_ub=[-1]*len(rows),bounds=(0,None),method='highs')
        assert lp.success
        w=[Fraction(float(v)).limit_denominator(100000) for v in lp.x]
        assert all(v>=0 for v in w) and all(sum(v*u for v,u in zip(w,row))>=1 for row in rows)
        W=sum(w)
        blocks=[a^b for b in rivals]
        @lru_cache(None)
        def packing(mask):
            return max([0]+[1+packing(mask|d) for d in blocks if not (mask&d)])
        bs=packing(0)
        @lru_cache(None)
        def worst(mask):
            global states
            states+=1
            possible=[b for b in rivals if not ((a^b)&mask)]
            if not possible:return 0
            out=0
            for b in possible:
                q=queried[b]
                # A consistent transcript reproduces on the bank matching b on q and a elsewhere.
                c=(a&~q)|(b&q)
                assert labels[c]==labels[b]
                assert not ((a^b)&q&mask)
                assert sum(w[i] for i in range(m) if (a^b)&q&(1<<i))>=1
                assert q&~mask
                out=max(out,1+worst(mask|q))
            return out
        assert worst(0)<=bs<=W
        checks+=1

# All Boolean functions on 3 bits, complete read transcript (control).
for f in range(256):
    audit([(f>>i)&1 for i in range(8)],[7]*8,3)

# Random adaptive ternary controllers, with repeated queries allowed.
def tree(m,depth):
    if not depth or rng.random()<.2:return rng.randrange(3)
    return (rng.randrange(m),tree(m,depth-1),tree(m,depth-1))
def run(t,b):
    mask=0
    while isinstance(t,tuple):
        i,l,r=t;mask|=1<<i;t=(l,r)[(b>>i)&1]
    return t,mask
for _ in range(300):
    m=rng.randrange(2,6);t=tree(m,rng.randrange(1,8));rows=[run(t,b) for b in range(1<<m)]
    audit([v for v,q in rows],[q for v,q in rows],m)

# Exact threshold controls: actual all-zero, threshold t; FC=m/t and C=t complement+1.
thresholds=0
for m in range(2,13):
    for t in range(1,m+1):
        w=Fraction(1,t)
        assert t*w==1 and Fraction(m,t)*t==m
        assert m-t+1>=Fraction(m,t)
        thresholds+=1
print(dict(fractional_certificates_checked=checks,adversarial_mask_states=states,threshold_controls=thresholds,discrepancies=0))
