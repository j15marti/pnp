from itertools import product
from fractions import Fraction
from collections import Counter
from functools import lru_cache

def dot(a,b): return (a&b).bit_count()&1

def mat(rows,y): return sum(dot(a,y)<<i for i,a in enumerate(rows))

def span(ys):
    out={0}
    for y in ys: out |= {a^y for a in out}
    return out

def viol(x,p,n):
    X=[(x>>i)&1 for i in range(n)]
    P=[X[0]]+[(p>>i)&1 for i in range(n-1)]
    f=X+[1^P[-1]]
    for i in range(1,n):
        a,b,c=P[i-1],X[i],P[i]
        f += [a*(1^c),b*(1^c),(1^a)*(1^b)*c]
    return f,P

def bank(f,n):
    return f[1:n]+[f[0]^ (sum(f[n:])&1)]

counts=Counter()
for n in range(1,7):
    patterns=set()
    for x in range(1<<n):
        for p in range(1<<(n-1)):
            f,P=viol(x,p,n)
            assert any(f) and any(bank(f,n))
            # formal IPS coefficients: last boundary and x1 coefficient 1;
            # for i>=2, unit x_i coefficient 1+p_prev;
            # gate coefficients 1,1+p_prev,1.
            a=f[0]^f[n]
            for i in range(1,n):
                q=1^P[i-1]; j=n+1+3*(i-1)
                a ^= q*f[i]^f[j]^q*f[j+1]^f[j+2]
            assert a==1
            counts['bank_and_IPS_assignments']+=1
            if x and not any(f[n:]): patterns.add(x)
    assert len(patterns)==(1<<n)-1
    counts['punctured_subspace_families']+=1
# Formal polynomial identity over F2 with ordinary (non-multilinearized) monomials.
def add(*ps):
    a=set()
    for p in ps: a ^= p
    return a

def mul(a,b):
    c=set()
    for x in a:
        for y in b:
            z=tuple(i+j for i,j in zip(x,y))
            if z in c: c.remove(z)
            else: c.add(z)
    return c
one={(0,0,0)}; a={(1,0,0)}; b={(0,1,0)}; c={(0,0,1)}
na,nb,nc=[add(one,x) for x in (a,b,c)]
assert add(mul(a,nc),mul(na,mul(b,nc)),mul(mul(na,nb),c),mul(na,b))==add(a,c)
counts['formal_gate_identity']+=1
# Every subcritical linear bank has a nonzero kernel vector on the explicit slice.
for n in range(1,5):
    for k in range(n):
        for rows in product(range(1<<n),repeat=k):
            assert any(mat(rows,x)==0 for x in range(1,1<<n))
            counts['subcritical_banks']+=1
# Verify exact adaptive reconstruction and randomized sketch accuracy.
for h,m in [(1,1),(2,2),(2,3),(3,3)]:
    for rows in product(range(1<<m),repeat=h):
        ys=[]; zs=[]
        for _ in range(m):
            w=next(w for w in range(1,1<<m) if all(not dot(w,y) for y in ys))
            y=next(y for y in range(1,1<<m) if dot(w,y))
            ys.append(y); zs.append(mat(rows,y))
        assert len(span(ys))==1<<m
        recovered=[]
        for i in range(h):
            recovered.append(next(a for a in range(1<<m) if all(dot(a,y)==((z>>i)&1) for y,z in zip(ys,zs))))
        assert tuple(recovered)==rows
        counts['adaptive_matrix_reconstructions']+=1
for m in range(1,5):
    for k in range(0,4):
        for ys in product(range(1<<m),repeat=k):
            fail=sum(all(not dot(w,y) for y in ys) for w in range(1,1<<m))
            assert (fail+1)*len(span(ys))==1<<m
            counts['sketch_failure_rank']+=1
# Exhaustive arbitrary deterministic decoders at h=m=2, one output per nonzero mask.
h=m=2; masks=range(1,1<<m)
options=[[(y,z) for y in range(1,1<<m) if dot(w,y) for z in range(1<<h)] for w in masks]
Ts=list(product(range(1<<m),repeat=h))
for outs in product(*options):
    D=dict(zip(masks,outs))
    for r in (1,2):
        mass=Fraction(0)
        for T in Ts:
            @lru_cache(None)
            def go(ys):
                if len(ys)==r: return Fraction(1)
                ws=[w for w in masks if all(not dot(w,y) for y in ys)]
                return sum((go(ys+(D[w][0],)) if mat(T,D[w][0])==D[w][1] else Fraction(0)) for w in ws)/len(ws)
            good=sum(mat(T,y)==z for y,z in outs)
            delta=Fraction(len(outs)-good,len(outs))
            prob=go(())
            assert prob>=max(0,1-delta*((1<<(r+1))-2))
            mass+=prob
            counts['decoder_adaptive_probability']+=1
        assert mass/len(Ts)<=Fraction(1,1<<(h*r))
        counts['decoder_matrix_mass']+=1
print(dict(counts)); print('Total category checks:',sum(counts.values()))
