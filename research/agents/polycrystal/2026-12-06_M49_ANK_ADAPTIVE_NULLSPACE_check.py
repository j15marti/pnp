from itertools import product,combinations
import random
rng=random.Random(49)
checks={'kernel_restore':0,'hybrid':0,'menu':0,'entropy_capacity':0}
MOD={2:7,3:11,4:19,5:37}
def mul(a,b,k):
    z=0
    while b:
        if b&1:z^=a
        b>>=1;a<<=1
        if a>>k:a^=MOD[k]
    return z
# ell is coefficient of 1: ell(1)=1, nonzero linear.
def ell(a):return a&1
def inv(a,b):return next(t for t in range(1,1<<b) if mul(a,t,b)==1)
def span(xs):
    S={0}
    for x in xs:S|={s^x for s in S}
    return S
def rank(xs):return len(span(xs)).bit_length()-1
def kernel(xs,b):return {t for t in range(1<<b) if all(not ell(mul(t,x,b)) for x in xs)}
def evalhyb(z,k,truth,b):
    m=len(z)-k; fixed=sum(ell(v)<<i for i,v in enumerate(z[:k])); acc=0
    for u in range(1<<m):
        v=truth[fixed|(u<<k)]
        for i,x in enumerate(z[k:]):v=mul(v,x if (u>>i)&1 else 1^x,b)
        acc^=v
    return ell(acc)
for b in (2,3,4,5):
    q=1<<b
    for k in range(1,b):
        samples=list(product(range(q),repeat=k)) if q**k<=4096 else [tuple(rng.randrange(q) for _ in range(k)) for _ in range(1024)]
        for x in samples:
            U=kernel(x,b);assert len(U)==1<<(b-rank(x))
            t=min(U-{0});s=inv(t,b);a=tuple(rng.randrange(2) for _ in x)
            y=tuple(ai^mul(t,xi,b) for ai,xi in zip(a,x));assert tuple(map(ell,y))==a
            assert tuple(mul(s,yi^ai,b) for yi,ai in zip(y,a))==x
            checks['kernel_restore']+=1
        # For uniform dirty x, count exact admissibility of a fixed l-dimensional subspace.
        for l in range(1,b+1):
            U=span([1<<i for i in range(l)]);allowed=sum(all(not ell(mul(t,x,b)) for t in U) for x in range(q));assert allowed==1<<(b-l)
            assert allowed**k==1<<((b-l)*k);checks['entropy_capacity']+=1
    for k in range(b):
        for m in range(0,min(5,2**(b-k)-2)+1):
            l=(m+1).bit_length() # ceil(log2(m+2))
            for _ in range(80):
                x=tuple(rng.randrange(q) for _ in range(k+m));a=tuple(rng.randrange(2) for _ in x);truth=[rng.randrange(2) for _ in range(1<<(k+m))]
                ker=kernel(x[:k],b);basis=[]
                for t in sorted(ker):
                    if t not in span(basis):basis.append(t)
                    if len(basis)==l:break
                assert len(basis)==l;U=span(basis);out=0
                for t in U-{0}:out^=evalhyb(tuple(ai^mul(t,xi,b) for ai,xi in zip(a,x)),k,truth,b)
                assert out==truth[sum(ai<<i for i,ai in enumerate(a))];checks['hybrid']+=1
# Exhaustive all nonempty menus in F2^b, test each possible kernel.
for b in (2,3,4):
    q=1<<b
    for k in range(1,b):
        kernels=set()
        for rows in combinations(range(1,q),k):
            if rank(rows)==k:kernels.add(sum(1<<(t-1) for t in kernel(rows,b)-{0}))
        optimum=q
        for mask in range(1,1<<(q-1)):
            if all(mask&K for K in kernels):optimum=min(optimum,mask.bit_count())
            checks['menu']+=1
        assert optimum==(1<<(k+1))-1,(b,k,optimum)
print(checks,'total',sum(checks.values()))
