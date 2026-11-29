from math import log
def H(p): return 0 if p<=0 or p>=1 else -p*log(p)-(1-p)*log(1-p)
D=4.6
best=None
for di in range(1,50):
    d=di/100
    # find largest kappa such that f(k)<0 for all k in (0,kappa]
    k=1e-6; last=None
    while k<0.5:
        v=(1.5+d)*k
        if v>=1: break
        f=D*H(k/D)+H(v)+3*k*log(v)
        if f>=0: break
        last=k; k*=1.01
    if last:
        val=2*d*last
        if best is None or val>best[0]: best=(val,d,last)
    print(d, last, 2*d*last if last else None)
print("best eps*gamma",best)
