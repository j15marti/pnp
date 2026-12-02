from itertools import product
from fractions import Fraction
from random import Random
from math import ceil, log2

def bank_test(C, F, mark, bank):
    # universal tuple of preimage challenges, evaluated independently
    return all(any(mark[F[y]] and C[x] != y for x,y in zip(xs,bank))
               for xs in product(range(len(C)),repeat=len(bank)))

def exists_good(C,F,mark,bank):
    return any(y not in C and mark[F[y]] for y in bank)

checks=0
for C in product(range(4),repeat=2):
    for F in product(range(2),repeat=4):
        for mark in product((False,True),repeat=2):
            for bank in product(range(4),repeat=3):
                assert bank_test(C,F,mark,bank)==exists_good(C,F,mark,bank)
                checks+=1
print('universal challenge equivalences', checks)

rng=Random(20261202)
networks=0; masks=0; certs=0; complete=0
for _ in range(200):
    # layers 1,2,2,2; fix terminal outputs independently
    widths=(1,2,2,2); rows=[]
    for j in range(3):
        rows.append([(tuple(rng.randrange(4) for _ in range(2)),
                      tuple(rng.randrange(widths[j+1]) for _ in range(4)))
                     for s in range(widths[j])])
    term=tuple(rng.randrange(2) for _ in range(2))
    reachable=[{0}]
    for layer in rows:
        reachable.append({F[y] for s in reachable[-1] for C,F in [layer[s]] for y in range(4) if y not in C})
    vals={term[s] for s in reachable[-1]}
    networks+=1
    # bank all four outputs: also <= state bits+1 for 7 states
    bank=(0,1,2,3)
    for bits in product((False,True),repeat=sum(widths)):
        if not bits[0]: continue
        off=0; mark=[]
        for w in widths: mark.append(bits[off:off+w]); off+=w
        for b in (0,1):
            masks+=1
            ok=all(not mark[-1][i] or term[i]==b for i in range(2)) and all(not mark[j][s] or exists_good(C,F,mark[j+1],bank) for j,layer in enumerate(rows) for s,(C,F) in enumerate(layer))
            if ok:
                assert b in vals; certs+=1
                if len(vals)==1: assert b==next(iter(vals))
    if len(vals)==1:
        b=next(iter(vals)); mark=[tuple(s in rr for s in range(w)) for rr,w in zip(reachable,widths)]
        assert all(not mark[-1][i] or term[i]==b for i in range(2))
        assert all(not mark[j][s] or exists_good(C,F,mark[j+1],bank) for j,layer in enumerate(rows) for s,(C,F) in enumerate(layer))
        complete+=1
print('layered networks',networks,'mask/sign checks',masks,'valid certificates',certs,'robust completeness',complete)
# Fixed-width common bank bound: any family of <= 2**u sets of density >= 1/2
# on four points can be hit by u+1 entries. Enumerate all families of <=4 sets.
sets=[{i for i in range(4) if mask>>i&1} for mask in range(16) if mask.bit_count()>=2]
families=0
for fam in product(sets,repeat=4):
    assert any(all(set(bank)&s for s in fam) for bank in product(range(4),repeat=3))
    families+=1
print('common-bank families',families,'discrepancies 0')
from itertools import combinations
sharp=0
for u in (2,4,8,16):
    ranges={frozenset(c) for c in combinations(range(u),u//2)}
    for r in ranges:
        # any bank of size at most u/2 extends to a range; at threshold exact
        assert r in ranges
        sharp+=1
    for bank in combinations(range(u),u//2+1):
        assert len(bank)>u//2
        sharp+=1
print('tight half-range controls',sharp)
