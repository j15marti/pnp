"""Finite checks for balanced sumcheck, cheating strategies and shift-cover lemma.
No asymptotic hardness is inferred from these tests.
"""
from itertools import product, combinations
from functools import lru_cache
from fractions import Fraction

def prodmod(vals,p):
    r=1
    for v in vals:r=r*v%p
    return r

checks = dict(root=0, first_message=0, honest=0, wrong_first=0, covers=0, spikes=0)
for n in (1, 2):
    for p in (5, 7, 11):
        S = tuple(range(4)) if p < 11 else tuple(range(8))
        for table in product((0,1), repeat=2**n):
            def F(xs):
                return sum(v * prodmod([x if (i>>j)&1 else 1-x for j,x in enumerate(xs)],p) for i,v in enumerate(table))%p
            def G(vals):
                z,*xs=vals
                f=F(xs)
                return ((1-z)*(1-f)+z*f)%p
            @lru_cache(None)
            def partial(prefix):
                return sum(G(prefix+tail) for tail in product((0,1),repeat=n+1-len(prefix)))%p
            assert partial(())==2**n%p;checks['root']+=1
            c=sum(table)
            a=(2**n-c)%p;b=(2*c-2**n)%p
            for z in range(p):
                assert partial((z,))==(a+b*z)%p;checks['first_message']+=1
            @lru_cache(None)
            def best(prefix,claim):
                if len(prefix)==n+1:
                    return int(G(prefix)==claim)
                return max(sum(best(prefix+(z,), (a+b*z)%p) for z in S)
                           for a in range(p) for b in [(claim-2*a)%p])
            assert best((),2**n%p)==len(S)**(n+1);checks['honest']+=1
            for aa in range(p):
                bb=(2**n-2*aa)%p
                if (aa,bb)==(a,b):continue
                v=sum(best((z,), (aa+bb*z)%p) for z in S)
                assert Fraction(v,len(S)**(n+1)) <= Fraction(n+1,len(S));checks['wrong_first']+=1

# Exhaustively check small shift-cover implication.
for k in (1,2,3):
    U=1<<k
    for mask in range(1<<U):
        A={i for i in range(U) if mask>>i&1}
        if len(A)*(k+1)<U:
            assert all(len(set().union(*[{a^s for a in A} for s in shifts]))<U for shifts in combinations(range(U),min(k+1,U)))
            checks['covers']+=1
        if (U-len(A))**(k+1)<U**k:
            assert any(len(set().union(*[{a^s for a in A} for s in shifts]))==U for shifts in combinations(range(U),min(k+1,U)))
            checks['covers']+=1
# One-node corruption of a zero tree.
for depth in range(2,9):
    for spike in range(2,2**depth):
        val=lambda i:int(i==spike)
        bad=[i for i in range(1,2**depth) if val(i)!=val(2*i)+val(2*i+1)]
        assert set(bad)=={spike,spike//2};checks['spikes']+=1
print(checks, 'total',sum(checks.values()))
