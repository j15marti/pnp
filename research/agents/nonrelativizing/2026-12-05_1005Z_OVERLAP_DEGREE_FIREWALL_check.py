from itertools import combinations, product
from collections import deque
from fractions import Fraction
import random

def submasks(s):
    a=s
    while True:
        yield a
        if not a: break
        a=(a-1)&s

def span_contains(columns, target):
    # Exact sparse rational elimination, smallest key as pivot.
    basis={}
    def reduce(v):
        v={i:Fraction(c) for i,c in v.items() if c}
        while v:
            p=min(v)
            if p not in basis: return v
            a=v[p]
            for i,c in basis[p].items():
                v[i]=v.get(i,0)-a*c
                if not v[i]: del v[i]
        return v
    for col in columns:
        v=reduce(col)
        if v:
            p=min(v); a=v[p]; basis[p]={i:c/a for i,c in v.items()}
    return not reduce(target)

def toggle(n, edges, k):
    stars=[sum(1<<i for i,e in enumerate(edges) if v in e) for v in range(n)]
    cuts=[0]*(1<<n)
    for u in range(1,1<<n):
        l=u&-u; cuts[u]=cuts[u^l]^stars[l.bit_length()-1]
    seen={0}; q=deque([0])
    while q:
        u=q.popleft()
        if u==(1<<n)-1: return True
        for v,star in enumerate(stars):
            w=u^(1<<v)
            if w not in seen and (cuts[u]|star).bit_count()<=k:
                seen.add(w);q.append(w)
    return False

def clause_columns(n, edges, k):
    # Fourier coefficients of original-clause indicators times outside characters.
    # A common factor 2^(-degree) is omitted from each column.
    m=len(edges); full=(1<<m)-1
    for v in range(n):
        star=sum(1<<i for i,e in enumerate(edges) if v in e)
        charge=int(v==0)
        for pat in submasks(star):
            if pat.bit_count()%2==charge: continue
            for outside in submasks(full^star):
                if (outside|star).bit_count()>k: continue
                yield {outside|a:(-1)**((a&pat).bit_count()) for a in submasks(star)}

def connected(n,edges):
    reached={0}
    while True:
        nxt=reached|{b for a,b in edges if a in reached}|{a for a,b in edges if b in reached}
        if nxt==reached:return len(nxt)==n
        reached=nxt

def fw(f):
    a=list(f); step=1
    while step<len(a):
        for i in range(0,len(a),2*step):
            for j in range(i,i+step): a[j],a[j+step]=a[j]+a[j+step],a[j]-a[j+step]
        step*=2
    return a

def check_identity(fs, cs, n):
    vals=[sum(c*f[x] for c,f in zip(cs,fs)) for x in range(1<<n)]
    if len(set(vals))!=1:return False
    spectra=[fw(f) for f in fs]
    supports=[];degrees=[]
    for a in spectra:
        s=0; d=0
        for i,t in enumerate(a):
            if t:s|=i;d=max(d,i.bit_count())
        supports.append(s); degrees.append(d)
    k=max(((a&b).bit_count() for a,b in combinations(supports,2)),default=0)
    assert max(degrees,default=0)<=k
    for s,d in zip(supports,degrees):
        assert s.bit_count() <= (d*2**(d-1) if d else 0)
    return True

def main():
    graphs=thresholds=0
    for n in range(2,5):
        es=list(combinations(range(n),2))
        for mask in range(1<<len(es)):
            edges=[e for i,e in enumerate(es) if mask>>i&1]
            if not connected(n,edges):continue
            graphs+=1
            for k in range(len(edges)+1):
                assert toggle(n,edges,k)==span_contains(clause_columns(n,edges,k),{0:1}), (n,edges,k)
                thresholds+=1
    rng=random.Random(20261205); valid=0
    for _ in range(2000):
        n=rng.randrange(1,7); m=1<<n
        fs=[];cs=[]
        for i in range(rng.randrange(1,5)):
            f=[rng.randrange(2) for _ in range(m)]; c=rng.choice([-3,-2,-1,1,2,3]);fs += [f,[1-x for x in f]];cs += [c,c]
        assert check_identity(fs,cs,n);valid+=1
    # A nontrivial partition identity with only singleton maximum overlap is impossible if a guard has degree 2.
    assert check_identity([[0,0,0,1],[0,0,1,0],[1,1,0,0]],[1,1,1],2)
    # Large pair overlap does not force expensive verification: parity and complement.
    n=10; f=[i.bit_count()%2 for i in range(1<<n)]
    assert check_identity([f,[1-x for x in f]],[1,1],n)
    print(dict(graphs=graphs,exact_rational_span_thresholds=thresholds,seeded_cover_checks=valid,additional_controls=2,failures=0))
if __name__=='__main__':main()
