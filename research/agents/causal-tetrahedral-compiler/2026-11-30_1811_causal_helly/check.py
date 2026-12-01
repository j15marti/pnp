from itertools import product
from random import Random

def box_masks(g):
    return sorted({0}|{sum(1<<v for v in range(1<<g) if all(((v>>j)&1) in L[j] for j in range(g))) for L in product(((0,),(1,),(0,1)),repeat=g)})

def global_ok(ds):
    z=ds[0]
    for d in ds[1:]: z &= d
    return z!=0

def pair_ok(ds):
    return all(ds[i]&ds[j] for i in range(len(ds)) for j in range(i,len(ds)))

def direct(tables, supports, h):
    return all(global_ok([t[sum(((u>>j)&1)<<i for i,j in enumerate(s))] for t,s in zip(tables,supports)]) for u in range(1<<h))

def paired(tables,supports):
    for i in range(len(tables)):
        for j in range(i,len(tables)):
            s=sorted(set(supports[i])|set(supports[j])); pos={v:k for k,v in enumerate(s)}
            for u in range(1<<len(s)):
                def val(i):return tables[i][sum(((u>>pos[v])&1)<<k for k,v in enumerate(supports[i]))]
                if not val(i)&val(j):return False
    return True

for g in (1,2,3):
    masks=box_masks(g); c=0
    for ds in product(masks,repeat=3):
        assert global_ok(ds)==pair_ok(ds)
        c+=1
    print('boxes',g,len(masks),c)
falsepos=sum(pair_ok(ds) and not global_ok(ds) for ds in product(range(16),repeat=3))
print('arbitrary 2-bit triples',16**3,'false positives',falsepos)
c=0
for flat in product(range(4),repeat=6):
    ts=[flat[2*i:2*i+2] for i in range(3)]; ss=[(0,),(1,),(2,)]
    assert direct(ts,ss,3)==paired(ts,ss)
    c+=1
print('one guard exhaustive quantified games',c)
rng=Random(20261130); c=0; true=0
for _ in range(10000):
    g=rng.choice([2,3,4]); h=rng.choice([2,3,4]); m=rng.choice([2,3,4,5]); masks=box_masks(g)
    # Include deliberately feasible response boxes as well as arbitrary boxes.
    ss=[tuple(sorted(rng.sample(range(h),rng.randint(1,h)))) for _ in range(m)]
    ts=[[rng.choice(masks) for _ in range(1<<len(s))] for s in ss]
    if _%2==0:
        v=rng.randrange(1<<g)
        ts=[[rng.choice([d for d in masks if (d>>v)&1]) for _ in range(1<<len(s))] for s in ss]
    a=direct(ts,ss,h); b=paired(ts,ss)
    assert a==b
    true+=a;c+=1
print('seeded overlapping histories games',c,'true',true,'false',c-true)
# Fixed-normal robust affine compatibility. Enumerate all vectors in im(H) by XOR.
for _ in range(5000):
    g=rng.randint(1,5); dims=[rng.randint(1,3) for i in range(rng.randint(2,4))]; h=sum(dims)
    cols=[rng.randrange(1<<h) for _ in range(g)]; im={0}
    for col in cols:im|={v^col for v in im}
    bs=[[rng.randrange(1<<d) for u in range(rng.randint(1,4))] for d in dims]
    def pack(words):
        out=0; off=0
        for d,w in zip(dims,words):out|=w<<off;off+=d
        return out
    direct_aff=all(pack(words) in im for words in product(*bs))
    base=pack([b[0] for b in bs]); off=0; test=base in im
    for d,b in zip(dims,bs):
        test &= all(((w^b[0])<<off) in im for w in b);off+=d
    assert direct_aff==test
print('fixed-normal affine independent-history games',5000)
