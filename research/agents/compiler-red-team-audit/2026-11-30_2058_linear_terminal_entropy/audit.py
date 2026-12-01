import itertools as it, random, math
R=random.Random(20261130)
def rank(rows,n):
    rows=list(rows); r=0
    for c in range(n):
        p=next((i for i in range(r,len(rows)) if rows[i]>>c&1),None)
        if p is None: continue
        rows[r],rows[p]=rows[p],rows[r]
        for i in range(r+1,len(rows)):
            if rows[i]>>c&1: rows[i]^=rows[r]
        r+=1
    return r

def count_rank(rows,b,n):
    r=rank(rows,n); t=rank([a|(c<<n) for a,c in zip(rows,b)],n+1)
    return 0 if r!=t else 1<<(n-r)

def lit(v,l): return ((v>>(abs(l)-1))&1) ^ (l<0)
def formula(v,terms,cnf):
    return all(any(lit(v,l) for l in t) for t in terms) if cnf else any(all(lit(v,l) for l in t) for t in terms)

def encode(v,terms,cnf):
    if cnf:
        rows=[]; n=0
        for t in terms:
            rows.append(sum(lit(v,l)<<(n+j) for j,l in enumerate(t))); n+=len(t)
        return rows,[1]*len(rows),n
    n=len(terms); rows=[(1<<n)-1]; b=[1]
    for j,t in enumerate(terms):
        for l in t: rows.append((1-lit(v,l))<<j); b.append(0)
    return rows,b,n

def dual(ts): return [[-x for x in t] for t in ts]
checks=0; countchecks=0; games=0
for _ in range(500):
    n=R.randint(1,5); m=R.randint(0,4); ts=[[R.choice([-1,1])*R.randint(1,n) for _ in range(R.randint(0,3))] for _ in range(m)]
    for cnf in [False,True]:
        truth=[]; ex=[]; un=[]
        for v in range(1<<n):
            a,b,w=encode(v,ts,cnf); c=count_rank(a,b,w)
            d,e,z=encode(v,dual(ts),not cnf); cc=count_rank(d,e,z)
            truth.append(formula(v,ts,cnf)); ex.append(c>0);un.append(cc==0)
            assert truth[-1]==ex[-1]==un[-1];checks+=1
            if w<=8:
                assert c==sum(all((x&u).bit_count()%2==y for x,y in zip(a,b)) for u in range(1<<w));countchecks+=1
        def qeval(xs,qs):
            if not qs:return xs[0]
            h=len(xs)//2; f=any if qs[0] else all
            return f((qeval(xs[:h],qs[1:]),qeval(xs[h:],qs[1:])))
        for qs in [tuple((j+i)%2 for j in range(n)) for i in range(2)]:
            assert qeval(truth,qs)==qeval(ex,qs)==qeval(un,qs);games+=1
pchecks=0; permtotal=0
for m in range(1,8):
    seen=set(); bits=(m-1).bit_length()
    for p in it.permutations(range(m)):
        sig=tuple(all(i!=k or ((p[k]>>j)&1) for k in range(m)) for i in range(m) for j in range(bits))
        assert sig not in seen;seen.add(sig);permtotal+=1;pchecks+=m*bits
    assert len(seen)==math.factorial(m)
print(dict(pointwise_checks=checks,brute_count_checks=countchecks,causal_games=games,permutations=permtotal,permutation_history_probes=pchecks,discrepancies=0))

def val(poly,x):return sum((m&x)==m for m in poly)%2
def basis(vectors,n):
    b={}
    for x in vectors:
        while x:
            p=x.bit_length()-1
            if p in b:x^=b[p]
            else:b[p]=x;break
    return list(b.values())
