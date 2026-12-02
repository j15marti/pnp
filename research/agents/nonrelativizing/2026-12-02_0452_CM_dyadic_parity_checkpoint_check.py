from random import Random
from collections import defaultdict
r=Random(20261202)
checks=0
portfolio_checks=0
for N in (4,8,12):
 for L in (2,4):
  if N%L: continue
  m=N//L
  X=list(range(1<<N))
  target={x:tuple(((x>>(j*L))&((1<<L)-1)).bit_count()%2 for j in range(m)) for x in X}
  for d in range(0,min(L,3)+1):
   for s in (0,1,2):
    cap=1<<(N-m+min(m,m*d//L))
    for trial in range(12):
     covered=set()
     for a in range(1<<s):
      def tree(depth):
       if depth==0: return r.randrange(2)
       return (r.randrange(N),tree(depth-1),tree(depth-1))
      trees=[tree(d) for _ in range(m)]
      def evaluate(t,x):
       used=0
       while isinstance(t,tuple):
        i,l,h=t; used|=1<<i;t=h if x>>i&1 else l
       return t,used
      good=set();leaves=defaultdict(list)
      for x in X:
       out=[];probes=0
       for t in trees:
        b,mask=evaluate(t,x);out.append(b);probes|=mask
       out=tuple(out)
       key=(probes,x&probes,out)
       leaves[key].append(x)
       if out==target[x]:good.add(x)
      for (mask,values,out),xs in leaves.items():
       u=sum((mask>>(j*L)&((1<<L)-1)) != ((1<<L)-1) for j in range(m))
       assert len(xs)==1<<(N-mask.bit_count())
       assert sum(target[x]==out for x in xs)<=len(xs)//(1<<u)
       checks+=1
      assert len(good)<=cap
      covered|=good
     assert len(covered)<=min(1<<N, (1<<s)*cap)
     portfolio_checks+=1
print('leaf checks',checks,'portfolio checks',portfolio_checks)
upper=0
for N in (4,8,16):
 for d in (1,2,4,8,16):
  if d>N: continue
  for x in range(1<<N):
   cache={(j,L):((x>>j)&((1<<L)-1)).bit_count()%2 for L in (1,2,4,8,16) if d<L<=N for j in range(0,N,L)}
   assert len(cache)<=N//d
   for L in (1,2,4,8,16):
    if L>N: continue
    for j in range(0,N,L):
     actual=((x>>j)&((1<<L)-1)).bit_count()%2
     decoded=cache[j,L] if L>d else sum((x>>i)&1 for i in range(j,j+L))%2
     assert decoded==actual;upper+=1
print('dyadic cache comparisons',upper)
