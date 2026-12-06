"""M49-TRC finite checks: exact binary cross bases and tree tensor compiler."""
import itertools as it, random
from collections import Counter
rng=random.Random(4906); counts=Counter()
def bits(k): return list(it.product(range(2),repeat=k))
def inv(A):
    n=len(A); B=[list(row)+[int(i==j) for j in range(n)] for i,row in enumerate(A)]
    for j in range(n):
        k=next((i for i in range(j,n) if B[i][j]),None)
        if k is None: return None
        B[j],B[k]=B[k],B[j]
        for i in range(n):
            if i!=j and B[i][j]: B[i]=[a^b for a,b in zip(B[i],B[j])]
    return [r[n:] for r in B]
def xor(vals):
    s=0
    for v in vals:s^=v
    return s
def rank(A):
    B={}
    for row in A:
        x=sum(v<<i for i,v in enumerate(row))
        while x:
            j=x.bit_length()-1
            if j in B:x^=B[j]
            else:B[j]=x;break
    return len(B)
def mul(a,b):
    r=0
    while b:
        if b&1:r^=a
        a<<=1
        if a&256:a^=0x11b
        b>>=1
    return r
def mmv(v,M):return [xor(a*b for a,b in zip(v,col)) for col in zip(*M)]
def tree(xs):
    if len(xs)==1:return xs[0]
    k=rng.randrange(1,len(xs));return tree(xs[:k]),tree(xs[k:])
def leaves(t):return (t,) if isinstance(t,int) else leaves(t[0])+leaves(t[1])
def build(n,f,t):
    U=leaves(t); V=tuple(i for i in range(n) if i not in U)
    X=bits(len(U)); Y=bits(len(V))
    def F(x,y):
        a=[0]*n
        for i,v in zip(U,x):a[i]=v
        for i,v in zip(V,y):a[i]=v
        return f[tuple(a)]
    P=[]; Q=[]; M=[]
    def coord(x):return mmv([F(x,y) for y in Q],M) if Q else []
    while True:
        bad=next(((x,y) for x in X for y in Y if F(x,y)!=xor(c*F(p,y) for c,p in zip(coord(x),P))),None)
        if bad is None:break
        x,y=bad;P.append(x);Q.append(y);M=inv([[F(p,q) for q in Q] for p in P]);assert M is not None;counts['cross_pivots']+=1
    assert len(P)==rank([[F(x,y) for y in Y] for x in X]);counts['cut_ranks']+=1
    if isinstance(t,int):
        A,B=coord((0,)),coord((1,))
        def evaluate(z):return [mul(1^z[t],a)^mul(z[t],b) for a,b in zip(A,B)]
    else:
        PL,EL=build(n,f,t[0]);PR,ER=build(n,f,t[1]); C=[[coord(p+q) for q in PR] for p in PL]
        def evaluate(z):
            a,b=EL(z),ER(z);v=[0]*len(P)
            for i,x in enumerate(a):
                for j,y in enumerate(b):
                    xy=mul(x,y)
                    for k,c in enumerate(C[i][j]):
                        if c:v[k]^=xy
            return v
    for x in X:
        z=[0]*n
        for i,v in zip(U,x):z[i]=v
        assert evaluate(z)==coord(x);counts['local_coordinates']+=1
    return P,evaluate
def mle(f,z):
    out=0
    for x,v in f.items():
        if not v:continue
        p=1
        for a,b in zip(x,z):p=mul(p,b if a else 1^b)
        out^=p
    return out
def trial(n,values):
    f=dict(zip(bits(n),values));xs=list(range(n));rng.shuffle(xs);P,E=build(n,f,tree(xs))
    for _ in range(3):
        z=[rng.randrange(256) for i in range(n)];out=E(z);assert (out[0] if out else 0)==mle(f,z);counts['field_MLE']+=1
    counts['functions']+=1
for n in range(1,4):
    for v in bits(1<<n):trial(n,v)
for n in range(4,8):
    for _ in range(15):trial(n,[rng.randrange(2) for _ in range(1<<n)])