def radical_test(polys,n):
    def polar(p,x,y):return val(p,x^y)^val(p,x)^val(p,y)^val(p,0)
    r=basis((x for x in range(1<<n) if all(polar(p,x,1<<j)==0 for p in polys for j in range(n))),n)
    b=r[:]; comp=[]
    for j in range(n):
        if len(basis(b+[1<<j],n))>len(b):b.append(1<<j);comp.append(1<<j)
    def word(bs,i):
        x=0
        for j,b in enumerate(bs):
            if i>>j&1:x^=b
        return x
    rows=[sum((val(p,z)^val(p,0))<<j for j,z in enumerate(r)) for p in polys]
    total=sum(count_rank(rows,[val(p,word(comp,i)) for p in polys],len(r)) for i in range(1<<len(comp)))
    assert total==sum(all(val(p,x)==0 for p in polys) for x in range(1<<n))
    return len(r)
rr=0
for _ in range(300):
    n=R.randint(1,7); polys=[]; h=R.randint(0,n)
    for _ in range(R.randint(0,6)):
        mons=[0]+[1<<j for j in range(n)]+[(1<<j)|(1<<k) for j in range(h) for k in range(j)]
        polys.append([m for m in mons if R.randrange(2)])
    rr+=radical_test(polys,n)
print(dict(radical_systems=300,total_radical_dimension=rr,discrepancies=0))
import hashlib
def nullspace(rows,n):
    rows=list(rows); piv=[]; r=0
    for j in range(n):
        p=next((i for i in range(r,len(rows)) if rows[i]>>j&1),None)
        if p is None:continue
        rows[r],rows[p]=rows[p],rows[r]
        for i in range(len(rows)):
            if i!=r and rows[i]>>j&1:rows[i]^=rows[r]
        piv.append(j);r+=1
    return [(1<<j)|sum(((rows[i]>>j)&1)<<p for i,p in enumerate(piv)) for j in range(n) if j not in piv]
def native_poly(cs,n):
    ker=nullspace([sum(1<<i for i in c) for c in cs],n); h=len(ker)
    lab=[1|sum(((b>>i)&1)<<(j+1) for j,b in enumerate(ker)) for i in range(n)]
    def affine(a):return [0] * (a&1)+[1<<j for j in range(h) if a>>(j+1)&1]
    ps=[]
    for a,b,c in cs:
        terms=set()
        for u in affine(lab[a]):
            for v in affine(lab[b]):
                w=u|v
                if w in terms:terms.remove(w)
                else:terms.add(w)
        ps.append(list(terms))
    return ps,h,ker
def ring(ns):
    offsets=[0]
    for n in ns: offsets.append(offsets[-1]+n)
    out=[]
    for j,n in enumerate(ns):
        o=offsets[j]
        for i in range(n):
            c=[o+(i-1)%n,o+i,o+(i+1)%n]
            if i==0:c[1]=offsets[(j-1)%len(ns)]+1
            if i==1:c[1]=offsets[(j+1)%len(ns)]
            out.append(c)
    return out,offsets[-1]
controls=[]
for n in [6,12,24,48,96]:controls.append(([[ (j-1)%n,j,(j+1)%n] for j in range(n)],n,3,'prism'))
for t in [1,2,3,5]:
    r=3*t+1
    for a,b,label in [(r,r,1),(r-1,r+1,0)]:
        c,n=ring([4]*a+[8]+[4]*b+[8]);controls.append((c,n,label,'ring'))
for cs,n,want,kind in controls:
    ps,h,ker=native_poly(cs,n)
    rr=radical_test(ps,h)
    count=0
    for k in range(1<<h):
        x=(1<<n)-1
        for j,b in enumerate(ker):
            if k>>j&1:x^=b
        ok=all(sum(x>>i&1 for i in c)==1 for c in cs)
        assert ok==all(val(p,k)==0 for p in ps)
        count+=ok
    assert count==want
    enc=(f'p exact1 {n} {len(cs)}\n'+''.join(' '.join(str(i+1) for i in sorted(c))+' 0\n' for c in cs)).encode()
    print(kind,n,8*len(enc),hashlib.sha256(enc).hexdigest(),h,rr,count)
