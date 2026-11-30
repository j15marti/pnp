"""Exact independent small-packet histogram for the energy-lock swap.
No SAT oracle or noninteger arithmetic. Run with Python 3."""
from collections import Counter
from itertools import product
from math import prod

def S(l,a,b,c):
    return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
H=[c for j,l in enumerate([(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]) for c in S(l,4+3*j,5+3*j,6+3*j)]
del H[3]
V=H[:]
V[0]=(-1,-4,5)
V[9]=(1,-10,11)

def mask(c):
    return (sum(1<<(l-1) for l in c if l>0),sum(1<<(-l-1) for l in c if l<0))
def hist(C):
    M=[mask(c) for c in C]; T=Counter()
    for z in range(1<<15):
        e=sum(not ((p&z) or (q&~z)) for p,q in M)
        T[tuple(z>>(v-1)&1 for v in (4,5,6)),e]+=1
    return T
HT,VT=hist(H),hist(V)
assert [HT[b,0] for b in product(range(2),repeat=3)]==[96,0,0,0,0,0,0,0]
assert [VT[b,0] for b in product(range(2),repeat=3)]==[96,16,16,16,32,32,16,0]

def packet(L,yes):
    q=12+3*L*L
    def v(r,c,k):return 13+3*((r%L)*L+c%L)+k
    F=[(i,-(i%q+1),-((i+1)%q+1)) for i in range(1,q+1) if i!=3]
    F += [(4,5,7),(6,8,11),(9,10,12)]
    F += [(v(r,c,0),v((r+1)%L,c,1),v(r,c,2)) for r in range(L) for c in range(L)]
    for j,G in enumerate((H,V if yes else H)):
        F += [tuple((abs(l)+q+15*j)*(1 if l>0 else -1) for l in C) for C in G]
    F += [(q+4,1,3),(q+5,q+6,2),(q+19,3,-5),(q+20,q+21,-4)]
    return F,q+30

def small_count(yes):
    F,n=packet(1,yes);q=n-30
    ring=[mask(C) for C in F[:-42] if C!=(4,5,7)]
    out=[0,0]
    for z in range(1<<q):
        e=sum(not ((p&z) or (r&~z)) for p,r in ring)
        if e>1:continue
        x=lambda i:z>>(i-1)&1
        P=[]
        for j in (0,1):
            T=VT if j and yes else HT
            a=[0,0]
            for b in product(range(2),repeat=3):
                u,v,w=b
                h=(int(not(u or x(1) or x(3)))+int(not(v or w or x(2)))) if j==0 else (int(not(u or x(3) or not x(5)))+int(not(v or w or not x(4))))
                for t in range(2-h):a[t+h]+=T[b,t]
            P.append(a)
        (a,b),(c,d)=P
        out[e]+=a*c
        if e==0:out[1]+=a*d+b*c
    return out

def swap_join(L,yes):
    F,n=packet(L,True);U,u=packet(1,yes)
    j=F.index((4,5,7));k=U.index((4,5,7))
    F[j]=(n+4,5,7)
    U=[tuple((abs(l)+n)*(1 if l>0 else -1) for l in C) for C in U]
    U[k]=(4,n+5,n+7)
    return F+U,n+u

def rank(F):
    B={}
    for C in F:
        r=sum(1<<(abs(l)-1) for l in C)
        while r:
            p=r.bit_length()-1
            if p not in B:B[p]=r;break
            r^=B[p]
    return len(B)

if __name__=='__main__':
    no=small_count(False);yes=small_count(True)
    assert no==[0,40313856] and yes[0]==13824
    print('fixed packet Z0,Z1:',no,yes)
    assert 13824*no[1]==557298745344
    assert 13824*yes[0]==191102976
    for L in (3,5,8,16,32,64):
        for label in (False,True):
            F,n=swap_join(L,label);d=Counter(l for C in F for l in C)
            assert len(F)*3==4*n and all(d[i]==d[-i]==2 for i in range(1,n+1))
            assert all(len(set(map(abs,C)))==3 for C in F)
            assert len(set(tuple(sorted(C)) for C in F))==len(F)
            assert n-rank(F)==4
    print('PASS: 12 strict roots; packet counts, rank and balance.')
