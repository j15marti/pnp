from functools import lru_cache
from fractions import Fraction
from math import ceil
from random import Random
from itertools import product

rng=Random(20261205)
counts={'fibers':0,'queries':0,'critical_clauses':0,'tight_scheme_queries':0}

def even(n): return [x for x in range(1<<n) if x.bit_count()%2==0]
def odd(n): return [x for x in range(1<<n) if x.bit_count()%2]

def check_fiber(ns, F):
    N=sum(ns); offsets=[sum(ns[:j]) for j in range(len(ns))]
    F=tuple(sorted(F)); ts=[]; policies={}
    for j,n in enumerate(ns):
        o=offsets[j]; worst=0
        for y in odd(n):
            def solve_factory(y,o,n):
                @lru_cache(None)
                def solve(A):
                    if not A: return (0,-1) # impossible transcript
                    common=(1<<n)-1
                    for x in A: common &= (x>>o)^y
                    common &= (1<<n)-1
                    if common: return (0, N+o+(common&-common).bit_length()-1)
                    best=(N+1,-1)
                    for i in range(N):
                        a=tuple(x for x in A if not(x>>i&1)); b=tuple(x for x in A if x>>i&1)
                        if a and b:
                            v=1+max(solve(a)[0],solve(b)[0])
                            if v<best[0]: best=(v,i)
                    assert best[1]>=0
                    return best
                return solve
            sol=solve_factory(y,o,n); depth=sol(F)[0]; worst=max(worst,depth)
            policies[j,y]=sol; counts['queries']+=1
        ts.append(worst)
    exponent=Fraction(N)-sum((Fraction(n,t+1) for n,t in zip(ns,ts)),Fraction())
    assert len(F)**exponent.denominator <= 2**exponent.numerator
    # Critical clause for every one-bit neighbor of every valid x.
    for x in F:
        for j,n in enumerate(ns):
            o=offsets[j]
            for i in range(o,o+n):
                z=x^(1<<i); y=(z>>o)&((1<<n)-1); sol=policies[j,y]
                A=F; mask=0
                while A:
                    _,a=sol(A)
                    if a>=N:
                        bit=a-N; mask|=1<<bit; break
                    assert a>=0; mask|=1<<a
                    A=tuple(u for u in A if ((u^z)>>a)&1==0)
                assert mask.bit_count()<=ts[j]+1
                assert mask>>i&1
                assert all((u^z)&mask for u in F)
                counts['critical_clauses']+=1
    counts['fibers']+=1

for n in range(1,5):
    E=even(n)
    for mask in range(1,1<<len(E)):
        check_fiber([n],[x for i,x in enumerate(E) if mask>>i&1])
for ns in ([5],[6],[2,3],[3,3],[2,2,2],[3,4]):
    E=[sum(x<<sum(ns[:i]) for i,x in enumerate(xs)) for xs in product(*(even(n) for n in ns))]
    for _ in range(25): check_fiber(list(ns),rng.sample(E,rng.randint(1,min(len(E),12))))
# Check constructive upper bound for all x,y and partitions into k near-equal blocks.
for n in range(1,9):
    for k in range(1,n+1):
        blocks=[list(range(j*n//k,(j+1)*n//k)) for j in range(k)]
        for x in even(n):
            summary=[sum(x>>i&1 for i in B)%2 for B in blocks[:-1]]
            summary.append(sum(summary)%2)
            for y in odd(n):
                j=next(j for j,B in enumerate(blocks) if summary[j]!=sum(y>>i&1 for i in B)%2)
                B=blocks[j]; probes=0; out=B[-1]
                for i in B[:-1]:
                    probes+=1
                    if (x^y)>>i&1: out=i; break
                assert (x^y)>>out&1 and probes<=ceil(n/k)-1
                counts['tight_scheme_queries']+=1
print(counts)
