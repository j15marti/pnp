from itertools import product
from math import comb

def rank(rows):
    B={}
    for row in rows:
        while row:
            i=row.bit_length()-1
            if i in B: row ^= B[i]
            else: B[i]=row; break
    return len(B)

def mul(a,b,q,poly):
    s=0
    while b:
        if b&1: s^=a
        b>>=1; a<<=1
        if a&q: a^=poly
    return s

def shadow(d): return [e for e in range(d+1) if e&d==e]
def admissible(ds,q):
    residues={0}; nonempty=set()
    for d in ds:
        ss=shadow(d)
        nonempty={ (r+e)%(q-1) for r in nonempty for e in ss } | { (r+e)%(q-1) for r in residues for e in ss if e }
        residues |= nonempty
    return 0 not in nonempty

counts={}
for q,n,poly in [(2,3,3),(4,2,7),(4,3,7),(4,4,7),(8,2,11),(8,3,11)]:
    pts=list(product(range(q),repeat=n)); idx={p:i for i,p in enumerate(pts)}
    dirs=[x for x in pts if any(x) and next(v for v in x if v)==1]
    cube=list(product(range(2),repeat=n)); cubeidx={idx[x] for x in cube}
    lines=set(); anchored=set()
    for x in dirs:
        shifts=[tuple(mul(t,v,q,poly) for v in x) for t in range(q)]
        for a in pts:
            line=0
            for s in shifts: line|=1<<idx[tuple(u^v for u,v in zip(a,s))]
            lines.add(line)
            if idx[a] in cubeidx: anchored.add(line)
    # rank difference gives codimension of projected subspace on Boolean cube
    mask=sum(1<<i for i in cubeidx)
    for label,rows in [('global',lines),('anchor',anchored)]:
        codim=rank(rows)-rank(x&~mask for x in rows)
        dim=2**n-codim
        expect=sum(comb(n,i) for i in range(min(n,q-2)+1))
        if label=='global': assert dim==expect,(q,n,dim,expect)
        print(q,n,label,dim,'global expected',expect,'line count',len(rows))
    a=0
    for ds in product(range(q),repeat=n):
        if admissible(ds,q):
            a+=1; assert sum(d!=0 for d in ds)<=q-2
    assert a==len(pts)-rank(lines),(q,n,a,len(pts)-rank(lines))
    counts[q,n]=len(pts)
print('monomial exponent checks',sum(counts.values()))
# Check selector/AND-block degree-gap reduction against exact Boolean Mobius transform.
from random import Random
rng=Random(49); checked=0
for l,m in [(0,1),(0,2),(1,1),(1,2),(2,1),(2,2),(2,3)]:
    k=l+1; q=1<<(m*k).bit_length(); pad=q-1-m*k
    for _ in range(200):
        f=[rng.randrange(2) for i in range(1<<(l+m))]; c=f[:]
        for i in range(l+m):
            for j in range(len(c)):
                if j>>i&1:c[j]^=c[j^(1<<i)]
        deg=max((pad+(j&((1<<l)-1)).bit_count()+k*(j>>l).bit_count() for j,v in enumerate(c) if v),default=-1)
        noodd=all(sum(f[a+(b<<l)] for b in range(1<<m))%2==0 for a in range(1<<l))
        assert (deg<=q-2)==noodd
        checked+=1
print('degree reduction checks',checked)
