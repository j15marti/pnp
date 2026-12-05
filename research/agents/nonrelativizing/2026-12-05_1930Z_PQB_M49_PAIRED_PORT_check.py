from itertools import combinations, product
from random import Random

# Each base word has m bits; each address has two copies.
def bit(x,i): return (x>>i)&1
def claim(d,j,i): return bit(d,i//2) ^ (j==i)
def legal(y,d,j,i): return claim(d,j,i)!=bit(y,i//2)
def first(y,d,j,m): return next(i for i in range(2*m) if legal(y,d,j,i))

counts={'paired_admission':0,'visible_bit':0,'missing_pattern_strategy':0,'batch_capacity':0,'round_capacity':0}
# For all small source/claim families, confirm local identity and existential bit recovery.
for m in (2,3):
    words=range(1<<m)
    for y in words:
        for d in words:
            assert all(first(y,d,j,m)==j for j in range(2*m)) == (y==d)
            counts['paired_admission']+=1
        for i in range(m):
            found=any(first(y,d,j,m)==2*i and claim(d,j,2*i)==0 for d in words for j in range(2*m))
            assert found==bool(bit(y,i));counts['visible_bit']+=1
# Exhaust all two-code families with b=1, m=3, J=(0,1), outside bit 2.
for ds in combinations(range(8),2):
    z=next(z for z in range(4) if all((d&3)!=z for d in ds))
    for d in ds:
        t=next(i for i in (0,1) if bit(d,i)!=bit(z,i))
        for j in range(6):
            i=2*t+(j==2*t)
            for y in (z,z|4):
                assert i!=j and legal(y,d,j,i);counts['missing_pattern_strategy']+=1
# Prefix capacity for canonical first mismatch on explicit parity words.
def odd(x): return x.bit_count()%2

def mismatch(y,a,k):
    diff=y^a
    return (diff & -diff).bit_length()-1
rng=Random(49)
for k in range(2,10):
    evens=[x for x in range(1<<k) if not odd(x)]
    odds=[x for x in range(1<<k) if odd(x)]
    for _ in range(80):
        q=rng.randrange(0,min(12,len(odds))+1)
        bank=rng.sample(odds,q)
        tr={tuple(mismatch(y,a,k) for a in bank) for y in evens}
        assert len(tr)<=1+k*q;counts['batch_capacity']+=1
        # Two adaptive rounds with a fresh bank selected by first transcript.
        groups={t:[] for t in tr}
        for y in evens: groups[tuple(mismatch(y,a,k) for a in bank)].append(y)
        q2=rng.randrange(0,min(12,len(odds))+1)
        leaves=0
        for ys in groups.values():
            bank2=rng.sample(odds,q2)
            leaves+=len({tuple(mismatch(y,a,k) for a in bank2) for y in ys})
        assert leaves<=(1+k*q)*(1+k*q2);counts['round_capacity']+=1
# Exact range-restriction theorem: a response set S admits a strategy iff
# S is full or every candidate has at least two unflipped mismatches in S.
counts['range_characterization']=0
counts['full_range_noncoverage']=0
for m in (2,3):
    full=(1<<(2*m))-1
    for y in range(1<<m):
        for d in range(1<<m):
            diff=sum(3<<(2*i) for i in range(m) if bit(y^d,i))
            for S in range(1<<(2*m)):
                actual=all((S & (diff^(1<<j)))!=0 for j in range(2*m))
                predicted=(S==full or (S&diff).bit_count()>=2)
                assert actual==predicted;counts['range_characterization']+=1
        ds=[y^(1<<i) for i in range(m)]
        for S in range(1<<(2*m)):
            actual=all(any(legal(y,d,j,i) and bit(S,i) for i in range(2*m)) for d in ds for j in range(2*m))
            assert actual==(S==full);counts['full_range_noncoverage']+=1
print(counts)
print('All assertions passed.')
