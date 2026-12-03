import random,itertools,collections
rng=random.Random(63173)

def fwht(v):
    v=v[:]; h=1
    while h<len(v):
        for i in range(0,len(v),2*h):
            for j in range(i,i+h):
                a,b=v[j],v[j+h];v[j],v[j+h]=a+b,a-b
        h*=2
    return v

# ANF represented as dict of bitmask -> output vector. Scalar Gauss sum
# evaluates pair elimination by substituting each fixed bit into ANF.
def xor(a,b):
    return a^b

def mul_lin(a,b):
    out=0
    for i in range(a.bit_length()):
        if (a>>i)&1:
            for j in range(b.bit_length()):
                if (b>>j)&1: out ^= 1<<(i|j)
    return out

def gauss(p,n):
    active=(1<<n)-1; factor=1
    while True:
        terms=[m for m in range(1<<n) if (p>>m)&1]
        pair=next((m for m in terms if m.bit_count()==2),None)
        if pair is None:
            if any(m for m in terms):return 0
            return (-1 if p&1 else 1)*factor*(1<<active.bit_count())
        a=pair&-pair;b=pair^a; L=M=R=0
        for m in terms:
            if m==pair:continue
            if m&a:L^=1<<(m^a)
            elif m&b:M^=1<<(m^b)
            else:R^=1<<m
        p=R^mul_lin(L,M);active^=pair;factor*=2

def restrict(q,n,prefix):
    k=len(prefix); rem=n-k; p=sum(b<<i for i,b in enumerate(prefix)); out={}
    for m,c in q.items():
        fixed=m&((1<<k)-1)
        if fixed&p==fixed:out[m>>k]=out.get(m>>k,0)^c
    return out,rem

def counts(q,n,a,prefix=()):
    q,n=restrict(q,n,prefix)
    chars=[]
    for lam in range(1<<a):
        p=sum(1<<m for m,c in q.items() if (lam&c).bit_count()%2)
        chars.append(gauss(p,n))
    return [v//(1<<a) for v in fwht(chars)]

def val(q,y):
    v=0
    for m,c in q.items():
        if m&y==m:v^=c
    return v

def rank(q,n,a,y):
    v=val(q,y); off=sum(counts(q,n,a)[:v]); p=[]
    for i in range(n):
        bit=(y>>i)&1
        if bit:off+=counts(q,n,a,tuple(p+[0]))[v]
        p.append(bit)
    return off

def unrank(q,n,a,j):
    c=counts(q,n,a);v=0
    while j>=c[v]:j-=c[v];v+=1
    p=[]
    for i in range(n):
        z=counts(q,n,a,tuple(p+[0]))[v]
        if j<z:p.append(0)
        else:p.append(1);j-=z
    return sum(b<<i for i,b in enumerate(p))

hist=inv=prefix_checks=0
for _ in range(240):
    n=rng.randrange(0,7);a=rng.randrange(1,4)
    q={m:rng.randrange(1<<a) for m in range(1<<n) if m.bit_count()<=2}
    expected=sorted(val(q,y) for y in range(1<<n))
    for k in range(n+1):
        for pre in itertools.product(range(2),repeat=k):
            z=sum(b<<i for i,b in enumerate(pre)); brute=collections.Counter(val(q,y) for y in range(1<<n) if y&((1<<k)-1)==z)
            assert counts(q,n,a,pre)==[brute[v] for v in range(1<<a)];prefix_checks+=1
    ranks=set()
    for y in range(1<<n):
        j=rank(q,n,a,y);ranks.add(j);assert expected[j]==val(q,y);assert unrank(q,n,a,j)==y;inv+=1
    assert len(ranks)==1<<n;hist+=1
for b in range(1,4):
    graphs=set()
    for mat in range(1<<(b*b)):
        outputs=[]
        for y in range(1<<b):
            xy=sum((((mat>>(i*b))&y&((1<<b)-1)).bit_count()%2)<<i for i in range(b))
            outputs.append(y|(xy<<b))
        graphs.add(tuple(sorted(outputs)))
    assert len(graphs)==1<<(b*b)
    print('graph b',b,'distinct',len(graphs))
print('quadratic maps',hist,'prefix histograms',prefix_checks,'rank/unrank checks',inv,'discrepancies 0')
