import itertools, random
from collections import Counter
from fractions import Fraction
R=random.Random(20261205)
def edges(n): return list(itertools.combinations(range(n),2))
def rank_basis(vs):
    b={}
    for v in vs:
        while v:
            i=v.bit_length()-1
            if i in b: v^=b[i]
            else: b[i]=v; break
    return b
def rank(vs): return len(rank_basis(vs))
def cols(rows,e): return [sum(((r>>j)&1)<<i for i,r in enumerate(rows)) for j in range(e)]
def pivots(cs):
    p=[]; b=[]
    for j,c in enumerate(cs):
        if rank(b+[c])>len(b): p.append(j); b.append(c)
    return p
def evals(rows,t): return sum(((r&t).bit_count()&1)<<i for i,r in enumerate(rows))
def star(n,y):
    E=edges(n); mask=sum(1<<j for j,e in enumerate(E) if y in e)
    req=sum(1<<j for j,(u,v) in enumerate(E) if y==u)
    return mask,req
def valid(n,y,t):
    mask,req=star(n,y); return t&mask==req
def complete(n,y,rows,target):
    E=edges(n); cs=cols(rows,len(E)); p=pivots(cs); mask,req=star(n,y)
    assert all(not (mask>>j&1) for j in p)
    delta=target^evals(rows,req)
    for bits in range(1<<len(p)):
        patch=sum(1<<j for i,j in enumerate(p) if bits>>i&1)
        if evals(rows,patch)==delta: return req^patch
    raise AssertionError('no completion')
checks=Counter()
for n in range(2,8):
    E=edges(n); e=len(E)
    for _ in range(300):
        rows=[R.getrandbits(e) for _ in range(R.randrange(min(e,7)+1))]
        cs=cols(rows,e); p=pivots(cs); covered=set(v for j in p for v in E[j]); rk=len(p)
        assert len(covered)<=2*rk
        for y in range(n):
            mask,req=star(n,y)
            exceptional=rank([c for j,c in enumerate(cs) if not mask>>j&1])<rk
            assert not exceptional or y in covered
            checks['star rank containment']+=1
            if y not in covered:
                rhs=evals(rows,R.getrandbits(e)); t=complete(n,y,rows,rhs)
                assert valid(n,y,t) and evals(rows,t)==rhs
                assert (t^req).bit_count()<=rk
                checks['sparse completions']+=1
# Exhaustive distributions for randomized adaptive policies. Uniform champion y, uniform nonincident edges.
for n in range(3,6):
    E=edges(n); e=len(E)
    for _ in range(150):
        q=R.randrange(0,min(3,e)+1)
        tree={}; guesses={}
        for d in range(q):
            for h in range(1<<d): tree[d,h]=R.getrandbits(e)
        for h in range(1<<q): guesses[h]=R.randrange(n)
        def run(t):
            h=0; rows=[]
            for d in range(q):
                row=tree[d,h]; rows.append(row); h|=((row&t).bit_count()&1)<<d
            return rows,guesses[h]
        hits=Fraction(0); correct=Fraction(0); nohitcorrect=Fraction(0); baselinehit=Fraction(0)
        for t in range(1<<e):
            rows,g=run(t); rk=rank(rows); cs=cols(rows,e)
            for y in range(n):
                mask,req=star(n,y)
                hit=rank([c for j,c in enumerate(cs) if not mask>>j&1])<rk
                baselinehit+=Fraction(hit,n*(1<<e))
                if valid(n,y,t):
                    wt=Fraction(1,n*(1<<(e-(n-1))))
                    hits+=hit*wt; correct+=(g==y)*wt; nohitcorrect+=(not hit and g==y)*wt
        assert hits==baselinehit
        assert hits<=Fraction(2*q,n)
        assert nohitcorrect<=Fraction(1,n)
        assert correct<=Fraction(2*q+1,n)
        checks['adaptive exact distribution tests']+=1
# F4 multilinear interpolation is a binary linear map in table bits.
def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        b>>=1; a<<=1
        if a&4:a^=7
    return r
def weight(bits,point):
    r=1
    for b,z in zip(bits,point):r=mul(r,z if b else z^1)
    return r
for m in range(1,5):
    n=1<<m; E=edges(n)
    for _ in range(100):
        point=[R.randrange(4) for _ in range(2*m)]
        co=[weight([(u>>i)&1 for i in range(m)]+[(v>>i)&1 for i in range(m)],point) for u,v in E]
        rows=[sum(((c>>i)&1)<<j for j,c in enumerate(co)) for i in range(2)]
        t=R.getrandbits(len(E)); direct=0
        for j,c in enumerate(co):
            if t>>j&1:direct^=c
        assert direct==evals(rows,t)
        checks['F4 field-to-bit checks']+=1
print(dict(checks)); print('PASS',sum(checks.values()),'checks')
