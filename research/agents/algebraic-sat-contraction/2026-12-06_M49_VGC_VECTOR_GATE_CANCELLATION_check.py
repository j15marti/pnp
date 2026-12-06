from itertools import product
from fractions import Fraction
from random import Random
from functools import lru_cache

def mul(a,b,m,poly):
    c=0
    while b:
        if b&1:c^=a
        b>>=1;a<<=1
        if a>>m:a^=poly
    return c

def parity(x):return x.bit_count()&1

def bound(m,g,s=0):
    return min([Fraction(1)]+[Fraction(2**s,2**k)*(1+(2**k-1)*min(Fraction(1),Fraction(2)**(max(0,g-m+k)-m))) for k in range(1,m+1)])

def run():
    counts={'walsh':0,'affine_maps':0,'one_and_circuits':0,'random_circuits':0,'frontier':0,'game':0,'vector_query_dp':0,'endpoint':0};opt={}
    for m,poly in [(1,3),(2,7),(3,11)]:
        n=2*m;N=1<<n;mask=(1<<N)-1
        target=[mul(i&((1<<m)-1),i>>m,m,poly) for i in range(N)]
        out=[sum(((z>>j)&1)<<i for i,z in enumerate(target)) for j in range(m)]
        aff=[sum((parity(a&i)^b)<<i for i in range(N)) for a in range(N) for b in range(2)]
        for a in range(1,1<<m):
            phase=sum(parity(a&z)<<i for i,z in enumerate(target))
            for f in aff:
                assert abs(N-2*(f^phase).bit_count())==1<<m;counts['walsh']+=1
        def success(gs):
            err=0
            for a,b in zip(gs,out):err|=a^b
            return N-err.bit_count()
        best=max(success(fs) for fs in product(aff,repeat=m));counts['affine_maps']+=len(aff)**m
        assert Fraction(best,N)==bound(m,0)==Fraction(2**(m+1)-1,2**(2*m));opt[(m,0)]=best
        if m<=2:
            products={a&b for a in aff for b in aff}
            best=0
            for a in products:
                space=set(aff)|{a^v for v in aff}
                for fs in product(space,repeat=m):
                    p=success(fs);assert Fraction(p,N)<=bound(m,1);best=max(best,p);counts['one_and_circuits']+=1
            opt[(m,1)]=best
        rng=Random(20261205+m)
        for g in range(0,2*m+1):
            for s in range(m+1):
                for _ in range(60):
                    helpers=[rng.getrandbits(N) for i in range(s)]
                    basis=[mask]+[sum(((i>>j)&1)<<i for i in range(N)) for j in range(n)]+helpers
                    def lin():
                        v=0
                        for a in basis:
                            if rng.getrandbits(1):v^=a
                        return v
                    for _ in range(g):basis.append(lin()&lin())
                    fs=[lin() for _ in range(m)]
                    assert Fraction(success(fs),N)<=bound(m,g,s);counts['random_circuits']+=1
        label_masks=[sum((z==j)<<i for i,z in enumerate(target)) for j in range(1<<m)]
        linear_masks=aff[2::2]
        @lru_cache(None)
        def dp(A,q):
            best=max((A&b).bit_count() for b in label_masks)
            if q and best<A.bit_count():
                seen=set()
                for b in linear_masks:
                    L=A&b;R=A^L
                    if not L or not R or min(L,R) in seen:continue
                    seen.add(min(L,R))
                    best=max(best,dp(L,q-1)+dp(R,q-1))
                    if best==A.bit_count():break
            return best
        assert dp(mask,2*m-1)==N-(1<<(m-1))
        assert dp(mask,2*m)==N
        counts['vector_query_dp']+=dp.cache_info().currsize
        for i in range(N):
            x=i&((1<<m)-1);y=i>>m;d=x^y
            # First measure d. If d != 0, the remaining map x -> x^2+d*x
            # has kernel {0,d}; if d==0, drop one bit of x and guess it 0.
            if d:
                assert mul(x,x,m,poly)^mul(d,x,m,poly)==target[i]
                assert mul(x^d,x^d,m,poly)^mul(d,x^d,m,poly)==target[i]
            else:
                assert (mul(x&~1,x&~1,m,poly)==target[i])==(x&1==0)
            counts['endpoint']+=1
        # game root: tiny arbitrary predicate tables (one a-bit and b-bit), fixed decision bit D
        for table in range(16):
            for D in range(2):
                expected=bool(D and any(all((table>>(2*a+b))&1 for b in range(2)) for a in range(2)))
                actual=any(all((D and ((table>>(2*a+b))&1)) or c!=mul(u,v,m,poly) for b in range(2) for c in range(1<<m)) for a in range(2) for u in range(1<<m) for v in range(1<<m))
                assert actual==expected;counts['game']+=1
    for m in range(1,41):
        for s in range(m):
            for g in range(max(0,2*m-1-2*s)):
                assert bound(m,g,s)<1;counts['frontier']+=1
    print(counts, 'optimum exact agreement counts:',opt, 'total:',sum(counts.values()))
if __name__=='__main__':run()
