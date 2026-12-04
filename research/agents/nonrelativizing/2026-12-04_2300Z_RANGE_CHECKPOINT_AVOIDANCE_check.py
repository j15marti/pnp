from itertools import product
from functools import lru_cache
from fractions import Fraction as F
checks=0
for states in (2,3,4):
 for f in product(range(states),repeat=states):
  for B in (2,3):
   for D in (1,2):
    def jump(a,t):
     for _ in range(t): a=f[a]
     return a
    @lru_cache(None)
    def reach(k,a,z):
     if k==0:return jump(a,D)==z
     return any(all(reach(k-1,c[i],c[i+1]) for i in range(B)) for mid in product(range(states),repeat=B-1) for c in [(a,)+mid+(z,)])
    for k in (0,1,2,3):
     for a,z in product(range(states),repeat=2):
      assert reach(k,a,z)==(jump(a,D*B**k)==z)
      checks+=1
print('Checkpoint endpoint checks:',checks)
checks=0
for k in range(1,13):
 for i in range(0,20):
  u=F(i,20)
  for j in range(20,20*(k+2)):
   q=F(j,20)
   if q+k*u<k+1:
    slack=k+1-q-k*u
    sigma=u+min((1-u)/2,slack/(4*k))
    eps=min(sigma/2,slack/4)
    assert u<sigma<1 and 0<eps<sigma and q+eps<1+k*(1-sigma)
    checks+=1
print('Exact diagonal slack checks:',checks)
