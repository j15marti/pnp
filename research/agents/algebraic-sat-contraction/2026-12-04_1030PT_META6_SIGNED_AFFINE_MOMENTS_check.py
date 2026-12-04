import itertools as it, random, math
rng=random.Random(20261204)
def rank(rows):
    piv={}
    for a in rows:
        while a:
            i=a.bit_length()-1
            if i in piv: a ^= piv[i]
            else: piv[i]=a; break
    return len(piv)
def count(eqs,d):
    r=rank(a for a,b in eqs)
    rr=rank(a|(b<<d) for a,b in eqs)
    return 0 if r!=rr else 1<<(d-r)
def ok(eqs,x):return all((a&x).bit_count()%2==b for a,b in eqs)
def shift_pieces(m,offset,sign):
    for k in range(m+1):
        fixed=[(1<<(offset+i),int(sign==1)) for i in range(k)]
        if k<m: fixed.append((1<<(offset+k),int(sign==-1)))
        yield fixed, ((1<<min(k+1,m))-1)<<offset
def range_pieces(m,t):
    lo=1
    while lo<=t:
        span=lo&-lo
        while lo+span-1>t:span//=2
        low=span.bit_length()-1
        yield [(1<<i,(lo>>i)&1) for i in range(low,m)]
        lo+=span
def moved(eqs,mask):return [(a,b^((a&mask).bit_count()%2)) for a,b in eqs]
def defect_count(m,t,cover,rule,weights=None):
    if weights is None:weights=[1]*len(cover)
    q=4; d=2*m
    g=lambda a: (a&1)^((rule>>(a>>1))&1)
    coef=[sum((-1)**((j^i).bit_count())*g(i) for i in range(16) if i&j==i) for j in range(16)]
    result=0; nonempty=0
    for p,(a,ma),(b,mb),(c,mc) in it.product(range_pieces(m,t),shift_pieces(m,0,-1),shift_pieces(m,m,-1),shift_pieces(m,m,1)):
        base=p+a+b+c
        if not count(base,d):continue
        nonempty+=1
        shifts=[0,ma^mb,ma,ma^mc]
        for j,cf in enumerate(coef):
            if not cf:continue
            opts=[ [(w,moved(eq,shifts[i])) for w,eq in zip(weights,cover)] for i in range(q) if (j>>i)&1]
            for chosen in it.product(*opts):
                eq=base+[e for w,l in chosen for e in l]
                result+=cf*math.prod(w for w,l in chosen)*count(eq,d)
    return result,nonempty

def truth_rank(H,A,k):
    B=[i for i in range(k) if i not in A]
    def synd(bits,idx):
        a=sum(((bits>>j)&1)<<i for j,i in enumerate(idx))
        return sum(((a&h).bit_count()%2)<<j for j,h in enumerate(H))
    U=[synd(i,A) for i in range(1<<len(A))]
    V=[synd(i,B) for i in range(1<<len(B))]
    rows=[sum(int(u==v)<<j for j,v in enumerate(V)) for u in U]
    ra=rank(sum(((h>>i)&1)<<j for j,h in enumerate(H)) for i in A)
    rb=rank(sum(((h>>i)&1)<<j for j,h in enumerate(H)) for i in B)
    rh=rank(H)
    return rank(rows),1<<(ra+rb-rh)
rank_tests=0
for k in [2,4,6,8]:
    for _ in range(25):
        H=[rng.randrange(1<<k) for _ in range(k//2)]
        for A in it.combinations(range(k),k//2):
            a,b=truth_rank(H,A,k);assert a==b,(H,A,a,b);rank_tests+=1
print('rank_tests',rank_tests)
checks=0;pieces=0
for _ in range(120):
    m=rng.choice([2,3]); L=1<<m;t=rng.randrange(1,L);d=2*m
    # unique two-bit prefix makes cover pairwise disjoint, random extra equations
    cover=[]
    for tag in rng.sample(range(4),rng.randrange(1,4)):
        cover.append([(1<<i,(tag>>i)&1) for i in range(2)]+[(rng.randrange(1,1<<d),rng.randrange(2)) for _ in range(rng.randrange(3))])
    rule=rng.randrange(256)
    h=lambda u,j:int(any(ok(e,u|(j<<m)) for e in cover))
    want=sum(h(u,j)^((rule>>(h(u-1,(j-1)%L)+2*h(u-1,j)+4*h(u-1,(j+1)%L)))&1) for u in range(1,t+1) for j in range(L))
    got,np=defect_count(m,t,cover,rule)
    assert got==want,(m,t,rule,cover,got,want)
    checks+=1;pieces+=np
print('history_checks',checks,'nonempty_carry_cells',pieces,'discrepancies',0)

# arbitrary overlaps and negative coefficients
booleanity=0;zeros=0;signed_checks=0; signed_pieces=0
for _ in range(500):
    d=rng.randrange(2,9);K=rng.randrange(1,7)
    covers=[[(rng.randrange(1,1<<d),rng.randrange(2)) for _ in range(rng.randrange(4))] for _ in range(K)]
    w=[rng.randrange(-3,4) for _ in covers]
    f=[sum(wi*ok(A,x) for wi,A in zip(w,covers)) for x in range(1<<d)]
    sum1=sum(wi*count(A,d) for wi,A in zip(w,covers))
    sum2=sum(wi*wj*count(A+B,d) for wi,A in zip(w,covers) for wj,B in zip(w,covers))
    assert sum2==sum(v*v for v in f) and (sum2==0)==all(v==0 for v in f); zeros+=1
    assert sum2-sum1==sum(v*(v-1) for v in f) and (sum2==sum1)==all(v in (0,1) for v in f); booleanity+=1
for _ in range(60):
    m=2;L=1<<m;d=2*m;t=rng.randrange(1,L);rule=rng.randrange(256)
    A=[(rng.randrange(1,1<<d),rng.randrange(2)) for _ in range(rng.randrange(1,4))]
    B=[(rng.randrange(1,1<<d),rng.randrange(2)) for _ in range(rng.randrange(1,4))]
    # union represented by two positive affine terms and a negative overlap term
    cover=[A,B,A+B];w=[1,1,-1]
    if rng.randrange(2): cover=[[]]+cover;w=[1]+[-v for v in w]
    h=lambda u,j:sum(wi*ok(A,u|(j<<m)) for wi,A in zip(w,cover))
    want=sum(h(u,j)^((rule>>(h(u-1,(j-1)%L)+2*h(u-1,j)+4*h(u-1,(j+1)%L)))&1) for u in range(1,t+1) for j in range(L))
    got,np=defect_count(m,t,cover,rule,w);assert got==want; signed_checks+=1;signed_pieces+=np
print('gram_zero_checks',zeros,'booleanity_checks',booleanity,'signed_history_checks',signed_checks,'signed_carry_cells',signed_pieces,'discrepancies',0)
