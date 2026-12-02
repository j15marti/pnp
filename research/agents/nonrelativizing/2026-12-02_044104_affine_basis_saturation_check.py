from itertools import product, combinations
from fractions import Fraction
from random import Random
rng = Random(20261202)
def add(x,y,q=3): return tuple((a+b)%q for a,b in zip(x,y))
def sub(x,y,q=3): return tuple((a-b)%q for a,b in zip(x,y))
def rank(cols,q=3):
    if not cols: return 0
    A=[list(x) for x in cols]; j=0
    for i in range(len(A[0])):
        p=next((k for k in range(j,len(A)) if A[k][i]),None)
        if p is None: continue
        A[j],A[p]=A[p],A[j]; c=pow(A[j][i],-1,q); A[j]=[(v*c)%q for v in A[j]]
        for k in range(j+1,len(A)):
            c=A[k][i]; A[k]=[(a-c*b)%q for a,b in zip(A[k],A[j])]
        j+=1
        if j==len(A): break
    return j
def span(cols,r,q=3):
    S={(0,)*r}
    for c in cols:
        S={add(x,tuple(k*v%q for v in c),q) for x in S for k in range(q)}
    return S
def sums(cols,r,q=3):
    S={(0,)*r}
    for c in cols: S |= {add(x,c,q) for x in S}
    return S
def threshold(r):
    t=1
    while (2**(t-1)+1)**r >= 2*(2**(t-1))**r: t+=1
    return t
def random_basis(r):
    a=[]
    while len(a)<r:
        x=tuple(rng.randrange(3) for _ in range(r))
        if rank(a+[x])>len(a): a.append(x)
    return a
def eliminate(W,cols,exist):
    for c in cols:
        shifted={sub(x,c) for x in W}; W=W|shifted if exist else W&shifted
    return W
D=[x for x in product(range(3),repeat=3) if next((v for v in x if v),0)==1]
B=[]
for _ in range(3):
    b=next(b for b in combinations(D,3) if rank(b)==3); B.append(b); D=[x for x in D if x not in b]
assert len(sums(sum((list(b) for b in B),[]),3))==27
print('projectively distinct example:', B)
checks=0
for r in range(1,7):
    U=list(product(range(3),repeat=r)); t=threshold(r)
    for _ in range(30):
        cols=[v for _ in range(t) for v in random_basis(r)]
        assert sums(cols,r)==set(U)
        w=[sum(sum(a*b for a,b in zip(v,x))%3!=0 for v in cols) for x in U]
        n=len(cols); numerator=sum(1<<(n-j) for j in w)
        assert Fraction(numerator,1<<n) <= (1+Fraction(1,1<<(t-1)))**r < 2
        checks+=1
print('basis and Fourier checks:', checks)
checks=0
for r in range(1,5):
    allv=list(product(range(3),repeat=r+2)); V={(v,)+(0,)*(r+1) for v in range(3)}
    U=span([tuple(int(i==j) for i in range(r+2)) for j in range(r+1)],r+2)
    for _ in range(35):
        cols=[(rng.randrange(3),)+v+(0,) for _ in range(threshold(r)) for v in random_basis(r)]
        chosen={x[1:] for x in allv if x[0]==0 and rng.randrange(2)}
        W={x for x in allv if x[1:] in chosen}
        assert {add(v,s) for v in V for s in sums(cols,r+2)}==U
        for exist in (False,True):
            brute=eliminate(W,cols,exist)
            contracted={x for x in allv if (any if exist else all)(add(x,u) in W for u in U)}
            assert brute==contracted
            after=eliminate(brute,[rng.choice(allv)],not exist)
            assert all(add(x,u) in after for x in after for u in U)
            checks+=1
print('quotient/polarity/future-period checks:',checks)
cols=[(1,0),(0,1),(1,1),(1,2)]
assert len(sums(cols,2))==8
print('two bases coverage:',len(sums(cols,2)),'/9')
W={(1,)}; assert (0,) in eliminate(eliminate(W,[(1,)],True),[(1,)],False)
assert (0,) not in eliminate(eliminate(W,[(1,)],False),[(1,)],True)
print('mixed-owner control passed')