# Verify induced-matching rank submatrices for random graphs and balanced cuts.
for _ in range(100):
    n=8; edges={e for e in it.combinations(range(n),2) if rng.randrange(3)==0}; A=set(rng.sample(range(n),4));B=set(range(n))-A
    cross=[(a,b) for a in sorted(A) for b in sorted(B) if tuple(sorted((a,b))) in edges]; match=[]
    for a,b in cross:
        if all(not any(tuple(sorted((u,v))) in edges or u==v for u in (a,b) for v in (c,d)) for c,d in match):match.append((a,b))
    k=len(match); mat=[]
    for x in bits(k):
        row=[]
        for y in bits(k):
            selected={a for (a,b),v in zip(match,x) if v}|{b for (a,b),v in zip(match,y) if v};row.append(int(not any(u in selected and v in selected for u,v in edges)))
        mat.append(row)
    assert rank(mat)==2**k;counts['induced_matching_rank']+=1
# Full rank and 2^m distinct residuals for inner product; equality has 2^m rank but only m raw bits.
for m in range(1,7):
    X=bits(m);M=[[xor(a*b for a,b in zip(x,y)) for y in X] for x in X];assert rank(M)==m and len(set(map(tuple,M)))==2**m;counts['rank_vs_states']+=1
    M=[[int(x==y) for y in X] for x in X];assert rank(M)==2**m;counts['rank_vs_states']+=1
print(dict(counts));print('total checks excluding function count:',sum(v for k,v in counts.items() if k!='functions'))
# Heterogeneous grouped leaves: choose Frobenius-lifted local MLEs on one block,
# ordinary local MLEs on another. Evaluate via exact cross factorization.
for _ in range(24):
    n=rng.randrange(3,7); k=rng.randrange(1,n); X,Y=bits(k),bits(n-k)
    f={x+y:rng.randrange(2) for x in X for y in Y}; A=[[f[x+y] for y in Y] for x in X]
    I=[];J=[];M=[]
    def c(x):return mmv([A[x][j] for j in J],M) if J else []
    while True:
        bad=next(((i,j) for i in range(len(X)) for j in range(len(Y)) if A[i][j]!=xor(t*A[p][j] for t,p in zip(c(i),I))),None)
        if bad is None:break
        i,j=bad;I.append(i);J.append(j);M=inv([[A[i][j] for j in J] for i in I]);assert M is not None
    C=[c(i) for i in range(len(X))]
    def ev(z):
        zz=[mul(t,t) for t in z[:k]]
        left=[mle(dict(zip(X,[row[j] for row in C])),zz) for j in range(len(I))]
        right=[mle(dict(zip(Y,A[i])),z[k:]) for i in I]
        return xor(mul(a,b) for a,b in zip(left,right))
    for a in bits(n):assert ev(a)==f[a];counts['hybrid_boolean']+=1
    for __ in range(3):
        z=[rng.randrange(256) for i in range(n)];assert ev(z)==mle(f,[mul(t,t) for t in z[:k]]+z[k:]);counts['hybrid_field']+=1
    a=[rng.randrange(256) for i in range(n)];x=[rng.randrange(256) for i in range(n)]
    assert xor(ev([u^mul(t,v) for u,v in zip(a,x)]) for t in range(256))==0;counts['hybrid_lines']+=1
# Abstract near-total leaf lemma: for a binary hierarchy where every node size
# is <=k or >=n-k, if n>3k then a leaf has size >=n-k.
def splits(n,k):
    if n<=k:return n
    for i in range(1,n):
        if (i<=k or i>=N-k) and (n-i<=k or n-i>=N-k):
            yield i,n-i
for N in range(4,101):
    for k in range(1,(N-1)//3+1):
        for n in range(N-k,N+1):
            for a,b in splits(n,k):assert max(a,b)>=N-k;counts['large_child']+=1
print(dict(counts));print('total checks excluding function count:',sum(v for k,v in counts.items() if k!='functions'))
