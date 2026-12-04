from fractions import Fraction as F
import math
dD=lambda c:((c+2)/c**2-c)/2
print("d_D(1.201)=%.6f  d_D(6/5)="%dD(1.201), F(dD(F(6,5))).limit_denominator(1000), " margin vs 1/2 =", F(dD(F(6,5)))-F(1,2))
print("TQM-1 b+e(c-1) =",1.1+0.5*(1.2005-1))
print("TQM-2 A-moment",0.5+0.25*(3*1.19-1),"<",1.19," B-moment",1.5+1.5*(1.19-1),"<",3*1.19)
print("TQM-2 edge powers",0.25*3/1,1.5*1/3," D=",max(.4,1/3,.25,1.5/3))
# SAM-2 union bound exponent k-d^2+d with d=ceil(2 sqrt k)
for k in [16,64,256,1024]:
    d=math.ceil(2*math.sqrt(k)); print("SAM-2 k=%d d=%d exponent k-d^2+d=%d, width exp k/2-2d=%d"%(k,d,k-d*d+d,k//2-2*d))
# PIB-1 lambda-lambda^2 on (1/4,1/2]
print("PIB-1 min of l-l^2 on [1/4,1/2]:",min(l-l*l for l in [i/10000 for i in range(2500,5001)]))
