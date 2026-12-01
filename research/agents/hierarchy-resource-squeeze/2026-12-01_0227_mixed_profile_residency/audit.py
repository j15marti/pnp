from fractions import Fraction as F
from itertools import product

s=F(7,10); base=F(11,100)

def caps(k, r):
    H=k-(k-1)*s
    a=H-F(1,100*k); q=a-F(1,10); beta=F(3,k)
    u=max(a,q/(1-beta))
    assert beta<=r<=s and q+beta<=a
    def moment(j):
        aj=max(a+j*base,(j+1)*s)
        return max(aj,q+j*r+beta*u,q/(1-beta))
    return u,s,moment

profiles=[F(1,5),F(13,20),F(17,25),F(69,100),s]
for r in profiles:
    hits=[]; direct=[]
    for k in range(40,1001):
        u,s,m=caps(k,r)
        assert u+(k-1)*s>=k
        # compare intact envelopes at every moment order
        orders=list(range(k)) if k<=100 else [0,1,k-1]
        vals=[m(j)+(k-1-j)*s for j in orders]
        assert all(m(j)<=u+j*s for j in orders)
        assert min(vals)==vals[-1] # true for these affine model caps
        if vals[-1]<k: hits.append(k)
    print('r=',r,'first crossing=',hits[0] if hits else None,'hits=',len(hits))
for k in [40,50,100,420,1000]:
    u,s,m=caps(k,F(1,5)); j=k-1
    print('k=',k,'u=',float(u),'m=',float(m(j)),'critical r=',float((k-u)/j),'ordinary=',float(u+j*s),'full=',float(m(j)/k))

# Exhaustive native prism truth and edge-cut checks (even circumference 4..12).
assignments=cuts=0
for l in range(4,13,2):
    sat=[]
    for x in product((0,1),repeat=l):
        assignments+=1
        if all(x[(i-1)%l]+x[i]+x[(i+1)%l]==1 for i in range(l)):
            sat.append(x)
    assert len(sat)==(3 if l%3==0 else 0)
    # Count cuts of size <=3 via all subsets with a fixed vertex outside,
    # exhaustively for l<=8 (2^15 subsets at l=8).
    if l<=8:
        edges=[(t*l+i,t*l+(i+1)%l) for t in (0,1) for i in range(l)]+[(i,l+i) for i in range(l)]
        for mask in range(1,1<<(2*l-1)):
            cuts+=1
            count=sum(((mask>>u)^(mask>>v))&1 for u,v in edges)
            if count<=3:
                assert count==3 and mask.bit_count() in (1,2*l-1)
    print('prism',l,'SAT count',len(sat))
print('assignment checks',assignments,'cut checks',cuts)

# Mixed-profile one-step alternation trading, exact rational arithmetic.
for k in range(2,1001):
    delta=F(1,100*k)
    tA=F(k+1)-delta; sA=F(0)
    cB=1+delta/(2*(k+1))
    eps=k*delta/(4*(k+1)); sB=1-eps
    tB=k*cB-(k-1)*sB
    f=lambda t,s,l:(t+(l-1)*s)/l
    a0,a1=f(tA,sA,k),f(tA,sA,k+1)
    b0,b1=f(tB,sB,k),f(tB,sB,k+1)
    assert a0>=1 and b0>=1 and a0*a1>=1 and b0*b1>=1
    assert a1*b0<1
    # Analytic ITL noncrossing certificates: Jensen gap for A, and B has
    # tB-sB=eps*(k+2). This is the specified recurrence only.
    assert 2*delta/(k+1)<F(1,4*(k+1)**2)
    assert tB-sB==eps*(k+2)
    if k in (2,10,100,1000):
        print('mixed',k,'A alone',float(a0*a1),'B alone',float(b0*b1),'mixed',float(a1*b0),'margin',float(1-a1*b0))

# Heterogeneous expanding-cycle moment example (A->B beta=1.2, B->A beta=.5).
tA,tB=F(27,10),F(2); mA,mB=F(51,10),F(59,20)
assert tA==max(F(3,2),F(3,10)+F(6,5)*tB)
assert tB==max(F(2),F(2,5)+F(1,2)*tA)
assert mA==max(F(39,10),F(3,10)+2*F(6,5)+F(6,5)*tB,F(3,10)+F(6,5)*mB)
assert mB==max(F(5,2),F(2,5)+2*F(1,2)+F(1,2)*tA,F(2,5)+F(1,2)*mA)
assert tB+2*F(3,5)==F(16,5)>3 and mB==F(59,20)<3
print('heterogeneous B: ordinary',tB+2*F(3,5),'moment',mB)
