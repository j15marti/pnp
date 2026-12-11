import numpy as np, math
from fractions import Fraction as F
print("Spectral radius of M_eta and asymptotic sqrt(2 eta)+1/4:")
for eta in [1.0, 10.0, 1e3, 1e6]:
    M=np.array([[1,math.sqrt(eta),0],[math.sqrt(eta),0,math.sqrt(eta)],[0,math.sqrt(eta),0]])
    r=max(abs(np.linalg.eigvals(M)))
    print(f"  eta={eta:g}: radius={r:.9f}; 2cos(pi/7)={2*math.cos(math.pi/7):.9f}; (radius - sqrt(2eta) - 1/4)*sqrt(eta)={(r-math.sqrt(2*eta)-0.25)*math.sqrt(eta):.6f}")
    # characteristic polynomial
    cp=np.poly(M); print("   charpoly coeffs", np.round(cp,9), " claimed [1,-1,-2eta,eta]=", [1,-1,-2*eta,eta])
# threshold eta = c^2(c-1)/(2c-1): check c is a root of c^3-c^2-2 eta c + eta = 0
for c in [F(6,5),F(3,2),F(2),F(3)]:
    eta=c*c*(c-1)/(2*c-1)
    val=c**3-c**2-2*eta*c+eta
    print(f"  c={c}: eta={eta} polynomial value at c = {val}")

# next asymptotic term: (radius - sqrt(2 eta) - 1/4)*sqrt(eta) -> 5/(32 sqrt 2), via Newton on c^3-c^2-2*eta*c+eta with high precision
from decimal import Decimal as D, getcontext
getcontext().prec=60
for k in [6,10,14,18]:
    eta=D(10)**k
    f=lambda c: c**3-c**2-2*eta*c+eta
    fp=lambda c: 3*c**2-2*c-2*eta
    c=(2*eta).sqrt()+D("0.25")
    for _ in range(60): c=c-f(c)/fp(c)
    print(k,(c-(2*eta).sqrt()-D("0.25"))*eta.sqrt())
print("5/(32 sqrt2)=",D(5)/(D(32)*D(2).sqrt()))
