"""Finite checks for rank-width variable-stop recovery; no asymptotic benchmark."""
from itertools import product
import math, random

MOD={2:0b111,3:0b1011,4:0b10011}
def mul(x,y,n):
    z=0
    while y:
        if y&1:z^=x
        y>>=1;x<<=1
        if x>>n:x^=MOD[n]
    return z

def power(x,k,n):
    a=1
    while k:
        if k&1:a=mul(a,x,n)
        x=mul(x,x,n);k>>=1
    return a

def matrix(coefs,n):
    r=0
    for j in range(n):
        y=0
        for i,a in enumerate(coefs):y^=mul(a,power(1<<j,1<<i,n),n)
        r|=y<<(j*n)
    return r

def rank(x,n):
    piv={}
    for i in range(n):
        r=(x>>(i*n))&((1<<n)-1)
        while r:
            j=r.bit_length()-1
            if j in piv:r^=piv[j]
            else:piv[j]=r;break
    return len(piv)

def fwht(a):
    a=a[:];h=1
    while h<len(a):
        for i in range(0,len(a),2*h):
            for j in range(i,i+h):a[j],a[j+h]=a[j]+a[j+h],a[j]-a[j+h]
        h*=2
    return a

def bitmask(c,N):return sum(1<<x for x in range(N) if (c&x).bit_count()&1)

def main():
    rng=random.Random(49018);counts={}
    for n in (2,3,4):
        for k in range(1,min(n,2)+1):
            code={matrix(a,n) for a in product(range(1<<n),repeat=k)}
            assert len(code)==1<<(n*k)
            for c in code-{0}:
                assert rank(c,n)>=n-k+1
                counts['code_rank']=counts.get('code_rank',0)+1
    n=4;d=2
    for coords in product(range(4),repeat=2*d):
        coeff=[]
        for idx in range(n*n):
            c=1
            for j,a in enumerate(coords):c=mul(c,a if (idx>>j)&1 else 1^a,2)
            coeff.append(c)
        for v in range(4):
            r=sum(((v&c).bit_count()&1)<<i for i,c in enumerate(coeff))
            assert rank(r,n)<=2
            counts['field_rank']=counts.get('field_rank',0)+1
    n=3;N=1<<(n*n);ranks=[rank(c,n) for c in range(N)];qs=[c for c in range(1,N) if ranks[c]==1]
    def tree(depth):
        if not depth or rng.randrange(4)==0:return rng.choice([-1,0,1])
        return rng.choice(qs),tree(depth-1),tree(depth-1)
    def evaluate(t,x):
        while isinstance(t,tuple):t=t[1+((t[0]&x).bit_count()&1)]
        return t
    for _ in range(400):
        b=rng.randrange(1,4);t=tree(b);spectrum=fwht([evaluate(t,x) for x in range(N)])
        assert all(v==0 or ranks[c]<=b for c,v in enumerate(spectrum))
        counts['adaptive_support']=counts.get('adaptive_support',0)+1
    code=[matrix([a],n) for a in range(1<<n)];masks={c:bitmask(c,N) for c in set(code+qs)};full=(1<<N)-1
    for _ in range(1000):
        size=rng.randrange(1,N+1);F=sum(1<<x for x in rng.sample(range(N),size));tot=0
        for c in code:
            target=masks[c];best=0
            for q in qs:
                valid=0
                for fiber in (F&masks[q],F&(full^masks[q])):
                    if not (fiber&target) or not (fiber&(full^target)):valid+=fiber.bit_count()
                best=max(best,valid)
            tot+=best
        assert tot*tot<=size*len(code)*N
        counts['exact_abort_fiber']=counts.get('exact_abort_fiber',0)+1
    for n in range(1,17):
        M=n*n
        hs=[M*i/100 for i in range(101)]
        for h in hs:
            for e in (0,.1,.25,.5,.75):
                t=(M-h)/(2*n);a=max(0,1-2*e)
                total=sum(max(0,a-2**(-(M-h-2*n*b)/2)) for b in range(math.ceil(t)))
                assert total+2+1e-9>=a*t
                counts['tail_sum']=counts.get('tail_sum',0)+1
    print(counts,'total=',sum(counts.values()),'failures=0')
if __name__=='__main__':main()
