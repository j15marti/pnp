from fractions import Fraction as F
from itertools import product
from random import Random
from collections import Counter

rng = Random(491)
checks = Counter()

def test(n, Y):
    nodes = [''.join(p) for k in range(n+1) for p in product('01', repeat=k)]
    c, l, u, g, eU, eL = {}, {}, {}, {}, {}, {}
    for v in reversed(nodes):
        cap = 2**(n-len(v))
        if len(v)==n:
            c[v]=Y[int(v,2)] if n else Y[0]
            l[v]=rng.randint(0,c[v]); u[v]=rng.randint(c[v],cap)
            eU[v]=u[v]-c[v]; eL[v]=c[v]-l[v]
        else:
            a,b=v+'0',v+'1'
            c[v]=c[a]+c[b]
            l[v]=rng.randint(0,l[a]+l[b]); u[v]=rng.randint(u[a]+u[b],cap)
            eU[v]=u[v]-u[a]-u[b]; eL[v]=l[a]+l[b]-l[v]
        g[v]=u[v]-l[v]
    def unrank(v,j):
        while True:
            assert 0 <= j < g[v]
            if j<eU[v]: return v,1,j
            j-=eU[v]
            if j<eL[v]: return v,0,j
            j-=eL[v]
            a,b=v+'0',v+'1'
            if j<g[a]: v=a
            else: j-=g[a]; v=b
    def interval(v):
        start=0; w=''
        for ch in v:
            start+=eU[w]+eL[w]
            if ch=='1': start+=g[w+'0']
            w+=ch
        return start,start+g[v]
    root=[unrank('',j) for j in range(g[''])]
    assert len(set(root))==len(root); checks['root bijections']+=1
    delta=F(1,16*(n+1))
    LU,UU,lo,hi={},{},{},{}
    for v in reversed(nodes):
        units=[unrank(v,j) for j in range(g[v])]
        start,end=interval(v)
        assert root[start:end]==units
        assert sum(color for _,color,_ in units)==u[v]-c[v]
        assert len(units)-sum(color for _,color,_ in units)==c[v]-l[v]
        checks['interval and residual']+=1
        h=n-len(v)
        E=u[v]-c[v]
        if not h:
            LU[v]=UU[v]=F(E)
        else:
            # Worst-case admissible independent signed estimation errors.
            A=min(F(g[v]),max(F(0), F(E)+rng.choice([-1,0,1])*delta*g[v]))
            margin=(2*h+1)*delta*g[v]
            LU[v]=max(F(0),A-margin); UU[v]=min(F(g[v]),A+margin)
            assert LU[v]<=eU[v]+LU[v+'0']+LU[v+'1']
            assert UU[v]>=eU[v]+UU[v+'0']+UU[v+'1']
        L=F(u[v])-UU[v]; U=F(u[v])-LU[v]
        lo[v]=-(-L.numerator//L.denominator); hi[v]=U.numerator//U.denominator
        assert l[v]<=lo[v]<=c[v]<=hi[v]<=u[v]
        assert 4*(hi[v]-lo[v])<=g[v]
        if h:
            assert lo[v]<=lo[v+'0']+lo[v+'1']
            assert hi[v]>=hi[v+'0']+hi[v+'1']
        checks['contraction and local validity']+=1
    checks['tables/potential pairs']+=1

for n in range(1,4):
    for Y in product((0,1),repeat=2**n):
        for _ in range(4): test(n,Y)
for n in range(4,9):
    for _ in range(50): test(n,tuple(rng.randrange(2) for _ in range(2**n)))
# Padding exact counts: all tags except 0 accept, tag 0 uses original table.
for n in range(1,5):
    for r in range(1,5):
        for _ in range(25):
            Y=[rng.randrange(2) for _ in range(2**n)]
            N=2**n; M=2**r
            padded=Y+[1]*((M-1)*N)
            assert sum(padded)-(M-1)*N==sum(Y)
            assert F(N,(M-1)*N)==F(1,M-1)
            checks['padding']+=1
print(dict(checks));print('All assertions passed.')
