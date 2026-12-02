from itertools import product
from fractions import Fraction
from functools import lru_cache
import random

rng = random.Random(20261202)
counts = dict(routing_cases=0, hypothetical_paths=0, mismatch_checks=0, hash_pairs=0, gap_estimates=0)

# A controller is a full answer-prefix query tree, with repeated addresses permitted.
J, M = 3, 4
banks = list(product(range(2), repeat=M))
for _ in range(200):
    q = [rng.randrange(M) for _ in range(2**J-1)]
    def run(B):
        node=0; z=[]
        for i in range(J):
            b=B[q[node]]; z.append(b); node=2*node+1+b
        return tuple(z)
    def addresses(z):
        node=0; out=[]
        for b in z:
            out.append(q[node]); node=2*node+1+b
        return out
    V = set(map(run,banks))
    for B in banks:
        actual=run(B)
        # Arbitrary sound transcript restriction, not necessarily the whole bank family.
        U=frozenset(z for z in V if z==actual or rng.randrange(2))
        counts['routing_cases']+=1
        @lru_cache(None)
        def check(H,U):
            assert actual in U
            def paths(P,prefix):
                if len(prefix)==J:
                    yield prefix; return
                A=[tuple(z for z in P if z[len(prefix)]==b) for b in (0,1)]
                for b in (0,1):
                    if A[b] and 2*len(A[b])>=len(A[1-b]):
                        yield from paths(A[b],prefix+(b,))
            worst=0
            for z in paths(U,()):
                counts['hypothetical_paths']+=1
                Q=addresses(z)
                if all(B[a]==b for a,b in zip(Q,z)):
                    assert z==actual
                    worst=max(worst,1); continue
                H1=tuple(sorted(set(H)|set(Q)))
                U1=frozenset(w for w in U if all(B[a]==b for a,b in zip(addresses(w),w) if a in H1))
                assert actual in U1 and 3*len(U1)<=2*len(U)
                counts['mismatch_checks']+=1
                worst=max(worst,1+check(H1,U1))
            return worst
        R=check((),U)
        assert Fraction(3,2)**(R-1)<=len(U)

# Pairwise uniformity of random Toeplitz affine hash, all small pairs.
for m in range(1,4):
    for t in range(1,4):
        seeds=list(product(range(2),repeat=m+2*t-1))
        def hashval(x,seed):
            a=seed[:m+t-1]; b=seed[m+t-1:]
            return tuple((b[i]+sum(a[i-j+m-1]*x[j] for j in range(m)))%2 for i in range(t))
        xs=list(product(range(2),repeat=m))
        for i,x in enumerate(xs):
            for y in xs[i+1:]:
                hist={}
                for seed in seeds:
                    key=(hashval(x,seed),hashval(y,seed)); hist[key]=hist.get(key,0)+1
                assert len(hist)==2**(2*t) and set(hist.values())=={len(seeds)//2**(2*t)}
                counts['hash_pairs']+=1

# Gap tests can return either answer in the ambiguous middle; binary search need not assume monotonicity.
for q in range(1,513):
    q5=q**5
    def search(lo,hi):
        if hi-lo==1:
            e=2**lo
            assert Fraction(q5,8)<e<4*q5
            counts['gap_estimates']+=1
            return
        t=(lo+hi)//2
        if q5>Fraction(2**t,4): search(t,hi)
        if q5<4*2**t: search(lo,t)
    search(0, q5.bit_length()+3)
print(counts, 'discrepancies=0')
