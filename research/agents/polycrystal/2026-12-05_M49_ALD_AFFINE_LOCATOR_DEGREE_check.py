from itertools import product, combinations
from random import Random
from math import comb

rng = Random(49)

def parity(x): return x.bit_count() & 1

def deg(f, n):
    c = list(f)
    for j in range(n):
        for x in range(1 << n):
            if x >> j & 1: c[x] ^= c[x ^ (1 << j)]
    return max((x.bit_count() for x, y in enumerate(c) if y), default=-1)

def min_core(rows, n):
    for g in range(1,len(rows)+1):
        for J in combinations(range(len(rows)),g):
            a=b=0
            for j in J: a^=rows[j][0]; b^=rows[j][1]
            if a==0 and b==1: return J
    return None

def locate(J, y):
    if len(J)==1: return J[0]
    k=len(J)//2
    return locate(J[:k] if sum(y[j] for j in J[:k])%2 else J[k:],y)

def audit(rows,n,exhaustive=False):
    J=min_core(rows,n)
    if J is None: return 0,0
    d=(len(J)-1).bit_length(); m=len(rows)
    ys=[[parity(a&x)^c for a,c in rows] for x in range(1<<n)]
    idx=[locate(J,y) for y in ys]
    assert all(y[i] for y,i in zip(ys,idx))
    assert max(deg([int(i==j) for i in idx],n) for j in range(m))==d
    tested=0
    if exhaustive:
        for B in product(*[[j for j,v in enumerate(y) if v] for y in ys]):
            assert len(set(B))>=len(J)
            D=max(deg([int(i==j) for i in B],n) for j in set(B))
            assert D>=d
            if len(J)==1<<d and D==d:
                assert len(set(B))==len(J)
                assert all(B.count(j)==1<<(n-d) for j in set(B))
            tested+=1
    return 1,tested

# For binary RM min-weight classification, exhaust all truth tables for n<=4.
rm=0; minwords=0
for n in range(1,5):
    for t in range(1,1<<(1<<n)):
        f=[(t>>i)&1 for i in range(1<<n)]; D=deg(f,n); S={i for i,v in enumerate(f) if v}
        assert len(S)>=1<<(n-D); rm+=1
        if len(S)==1<<(n-D):
            x0=min(S); U={x^x0 for x in S}
            assert all(x^y in U for x in U for y in U); minwords+=1

cases=locators=0
for n in range(1,4):
    for _ in range(100):
        m=rng.randrange(1,6); rows=[(rng.randrange(1<<n),rng.randrange(2)) for _ in range(m)]
        a,b=audit(rows,n,n<=2); cases+=a; locators+=b

# GF(2^r) with verified small primitive/irreducible modulus for tested sizes.
MOD={2:0b111,3:0b1011,4:0b10011,5:0b100101,6:0b1000011,7:0b10000011}
def mul(a,b,r):
    z=0
    while b:
        if b&1:z^=a
        b>>=1; a<<=1
        if a>>r:a^=MOD[r]
    return z

def tr(a,r):
    z=0
    for _ in range(r):z^=a;a=mul(a,a,r)
    assert z in (0,1)
    return z

def hit(n,g):
    r=max(2,(2*g*n-1).bit_length()); q=1<<r
    out=set()
    for v in range(q):
        p=[1]
        for _ in range(n-1):p.append(mul(p[-1],v,r))
        for u in range(q):out.add(sum(tr(mul(u,vv,r),r)<<i for i,vv in enumerate(p)))
    return out

hidden=0; recoveries=0; robustness=0
for m in range(2,9):
    n=m-1
    for g in [1,2,4,8]:
        if g>m:continue
        H=hit(n,g)
        for J in combinations(range(m),g):
            j=J[0]; others=[i for i in range(m) if i!=j]
            def y_of(a):
                y=[0]*m
                for k,i in enumerate(others):y[i]=(a>>k)&1
                y[j]=1^parity(sum(y[i]<<i for i in J if i!=j))
                return y
            rows=[]
            for i in range(m):
                if i==j:rows.append((sum(1<<k for k,l in enumerate(others) if l in J),1))
                else:rows.append((1<<others.index(i),0))
            assert min_core(rows,n)==J
            ys=[y_of(a) for a in range(1<<n)]; B=[locate(J,y) for y in ys]; D=(g-1).bit_length()
            assert max(deg([int(i==k) for i in B],n) for k in J)==D
            assert all(B.count(k)==(1<<n)//g for k in J)
            assert {B[a] for a in H}==set(J); hidden+=1;recoveries+=len(H)
            # Perturb by a fixed output swap; if still low degree, any error has >=2^(-D-1) mass.
            if g>=2:
                i0,i1=J[:2]; C=[i1 if i==i0 else i0 if i==i1 else i for i in B]
                err=sum(not y[i] for y,i in zip(ys,C))
                assert err==0 or err*(1<<(D+1))>=1<<n;robustness+=1
print(dict(rm_words=rm,min_weight_words=minwords,unsat_cases=cases,exhaustive_locators=locators,hidden_support_cases=hidden,hitting_points_checked=recoveries,robustness_controls=robustness,assertion_failures=0))
