from itertools import product
import random
rng=random.Random(391)

def add(a,b):return tuple((x+y)%3 for x,y in zip(a,b))
def neg(a):return tuple(-x%3 for x in a)
def sub(a,b):return add(a,neg(b))
def dim(S):
    n=len(S); d=0
    while n>1:
        assert n%3==0;n//=3;d+=1
    return d

def span(cols,z):
    S={z}
    for a in cols:S={add(v,k) for v in S for k in (z,a,neg(a))}
    return S

def plus(U,V):return {add(a,b) for a in U for b in V}
def binary(cols,z):
    S={z}
    for a in cols:S |= {add(v,a) for v in S}
    return S
# exact Z[omega], omega^2=-1-omega
roots=((1,0),(0,1),(-1,-1))
def cmul(a,b):return (a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]-a[1]*b[1])
def csum(seq):
    a=b=0
    for x,y in seq:a+=x;b+=y
    return a,b

def fft(A,t,inverse=False):
    A=list(A); stride=1
    for _ in range(t):
        for start in range(0,len(A),3*stride):
            for i in range(stride):
                ids=[start+i+j*stride for j in range(3)]
                v=[A[j] for j in ids]
                for k,j in enumerate(ids):A[j]=csum(cmul(v[l],roots[((-1 if inverse else 1)*k*l)%3]) for l in range(3))
        stride*=3
    return A

def conv(a,b,t):
    f=fft([(x,0) for x in a],t);g=fft([(x,0) for x in b],t)
    h=fft([cmul(x,y) for x,y in zip(f,g)],t,True)
    assert all(y==0 and x%len(a)==0 for x,y in h)
    return [x//len(a) for x,y in h]

def basis(S,z):
    B=[];L={z}
    for x in sorted(S):
        if x not in L:B.append(x);L=span(B,z)
    return B

def coordlist(B,z):
    L=[z]
    for b in B:L=[add(x,k) for k in (z,b,neg(b)) for x in L]
    return L

def run():
    cases=merges=nontrivial=0
    for d in range(1,5):
        z=(0,)*d
        for _ in range(180):
            cols=[[tuple(rng.randrange(3) for _ in range(d)) for _ in range(rng.randrange(d+2))] for k in range(3)]
            U,V,W=[span(c,z) for c in cols];R=plus(plus(U,V),W)
            target=rng.choice(sorted(R)); T=U&V&W;t=dim(T)
            D=dim(U)+dim(V)+dim(W)-dim(R)
            widths=[dim(U&plus(V,W)),dim(V&plus(U,W)),dim(W&plus(U,V))]
            assert 2*(D-t)<=sum(widths)-t
            assert D>=2*t
            L=coordlist(basis(T,z),z)
            # Exhaustively find quotient representatives, only for checking small cases.
            canon=lambda a:min(add(a,v) for v in T)
            keys={(canon(a),canon(b)) for a in U for b in V if sub(target,add(a,b)) in W}
            assert len(keys)==3**(D-2*t)
            SA,SB=[binary(c,z) for c in cols[:2]]
            out=set()
            for a,b in keys:
                f=[int(add(a,l) in SA) for l in L];g=[int(add(b,l) in SB) for l in L]
                h=conv(f,g,t)
                for l,v in zip(L,h):
                    if v:out.add(add(add(a,b),l))
                merges+=1
                if t:nontrivial+=1
            direct={add(a,b) for a in SA for b in SB if sub(target,add(a,b)) in W}
            assert out==direct
            cases+=1
    print(dict(cases=cases,quotient_merges=merges,nonzero_T_merges=nontrivial))
    # Two disjoint affine-full triangles, from exact-one local constraints.
    L={(x,y) for x,y,s in product(range(2),repeat=3) if x+y+s==1}
    R={(2-x,2-y) for x,y in L};assert not L&R
    assert len(span(L,(0,0)))==9
    a=next(iter(R));assert len(span([sub(x,a) for x in R],(0,0)))==9
    print('affine hull counterexample passed')
if __name__=='__main__':run()
