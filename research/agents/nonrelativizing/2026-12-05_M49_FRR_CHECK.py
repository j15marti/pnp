from itertools import product

def mul(a,b,f):
    r=0; d=f.bit_length()-1
    while b:
        if b&1:r^=a
        b>>=1; a<<=1
        if a>>d:a^=f
    return r

def pw(a,e,f):
    r=1
    while e:
        if e&1:r=mul(r,a,f)
        a=mul(a,a,f);e>>=1
    return r

def rem(a,b):
    while a and a.bit_length()>=b.bit_length():a^=b<<(a.bit_length()-b.bit_length())
    return a

def irreducible(f):
    d=f.bit_length()-1
    return all(rem(f,g) for j in range(1,d//2+1) for g in range(1<<j,1<<(j+1)))

def factors(f):
    d=f.bit_length()-1
    return [g for j in range(1,d+1) for g in range(1<<j,1<<(j+1)) if irreducible(g) and rem(f,g)==0]

def mask(x,D,f):
    z=1; u=mul(x,x,f)^x
    for d in range(2,D+1):z=mul(z,1^pw(u,(1<<d)-1,f),f)
    return z

def table(y,xs,f):
    if not xs:return y&1
    n=1<<(len(xs)-1); x=xs[0]
    return mul(1^x,table(y&((1<<n)-1),xs[1:],f),f)^mul(x,table(y>>n,xs[1:],f),f)

if __name__=='__main__':
    checks=0; rings=0; distinct=0
    for D in range(1,6):
        r=1<<(D-1).bit_length()
        for f in range(1<<D,1<<(D+1)):
            gs=factors(f); rings+=1
            for m in (1,2):
                for xs in product(range(1<<D), repeat=m):
                    u=1
                    for x in xs:u=mul(u,mask(x,D,f),f)
                    ys=list(range(1<<(1<<m))) if D<=4 else [0,1,3,5,9,15] if m==2 else range(4)
                    for y in ys:
                        z=pw(mul(table(y,xs,f),u,f),r,f)
                        assert mul(z,z,f)==z
                        for g in gs:
                            v=[rem(x,g) for x in xs]
                            i=0
                            for b in v:i=2*i+b
                            expected=(y>>i)&1 if all(b in (0,1) for b in v) else 0
                            assert rem(z,g)==expected
                        checks+=1
                    distinct+=1
    print(f'{rings} quotient rings; {distinct} query tuples; {checks} circuit evaluations; zero failures')
    # Exhaustive small target fibers: exact decision-tree depth for every parity.
    from functools import lru_cache
    from math import comb
    count=0
    for m in range(1,5):
        M=1<<m
        @lru_cache(None)
        def depth(C,a):
            ys=[y for y in range(M) if C>>y&1]
            vals={(y&a).bit_count()%2 for y in ys}
            if len(vals)<=1:return 0
            best=m
            for i in range(m):
                L=sum(1<<y for y in ys if not(y>>i&1)); R=C^L
                if L and R:best=min(best,1+max(depth(L,a),depth(R,a)))
            return best
        for C in range(1,1<<M):
            Q=max(depth(C,a) for a in range(M))
            assert C.bit_count()<=sum(comb(m,i) for i in range(Q+1))
            count+=1
    print(f'{count} nonlinear parity fibers; zero failures')
