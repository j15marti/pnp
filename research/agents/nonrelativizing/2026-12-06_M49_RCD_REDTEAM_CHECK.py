"""Finite checks for M49-RCD: inner Hadamard, line unique decoding, and truncation.
Not a simulation of P=NP or an asymptotic proof.
"""
import random, itertools
from fractions import Fraction

rng = random.Random(49)
checks = dict(inner_distance=0, inner_decode=0, line_decode=0, uniform_marginals=0, truncation=0)

def solve(A, b, p):
    """One solution of a possibly underdetermined linear system over F_p."""
    a = [[x % p for x in row] + [v % p] for row,v in zip(A,b)]
    n = len(A[0]); j = 0; piv = []
    for i in range(n):
        k = next((k for k in range(j,len(a)) if a[k][i]),None)
        if k is None: continue
        a[j],a[k] = a[k],a[j]
        c = pow(a[j][i],-1,p); a[j] = [(v*c)%p for v in a[j]]
        for k in range(len(a)):
            if k != j and a[k][i]:
                c = a[k][i]; a[k] = [(x-c*y)%p for x,y in zip(a[k],a[j])]
        piv.append(i); j += 1
        if j == len(a): break
    if any(not any(row[:n]) and row[n] for row in a): return None
    x = [0]*n
    for k,i in enumerate(piv): x[i] = a[k][n]
    return x

def ev(c,x,p):
    y=0
    for a in reversed(c): y=(x*y+a)%p
    return y

def bw(xs,ys,d,p):
    e=(len(xs)-d-1)//2
    A=[]; b=[]
    for x,y in zip(xs,ys):
        A.append([pow(x,i,p) for i in range(d+e+1)]+[-y*pow(x,i,p) for i in range(e)])
        b.append(y*pow(x,e,p))
    sol=solve(A,b,p)
    if sol is None: return None
    Q=sol[:d+e+1]; E=sol[d+e+1:]+[1]; out=[0]*(d+1)
    for i in range(d,-1,-1):
        out[i]=Q[i+e]%p
        for j,v in enumerate(E): Q[i+j]=(Q[i+j]-out[i]*v)%p
    if any(Q) or sum(ev(out,x,p)!=y for x,y in zip(xs,ys))>e: return None
    return out

def inner(v,L): return [(v & a).bit_count()%2 for a in range(L)]
for p in (17,23,41):
    L=1<<(p-1).bit_length(); codes=[inner(v,L) for v in range(p)]
    for v,w in itertools.combinations(range(p),2):
        assert sum(a!=b for a,b in zip(codes[v],codes[w]))==L//2
        checks['inner_distance']+=1
    for _ in range(100):
        v=rng.randrange(p); word=codes[v][:]
        for j in rng.sample(range(L),rng.randrange(L//4)): word[j]^=1
        assert min(range(p),key=lambda a:sum(x!=y for x,y in zip(word,codes[a])))==v
        checks['inner_decode']+=1
    # polynomial P(x,y) with individual degrees <=1, total <=2
    d=2; xs=list(range(1,p)); radius=(len(xs)-d-1)//2
    for _ in range(100):
        c=[rng.randrange(p) for i in range(4)]
        a,b,u,v=[rng.randrange(p) for i in range(4)]
        f=lambda x,y:(c[0]+c[1]*x+c[2]*y+c[3]*x*y)%p
        ys=[f((a+t*u)%p,(b+t*v)%p) for t in xs]
        for j in rng.sample(range(len(xs)),rng.randrange(radius+1)):
            ys[j]=(ys[j]+rng.randrange(1,p))%p
        result=bw(xs,ys,d,p)
        assert result is not None and result[0]==f(a,b)
        checks['line_decode']+=1
    for t in xs:
        assert len({((3+t*u)%p,(5+t*v)%p) for u in range(p) for v in range(p)})==p*p
        checks['uniform_marginals']+=1
# Generic inequality: truncated error >= eps0 * Pr(small), <= original err + Pr(small,long).
# Abstract masses in units of 1/256; avoid floating rounding.
for small in range(257):
    for long_small in range(small+1):
        e0=Fraction(1,128); original=max(Fraction(0),e0*small-long_small)
        assert Fraction(256-small+long_small,256)>=e0-original/256
        checks['truncation']+=1
print(checks, 'total',sum(checks.values()))
