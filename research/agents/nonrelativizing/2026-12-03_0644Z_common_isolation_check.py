from itertools import combinations
from random import Random
from fractions import Fraction

def values(m, seed):
    # Toeplitz T[i,j] = a[i-j+m-1], i=0,...,m; j=0,...,m-1.
    a = seed & ((1 << (2*m))-1)
    b = seed >> (2*m)
    rows = [sum(((a >> (i-j+m-1)) & 1) << j for j in range(m)) for i in range(m+1)]
    return [sum((((row & x).bit_count() ^ (b >> i)) & 1) << i for i, row in enumerate(rows)) for x in range(1<<m)]

def packed(m, seed, x):
    a = seed & ((1 << (2*m))-1)
    b = seed >> (2*m)
    L = m.bit_length()
    P = sum(((a >> j) & 1) << (j*L) for j in range(2*m))
    Q = sum(((x >> j) & 1) << (j*L) for j in range(m))
    z = P*Q
    return b ^ sum(((z >> ((i+m-1)*L)) & 1) << i for i in range(m+1))

def test():
    counts = dict(packed=0,pair_distributions=0,subsets=0,seed_subset=0,portfolios=0,robust_or=0,safe_masks=0)
    minprob = Fraction(1)
    for m in range(1,4):
        U=1<<m; S=1<<(3*m+1); hist={pair:{} for pair in combinations(range(U),2)}
        masks=[]
        for seed in range(S):
            h=values(m,seed)
            for x,z in enumerate(h):
                assert packed(m,seed,x)==z
                counts['packed']+=1
            for x,y in hist:
                d=hist[x,y]; key=(h[x],h[y]); d[key]=d.get(key,0)+1
            masks.append([sum(1<<x for x,z in enumerate(h) if z & ((1<<k)-1)==0) for k in range(1,m+2)])
        for histo in hist.values():
            assert len(histo)==1<<(2*(m+1)) and set(histo.values())=={S//(1<<(2*(m+1)))}
            counts['pair_distributions']+=1
        for s in range(1,1<<U):
            k=(s.bit_count()-1).bit_length()+1
            num=sum((s & fs[k-1]).bit_count()==1 for fs in masks)
            pr=Fraction(num,S); assert pr>=Fraction(1,8); minprob=min(minprob,pr)
            counts['subsets']+=1; counts['seed_subset']+=S
        all_safe=[f for f in range(1<<U) if f.bit_count()<=1]
        assert len(all_safe)==U+1
        for x in range(U):
            assert [f for f in all_safe if (f>>x)&1]==[1<<x]
            counts['safe_masks']+=1
    rng=Random(20261203)
    for m in range(1,9):
        U=1<<m; n=5
        for _ in range(24):
            sizes=[rng.randrange(U+1) if i%2 else rng.randrange(min(U,8)+1) for i in range(1<<n)]
            pops=[sum(1<<x for x in rng.sample(range(U),sz)) for sz in sizes]
            seeds=[rng.randrange(1<<(3*m+1)) for _ in range(8*(n+1))]
            filters=[]
            for seed in seeds:
                h=values(m,seed)
                filters.extend(sum(1<<x for x,z in enumerate(h) if z&((1<<k)-1)==0) for k in range(1,m+2))
            if any(s and not any((s&f).bit_count()==1 for f in filters) for s in pops):
                continue
            counts['portfolios']+=1
            for s in pops:
                ns=[(s&f).bit_count() for f in filters]
                assert any(v==1 for v in ns)==bool(s)
                assert any(v>=1 for v in ns)==bool(s)
                counts['robust_or']+=2
    print(counts,'minimum exact isolation probability',minprob,'of 192 sampled portfolios, passing',counts['portfolios'])

if __name__=='__main__': test()
