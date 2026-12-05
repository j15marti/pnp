from itertools import combinations, product
from random import Random

rng=Random(20261205)

def rank(xs):
    piv={}
    for x in xs:
        while x:
            j=x.bit_length()-1
            if j not in piv:
                piv[j]=x
                break
            x^=piv[j]
    return len(piv)

def span(xs):
    out={0}
    for x in xs:
        out |= {v^x for v in out}
    return out

def threshold(xs,d,k):
    return any(rank(seq)==k for seq in combinations(xs,k)) if 0<=k<=min(d,len(xs)) else False

def findrank(xs,d):
    lo,hi=0,d+1
    while hi-lo>1:
        k=(lo+hi)//2
        if threshold(xs,d,k): lo=k
        else: hi=k
    return lo

checks={'random_span_comparisons':0,'rank_threshold_comparisons':0,'census_controls':0,'block_comparisons':0,'quantifier_controls':0,'exact_rank_DP_controls':0}
for _ in range(1000):
    d=rng.randrange(1,7)
    a=[rng.randrange(1<<d) for _ in range(rng.randrange(9))]
    b=[rng.randrange(1<<d) for _ in range(rng.randrange(9))]
    assert (span(a)<=span(b))==(findrank(a+b,d)==findrank(b,d))
    checks['random_span_comparisons']+=1
    for xs in (a,b,a+b):
        for k in range(d+1):
            # A generator can repeat vectors, but no independent tuple needs repetitions.
            assert threshold(xs,d,k)==(rank(xs)>=k)
            checks['rank_threshold_comparisons']+=1
for m in range(1,5):
    for mask in range(1<<m):
        yes={i for i in range(m) if mask>>i&1}
        for _ in range(50):
            g=[rng.randrange(2) for _ in range(1<<m)]
            a,b=set(),set()
            for k in range(m+1):
                ak=len(yes)>=k
                bk=len(yes)>=k+1 or any(g[sum(1<<i for i in s)] for s in combinations(sorted(yes),k))
                if ak:a.add(k)
                if bk:b.add(k)
            assert b<=a
            assert (a==b)==bool(g[mask])
            checks['census_controls']+=1
            for size in range(1,m+2):
                agree=all(len(a.intersection(range(start,start+size)))==len(b.intersection(range(start,start+size))) for start in range(0,m+1,size))
                assert agree==(a==b)
                checks['block_comparisons']+=1
for nx,ny in [(1,1),(1,2),(2,1),(2,2),(3,2)]:
    for _ in range(200):
        f=[[rng.randrange(2) for _ in range(1<<ny)] for _ in range(1<<nx)]
        a=set(range(1<<nx)); b={x for x,row in enumerate(f) if any(row)}
        assert (a==b)==all(any(row) for row in f)
        checks['quantifier_controls']+=1
for f,g in product((False,True),repeat=2):
    vectors=([1] if f else [])+([2] if f and g else [])
    assert (rank(vectors)==1)==(f and not g)
    checks['exact_rank_DP_controls']+=1
print(checks)
print('assertion failures: 0')
