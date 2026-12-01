from itertools import product
from fractions import Fraction as F

def partition(w,r,B):
    # w[0..T-1] are pre-transition sizes; w[T] is terminal size
    out=[0]; mass=0; lo=0
    for i,v in enumerate(w[:-1]):
        mass+=v**(r-2)
        if mass>=B:
            j=min(range(lo,i+1),key=lambda j:w[j]);out.append(j)
            mass=0;lo=i+1
    out.append(len(w)-1)
    return sorted(set(out))

def audit(w,r,B):
    S=max(w); pts=partition(w,r,B)
    C=sum(x**(r-1) for x in w[:-1])
    assert sum(w[j] for j in pts)*B<=C+2*S*B
    assert all(sum(x**(r-2) for x in w[a:b])<=2*(B+S**(r-2)) for a,b in zip(pts,pts[1:]))

checks=0
for T in range(1,8):
    for w in product(range(1,4),repeat=T+1):
        for r in range(2,6):
            for B in (1,2,3,4,7,10,20):
                audit(w,r,B);checks+=1
print('partition checks',checks)
profiles=[(F('20.3'),F('.71'),F('.11')),(F('20.3'),F('.71'),F(0)),(F('20.3'),F(1),F('.11'))]
for t,s,a in profiles:
    M=lambda j:max(t+j*a,(j+1)*s) # baseline plus a unit-growth final ramp, a<=s, t>=s
    def f(k,r):return max(s,(M(min(r,k-1))+(k-1-min(r,k-1))*s)/k)
    def cross(r):return next((k for k in range(2,101) if f(k,r)<1),None)
    print('profile',t,s,a,'first crossings',[cross(r) for r in (0,1,2,3,10000)])
    for k in (2,10,22,23,50,64,66,68,100,1000,10000):
        print(k,*[str(f(k,r)) for r in (0,1,2,10000)])
    def induction(r):
        for k in range(2,101):
            A=F(1)
            for j in range(k,k+24):
                b=A*f(j,r)
                if b<1:return k,j,str(b)
                if A*s>=1:break
                A*=b
        return None
    print('induction diagnostic', [induction(r) for r in (0,1,2,10000)])
