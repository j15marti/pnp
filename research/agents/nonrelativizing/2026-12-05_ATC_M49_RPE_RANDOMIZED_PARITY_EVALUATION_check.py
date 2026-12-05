from itertools import combinations, product
from random import Random
from fractions import Fraction
from math import ceil, log

rng=Random(20261205)
counts={}
def ck(name,cond):
    assert cond,name
    counts[name]=counts.get(name,0)+1

def mul(a,b,k,mod):
    c=0
    while b:
        if b&1: c^=a
        b>>=1; a<<=1
        if a>>k: a^=mod
    return c

def powers(a,N,k,mod):
    p=[1]
    for _ in range(1,N):p.append(mul(p[-1],a,k,mod))
    return p

def coeffs(N,k,mod,a,b):
    return sum((mul(b,p,k,mod)&1)<<i for i,p in enumerate(powers(a,N,k,mod)))

def losses(N,mask):
    L=[0]*N
    for j,(u,v) in enumerate(combinations(range(N),2)):
        if mask>>j&1:L[u]|=1<<v
        else:L[v]|=1<<u
    return L

def est(L,masks,labels):
    return xor(labels[y] for y,l in enumerate(L) if all((l&c).bit_count()%2==0 for c in masks))

def xor(xs):
    t=0
    for x in xs:t^=x
    return t

for N,k,mod in [(4,4,0x13),(8,5,0x25)]:
    F=1<<k
    bank=[coeffs(N,k,mod,a,b) for a in range(F) for b in range(F)]
    for l in range(1,1<<N):
        failures=sum((l&c).bit_count()%2==0 for c in bank)
        roots=sum(xor(p for i,p in enumerate(powers(a,N,k,mod)) if l>>i&1)==0 for a in range(F))
        ck('field_zero_count',failures==F*roots+(F//2)*(F-roots))
        ck('field_error_bound',Fraction(failures,F*F)<=Fraction(5,8))
    for _ in range(200):
        y=rng.randrange(N); L=losses(N,rng.getrandbits(N*(N-1)//2))
        # Force y to win every match, leaving arbitrary nonincident matches.
        for v in range(N):
            if v!=y:L[v]|=1<<y
        L[y]=0
        r=ceil(log(N*16,8/5)); masks=[rng.choice(bank) for _ in range(r)]
        # Independently enumerate the terms of a two-factor product.
        short=masks[:2]; direct=est(L,short,list(range(N)))
        ex=0
        for i,l in enumerate(L):
            for a,b in product(range(N+1),repeat=2):
                f=lambda j,c: 1 if j==0 else (l&c)>>(j-1)&1
                if f(a,short[0]) and f(b,short[1]):ex^=i
        ck('vector_expansion',direct==ex)
        # Shared seed does not alter exact champion inclusion.
        ck('champion_inclusion',all(not ((L[y]&c).bit_count()&1) for c in masks))
        ck('union_bound',(N-1)*Fraction(5,8)**r<=Fraction(1,16))

# Exact evaluation hardness: all truth tables through n=3.
for n in range(1,4):
    N=1<<(n+1)
    for F in range(1<<(1<<n)):
        L=[0]*N
        def key(v):
            cat=0 if v==0 else 1 if v>=N//2 and F>>(v-N//2)&1 else 2 if v==1 else 3
            return cat,v
        for u,v in combinations(range(N),2):
            winner,loser=sorted((u,v),key=key)
            L[loser]|=1<<winner
        order=sorted(range(N),key=key)
        ck('adapter_transitive',all(L[v].bit_count()==j for j,v in enumerate(order)))
        ck('parity_adapter_champion', [i for i,l in enumerate(L) if not l]==[0])
        for r in [1,2,5]:
            ck('parity_adapter_value',est(L,[(1<<N)-1]*r,[int(i==1) for i in range(N)])==F.bit_count()%2)

# Boolean finite differences: any degree <=d restriction to d+1 promotion bits
# misses at least one point of OR. Sample arbitrary coefficient vectors.
for d in range(6):
    k=d+1; mon=[x for x in range(1<<k) if x.bit_count()<=d]
    for _ in range(100):
        chosen=[x for x in mon if rng.getrandbits(1)]
        vals=[xor(int((x&a)==a) for a in chosen) for x in range(1<<k)]
        ck('promotion_degree',xor(vals)==0)
        ck('promotion_error',any(v!=int(x!=0) for x,v in enumerate(vals)))

# Dispute parity tree: every dishonest left-child claim is tested inductively.
# Recursive memo returns whether all adversarial choices preserve honest side.
def duel_check(bits, honest, bad):
    assert honest!=bad and honest==xor(bits)
    if len(bits)==1:return bits[0]==honest
    mid=len(bits)//2; left=bits[:mid]; right=bits[mid:]; hl=xor(left)
    for bl in (0,1):
        if hl!=bl:
            if not duel_check(left,hl,bl):return False
        else:
            hr=honest^hl; br=bad^bl
            if not duel_check(right,hr,br):return False
    return True
for n in [1,2,4,8]:
    for bits in product((0,1),repeat=n):
        h=xor(bits);ck('duel_all_dishonest_branches',duel_check(bits,h,1-h))
print(counts);print('TOTAL',sum(counts.values()),'FAILURES 0')
