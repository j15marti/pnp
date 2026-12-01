# Independent finite tests of three peer lanes. No asymptotic or physical-resource inference.
import random,itertools
from fractions import Fraction as F
rng=random.Random(20261201)
def affine(n):
 S={rng.randrange(1<<n)}
 for _ in range(rng.randrange(n+1)):
  v=rng.randrange(1<<n); S|={a^v for a in S}
 return S
checks=0
for _ in range(1600):
 n=rng.randrange(1,7); e=1<<rng.randrange(n);A=affine(n);holes=[A&affine(n) for _ in range(rng.randrange(7))];holes=[b for b in holes if b]
 pi=lambda S:{x&~e for x in S}
 full=lambda S:all((x^e) in S for x in S)
 R=A-set().union(*holes)
 for universal in (False,True):
  if universal:
   calc=pi(A)-set().union(*(pi(b) for b in holes)) if full(A) else set()
   ref={x for x in pi(A) if x in R and x^e in R}
  elif not full(A):calc=pi(A)-set().union(*(pi(b) for b in holes));ref=pi(R)
  else:
   excluded=[pi(b) for b in holes if full(b)]
   single=[b for b in holes if not full(b)]
   excluded += [pi(b&{x^e for x in c}) for b,c in itertools.combinations(single,2)]
   calc=pi(A)-set().union(*excluded);ref=pi(R)
  assert calc==ref;checks+=1
print('CTCC16 exact finite projections',checks)
clauses=[(0,1,11),(0,1,2),(1,2,3),(2,3,4),(3,4,11),(5,6,16),(5,7,9),(6,7,8),(7,8,9),(6,8,10),(4,9,10),(10,11,12),(12,13,17),(12,13,14),(13,14,15),(14,15,16),(15,16,17),(0,5,17)]
gates={};count=0
for c in itertools.combinations(range(18),6):
 count+=1;S=set(c)
 if all(sum(x in S for x in row)==1 for row in clauses):
  a,b=int(0 in S),int(6 in S);assert (a,b) not in gates;gates[a,b]=S;assert int(2 in S)==(1-a)*b
assert len(gates)==4
words=0
for m in range(2,13):
 bad=[]
 for u in itertools.product((0,1),repeat=m):
  y=u[0]
  for a in u[1:]:y=int(2 in gates[a,y])
  if y:bad.append(u)
  words+=1
 assert bad==[(1,)+(0,)*(m-1)]
print('KCR07 gate candidates',count,'chain local-table visible words',words)
def cap(k,p,coarse=False):
 s=F(7,10);t=s+(1-s)*k-F(1,100*k);qs=t-F(1,10);ql=F(k,10);bs=F(1,k*k);bl=F(1,k)
 if coarse:tau=max(t,max(qs,ql)+p*bl)
 else:tau=max(t,qs+p*bs,ql+p*bl)
 return tau+(k-1)*max(s,p*bl)
checks=0
for k in range(8,201):
 for p in range(1,7*k//10+1):
  assert cap(k,p)<k;checks+=1
 pcrit=F(7*k,10)+F(1,100*(k-1))
 assert cap(k,pcrit)==k;checks+=1
for p in range(4,101):
 assert cap(2*p,p)<2*p and cap(2*p,p,True)>2*p;checks+=1
print('QSPEC1 exact arithmetic comparisons',checks)
