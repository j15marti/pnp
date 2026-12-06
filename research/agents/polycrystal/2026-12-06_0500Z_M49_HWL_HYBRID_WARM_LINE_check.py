from itertools import product
from random import Random
from fractions import Fraction

rng = Random(490506)
counts = dict(agreement=0, line=0, subspace=0, moment=0, threshold=0, sharpness=0)

def field(b, mod):
    q = 1 << b
    def mul(a,c):
        r=0
        while c:
            if c&1: r ^= a
            c >>= 1; a <<= 1
            if a&q: a ^= mod
        return r
    def tr(a):
        r=0
        for _ in range(b): r ^= a; a=mul(a,a)
        assert r in (0,1)
        return r
    lam=next(a for a in range(q) if tr(a)==1)
    return q,mul,lambda a:tr(mul(lam,a))

for b,mod in [(2,7),(3,11),(4,19),(5,37)]:
    q,mul,tr=field(b,mod)
    # Test power sums on random affine binary subspaces, including non-subfields.
    for _ in range(30):
        U={0}
        for v in rng.sample(range(1,q),rng.randrange(b+1)):
            U |= {u^v for u in U}
        a=rng.randrange(q); A=[a^u for u in U]
        powers=[1]*len(A)
        for d in range(len(A)-1):
            total=0
            for x in powers: total ^= x
            assert total==0
            counts['subspace']+=1
            powers=[mul(x,y) for x,y in zip(powers,A)]
    # For every inadmissible small hybrid parameter pair, construct a failing line.
    for n in range(1,8):
        for k in range(n+1):
            m=n-k; rank=min(k,b); size=1<<(b-rank)
            if size>=m+2: continue
            dirs=[1<<i if i<rank else 0 for i in range(k)]
            U=[t for t in range(q) if all(tr(mul(t,x))==0 for x in dirs)]
            assert len(U)==size
            d=size-1
            def powf(t,j):
                out=1
                for _ in range(j): out=mul(out,t)
                return out
            S=0
            for t in U: S ^= powf(t,d)
            assert S!=0 and d<=m
            c=next(c for c in range(q) if tr(mul(c,S))==1) if d else 1
            assert tr(mul(c,S))==1
            dirs += ([c]+[1]*(d-1) if d else [])+[0]*(m-d)
            # f(x)=indicator(first k bits all zero)*product(first d residual bits).
            ans=0
            for t in range(q):
                z=[mul(t,x) for x in dirs]
                if any(tr(x) for x in z[:k]): continue
                val=1
                for x in z[k:k+d]: val=mul(val,x)
                ans ^= tr(val)
            assert ans==1
            counts['sharpness']+=1
    for n in range(1,6):
        for k in range(min(n,b-1)+1):
            m=n-k
            if (1<<(b-k)) < m+2: continue
            for _ in range(3):
                f=[rng.randrange(2) for _ in range(1<<n)]
                def H(z):
                    prefix=sum(tr(z[i])<<i for i in range(k))
                    out=0
                    for u in range(1<<m):
                        if not f[prefix | (u<<k)]: continue
                        w=1
                        for i in range(m): w=mul(w,z[k+i] ^ (0 if (u>>i)&1 else 1))
                        out ^= w
                    return tr(out)
                for a in product(range(2),repeat=n):
                    assert H(a)==f[sum(x<<i for i,x in enumerate(a))]
                    counts['agreement']+=1
                for _ in range(40):
                    a=[rng.randrange(q) for _ in range(n)]; x=[rng.randrange(q) for _ in range(n)]
                    s=0
                    for t in range(q): s ^= H([v^mul(t,w) for v,w in zip(a,x)])
                    assert s==0
                    counts['line']+=1
# Exact moment lower bound for all possible support sizes and q-1 distinct samples
# of a uniformly random affine line. Pairwise uniformity proved in note.
for q in (2,4,8,16,32):
    for n in range(1,4):
        V=q**n; L=(V-1)//(q-1)
        for s in range(L+1,V+1):
            r=q-1; mu=Fraction(r*s,V)
            second=mu*(1+Fraction((r-1)*(s-1),V-1))
            assert mu*mu/second>=Fraction(1,2)
            counts['moment']+=1
        K=2**n
        assert (K*(L+1)<=V)==(q>=2*K)
        counts['threshold']+=1
print(counts, 'total', sum(counts.values()))
