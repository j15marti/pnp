from random import Random
from functools import lru_cache
from itertools import combinations

R = Random(20261202)

def val(poly, x):
    return sum((x & m) == m for m in poly) & 1

def mul(A, B):
    out = set()
    for a in A:
        for b in B:
            m = a | b
            out.symmetric_difference_update({m})
    return out

def gauss(poly, n):
    P = set(poly); left = set(range(n)); e = 0
    while True:
        pair = next(((i,j) for i,j in combinations(sorted(left),2) if (1<<i | 1<<j) in P), None)
        if pair is None: break
        i,j = pair; I,J = 1<<i,1<<j
        A = {m^I for m in P if m&I and not m&J}
        B = {m^J for m in P if m&J and not m&I}
        P = {m for m in P if not m&(I|J)} ^ mul(A,B)
        left -= {i,j}; e += 1
    if any((1<<i) in P for i in left): return 0
    assert P <= {0}
    return (-1 if 0 in P else 1) * (1 << (e+len(left)))

def fwht(xs):
    ys=list(xs); h=1
    while h<len(ys):
        for i in range(0,len(ys),2*h):
            for j in range(i,i+h):
                a,b=ys[j],ys[j+h]; ys[j],ys[j+h]=a+b,a-b
        h*=2
    return ys

def basis_span(cols):
    # Small-instance scaffolding: enumerate span and its coordinate bijection.
    rows=[0]
    for c in cols:
        if c not in rows: rows += [x^c for x in rows]
    return rows, {x:i for i,x in enumerate(rows)}

def run(polys, sizes, owners, truth, E):
    n=sum(sizes); a=len(polys); cuts=[0]
    for b in sizes: cuts.append(cuts[-1]+b)
    # fixed n-bit slots per atom, prefix-to-future interaction coefficients
    def col(i,t):
        return sum(1<<(j*n+l) for j,P in enumerate(polys) for l in range(t,n) if (1<<i|1<<l) in P)
    def sig(p,t):
        out=0
        for i in range(t):
            if p>>i&1: out ^= col(i,t)
        return out
    def syn(p,t):
        return sum(val({m for m in P if m>>t==0},p)<<j for j,P in enumerate(polys))
    spans=[basis_span([col(i,t) for i in range(t)]) for t in cuts]
    @lru_cache(None)
    def brute(i,p):
        if i==len(sizes): return truth[syn(p,n)] ^ (p in E)
        vals=[brute(i+1,p|(b<<cuts[i])) for b in range(1<<sizes[i])]
        return int(any(vals) if owners[i] else all(vals))
    F={(0,q):truth[q] for q in range(1<<a)}; exc=set(E)
    comparisons=0; transforms=0; max_r=max(len(s[0]).bit_length()-1 for s in spans)
    for i in reversed(range(len(sizes))):
        t,u=cuts[i:i+2]; b=u-t
        ss, sc=spans[i]; zz, zc=spans[i+1]; r2=len(zz).bit_length()-1
        futuremask=sum(1<<(j*n+l) for j in range(a) for l in range(u,n))
        counts={}; newF={}
        for si,s in enumerate(ss):
            # Quadratic increment polynomials plus linear outgoing signature.
            Q=[]
            for j,P in enumerate(polys):
                M={m>>t for m in P if m and m>>u==0 and m&((1<<t)-1)==0}
                M ^= {1<<(l-t) for l in range(t,u) if s>>(j*n+l)&1}
                Q.append(M)
            linear=[zc[col(l,u)] for l in range(t,u)]
            Q += [{1<<l for l in range(b) if linear[l]>>j&1} for j in range(r2)]
            hats=[]
            for c in range(1<<len(Q)):
                P=set()
                for j,Pj in enumerate(Q):
                    if c>>j&1: P ^= Pj
                hats.append(gauss(P,b)); transforms+=1
            raw=fwht(hats); div=1<<len(Q)
            assert all(x%div==0 and x>=0 for x in raw)
            dist=[x//div for x in raw]; assert sum(dist)==1<<b
            total=[0]*(1<<a)
            shift=zc[s&futuremask]
            for zi in range(len(zz)):
                ps=dist[zi<<a:(zi+1)<<a]; fs=[F[shift^zi,q] for q in range(1<<a)]
                conv=fwht([x*y for x,y in zip(fwht(ps),fwht(fs))]); den=1<<a
                assert all(v%den==0 for v in conv)
                total=[x+y//den for x,y in zip(total,conv)]
            for q,c in enumerate(total):
                counts[si,q]=c; newF[si,q]=int(c>0 if owners[i] else c==(1<<b))
        delta={}
        for v in exc:
            base=F[zc[sig(v,u)],syn(v,u)]; p=v&((1<<t)-1)
            delta[p]=delta.get(p,0)+1-2*base
        newE=set()
        for p,d in delta.items():
            key=(sc[sig(p,t)],syn(p,t)); c=counts[key]+d
            assert 0<=c<=1<<b
            actual=int(c>0 if owners[i] else c==(1<<b))
            if actual!=newF[key]: newE.add(p)
        assert len(newE)<=len(exc)
        F,exc=newF,newE
        for p in range(1<<t):
            assert F[sc[sig(p,t)],syn(p,t)] ^ (p in exc) == brute(i,p)
            comparisons+=1
    return comparisons,transforms,max_r

if __name__=='__main__':
    cases=300; comparisons=transforms=0; maxrank=0
    for _ in range(cases):
        n=R.randrange(1,9); a=R.randrange(1,4)
        polys=[{m for m in range(1<<n) if m.bit_count()<=2 and R.randrange(3)==0} for j in range(a)]
        ends=[0]+[i for i in range(1,n) if R.randrange(2)]+[n]
        sizes=[b-a for a,b in zip(ends,ends[1:])]; owners=[R.randrange(2) for _ in sizes]
        truth=[R.randrange(2) for _ in range(1<<a)]
        E={x for x in range(1<<n) if R.randrange(5)==0}
        c,t,w=run(polys,sizes,owners,truth,E); comparisons+=c; transforms+=t; maxrank=max(maxrank,w)
    # Single dense quadratic block: no cross-boundary rank, arbitrary internal interactions.
    n=10; P={1<<i | 1<<j for i,j in combinations(range(n),2)}
    for owner in (0,1):
        c,t,w=run([P],[n],[owner],[0,1],{0,1}); comparisons+=c; transforms+=t; assert w==0
    print(f'cases={cases+2} prefix_comparisons={comparisons} character_sums={transforms} max_boundary_rank={maxrank} discrepancies=0')
