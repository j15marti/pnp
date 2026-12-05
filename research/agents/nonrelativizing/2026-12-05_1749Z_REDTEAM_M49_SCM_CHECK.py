from itertools import combinations, product
from collections import Counter
from math import comb, sqrt, factorial
import random

rng = random.Random(49011)
checks = Counter()

def parity(x): return x.bit_count() & 1

def simplex(d):
    return [sum(((j >> i) & 1) << (j-1) for j in range(1, 1<<d)) for i in range(d)]

def xors(rows):
    out = [0]
    for r in rows: out += [x ^ r for x in out]
    return out

def best_tree(points, mask, n, q, used=0):
    val = abs(sum(1-2*parity(x & mask) for x in points))
    if q and val < len(points):
        for i in range(n):
            if used >> i & 1: continue
            l = [x for x in points if not (x >> i & 1)]
            r = [x for x in points if (x >> i & 1)]
            if l and r:
                val = max(val, best_tree(l,mask,n,q-1,used|1<<i)+best_tree(r,mask,n,q-1,used|1<<i))
    return val

# Exact distance and disjoint low-degree Fourier balls.
for d in range(1,5):
    rows=simplex(d); n=(1<<d)-1; code=xors(rows); dist=1<<(d-1)
    for x in code[1:]:
        assert x.bit_count()==dist; checks['codeword weights']+=1
    for q in range(0,min(3,n)+1):
        if 2*q >= dist: continue
        ball=[sum(1<<i for i in t) for j in range(q+1) for t in combinations(range(n),j)]
        seen=set()
        for a in code:
            for b in ball:
                assert a^b not in seen; seen.add(a^b); checks['disjoint ball entries']+=1

# Exact even-walk parity maximum and pairing upper bound.
for d in range(1,8):
    for k in (2,4,6):
        cnt=Counter()
        for seq in product(range(d), repeat=k):
            a=0
            for i in seq: a ^= 1<<i
            cnt[a]+=1
        pairings=factorial(k)//(2**(k//2)*factorial(k//2))
        assert max(cnt.values())==cnt[0]
        assert cnt[0] <= pairings*d**(k//2)
        checks['walk distributions']+=1
        checks['walk tuples']+=d**k

# Exact optimal depth-Q decision trees on random nonlinear fibers, spectral upper bound.
for d in (2,3,4):
    rows=simplex(d); n=(1<<d)-1; code=xors(rows); dist=1<<(d-1)
    for q in (0,1,2):
        if 2*q >= dist: continue
        for _ in range(20):
            points=rng.sample(range(1<<n),rng.randint(1,min(64,1<<n)))
            a=sum(best_tree(points,mask,n,q) for mask in code)/len(code)
            assert a <= sqrt(len(points)*(1<<n)/len(code))+1e-9
            checks['nonlinear uniform fibers']+=1
            cnt=Counter(x^y for x in rows for y in rows)
            lam=max(cnt.values())/d**2
            b=sum(w*best_tree(points,mask,n,q) for mask,w in cnt.items())/d**2
            assert b <= sqrt(lam*len(points)*(1<<n))+1e-9
            checks['nonlinear walk fibers']+=1

# Hamming-code row-space cover, exactly one probe, including padded columns.
for n in range(1,13):
    k=(n+1).bit_length()-1
    columns=list(range(1,1<<k))+[0]*(n-((1<<k)-1))
    def syndrome(a):
        v=0
        for i,c in enumerate(columns):
            if a>>i&1: v^=c
        return v
    for a in range(1<<n):
        t=syndrome(a)
        e=0 if not t else 1<<columns.index(t)
        assert syndrome(a^e)==0 and e.bit_count()<=1
        checks['covering code masks']+=1
print(dict(checks))
print('PASS')
