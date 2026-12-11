from fractions import Fraction as F
# affine expressions in a: (p,q) = p + q*a
def add(x,y): return (x[0]+y[0],x[1]+y[1])
def sub(x,y): return (x[0]-y[0],x[1]-y[1])
def sc(k,x): return (k*x[0],k*x[1])
def val(x,a): return x[0]+x[1]*a
def comp(P1,P2,a):
    u1,r1,l1=P1; u2,r2,l2=P2
    c1=val(u1,a); c2=val(add(u2,r1),a)
    u = u1 if c1>=c2 else add(u2,r1)
    num=add((F(-1),1),add(u1,sc(l2+1,add(r1,r2))))
    r=sc(F(1,l2+2),num)
    return (u,r,l2+1)
def s(x): return f"{x[0]}+{x[1]}a"
lo,hi=F(7,12),F(16,27)
pts=[lo+F(1,10000),(lo+hi)/2,hi-F(1,10000)]
for a in pts:
    A=((0,0),(F(-1),2),1)
    B=comp(A,A,a); C=comp(B,B,a)
    dom={'A':A,'B':B,'C':C}
    print("a=",float(a),"B=",s(B[0]),s(B[1]),B[2]," C=",s(C[0]),s(C[1]),C[2])
    for name,dn in [("A[A]","B"),("A[B]","B"),("A[C]","B"),("B[A]","B"),("B[B]","C"),("B[C]","C"),("C[A]","B"),("C[B]","C"),("C[C]","C")]:
        out=comp(dom[name[0]],dom[name[2]],a); D=dom[dn]
        du=sub(out[0],D[0]); dr=sub(out[1],D[1])
        print("   ",name,"dom",dn,"Du=",s(du),"=",float(val(du,a)),"Dr=",s(dr),"=",float(val(dr,a)),"ell",out[2],D[2])
