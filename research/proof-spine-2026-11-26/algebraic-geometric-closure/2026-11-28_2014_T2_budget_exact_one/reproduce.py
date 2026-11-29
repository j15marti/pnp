"""Reproduce guarded odd-dependency packing and modular contradiction.
Usage: python reproduce.py pinned-benchmarks.json
SciPy LP is proposal only. Exact integer checker verifies each admitted row.
Indices in certificate are zero-based original clause positions.
"""
import itertools as it, json, hashlib, math, collections, sys
import numpy as np
from scipy.optimize import linprog
from scipy.sparse import coo_matrix

corpus=json.load(open(sys.argv[1]))
raw=next(x["dimacs"] for x in corpus["instances"] if x["id"]=="RANDOM-3CNF-40").encode("ascii")
assert len(raw)*8==17480 and hashlib.sha256(raw).hexdigest()=="cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67"
C=[list(map(int,l.split()))[:-1] for l in raw.decode().splitlines()[1:]]
m=len(C)
A=[];b=[]
for c in C:
 a=0
 for l in c:a^=1<<(abs(l)-1)
 A.append(a);b.append(1^(sum(l<0 for l in c)&1))
def odd(g):
 a=r=0
 for i in g:a^=A[i];r^=b[i]
 return a==0 and r==1
S=set()
def add(g):
 g=tuple(sorted(g))
 if odd(g):S.add(g)
D=collections.defaultdict(lambda:[[],[]]);D[0][0].append(())
for k in (1,2):
 for g in it.combinations(range(m),k):
  a=r=0
  for i in g:a^=A[i];r^=b[i]
  for h in D[a][1-r]:add(set(g)^set(h))
  D[a][r].append(g)
for order in [list(range(m)),list(reversed(range(m)))]+[list(range(i,m))+list(range(i)) for i in range(1,min(m,32))]:
 B={}
 for i in order:
  a=A[i];h=1<<i;r=b[i]
  while a:
   p=a.bit_length()-1
   if p not in B:B[p]=(a,h,r);break
   aa,hh,rr=B[p];a^=aa;h^=hh;r^=rr
  if not a and r:add(j for j in range(m) if h>>j&1)
arr=np.empty(math.comb(m,3),dtype=np.uint64);ix=0
for i in range(m):
 for j in range(i+1,m):
  k=np.arange(j+1,m,dtype=np.int64);l=len(k)
  if not l:continue
  masks=np.array([A[int(z)] for z in k],dtype=np.uint64)^np.uint64(A[i]^A[j])
  arr[ix:ix+l]=(masks<<np.uint64(24))|np.uint64((i<<16)|(j<<8))|k.astype(np.uint64);ix+=l
assert ix==len(arr);arr.sort()
masks=arr>>np.uint64(24);idx=np.flatnonzero(masks[1:]==masks[:-1]);last=-2;first=[None,None]
for i0 in idx:
 i=int(i0)
 if i!=last+1:first=[None,None];start=i
 else:start=i+1
 for j in range(start,i+2):
  v=int(arr[j]);g=((v>>16)&255,(v>>8)&255,v&255);r=b[g[0]]^b[g[1]]^b[g[2]]
  if first[1-r] is not None:add(set(g)^set(first[1-r]))
  if first[r] is None:first[r]=g
 last=i
gs=sorted(S,key=lambda g:(len(g),g));print("candidate groups",len(gs))
r=[];c=[]
for j,g in enumerate(gs):
 for i in g:r.append(i);c.append(j)
M=coo_matrix((np.ones(len(r)),(r,c)),shape=(m,len(gs))).tocsc()
obj=np.ones(len(gs));z0=linprog(-obj,A_ub=M,b_ub=np.ones(m),bounds=(0,None),method="highs")
if not z0.success:raise SystemExit("UNKNOWN")
p=-z0.ineqlin.marginals
order=sorted(range(len(gs)),key=lambda j:(sum(p[list(gs[j])]),-z0.x[j],len(gs[j]),gs[j]))
E=[];certs=[]
for j in order[:220]:
 obj[j]=3;z=linprog(-obj,A_ub=M,b_ub=np.ones(m),bounds=(0,None),method="highs",options={"time_limit":2});obj[j]=1
 if z.x is None:continue
 W=[(i,math.floor(float(w)*10**6+1e-7)) for i,w in enumerate(z.x) if w>0]
 W=[(i,w) for i,w in W if w>0];load=[0]*m;num=0
 for i,w in W:
  assert odd(gs[i])
  for a in gs[i]:load[a]+=w
  num+=w*(3 if i==j else 1)
 den=max([10**6,*load])
 if num<=34*den:continue
 assert any(i==j for i,w in W) and odd(gs[j])
 # Exact replay with independent literal-count XOR, no floating point.
 checked=[0]*m;total=0
 for i,w in W:
  cnt=collections.Counter();rhs=0
  for k in gs[i]:
   checked[k]+=w;rhs^=1
   for l in C[k]:cnt[abs(l)]^=1;rhs^=int(l<0)
  assert not any(cnt.values()) and rhs==1
  total+=w*(3 if i==j else 1)
 assert max(checked)<=den and total==num and total>34*den
 E.append(gs[j]);certs.append({"target":gs[j],"denom":den,"numer":num,"weights":[[gs[i],w] for i,w in W]})
 if len(E)<4:continue
 for prime in (2,3,5,7,11):
  basis={};n=len(E);core=None
  for k,g in enumerate(E):
   v=np.zeros(m+1,dtype=np.int64);v[list(g)]=1;v[-1]=1
   u=np.zeros(n,dtype=np.int64);u[k]=1
   for i,(a,h) in sorted(basis.items()):
    if v[i]:q=v[i];v=(v-q*a)%prime;u=(u-q*h)%prime
   pos=np.flatnonzero(v[:-1])
   if not len(pos):
    if v[-1]:core=[(g,int(w)) for g,w in zip(E,u) if w];break
   else:
    i=int(pos[0]);q=pow(int(v[i]),-1,prime);basis[i]=(v*q%prime,u*q%prime)
  if core:
   lhs=[0]*m;rhs=0
   for g,w in core:
    assert g in E and 0<w<prime
    for i in g:lhs[i]=(lhs[i]+w)%prime
    rhs+=w
   assert not any(lhs) and rhs%prime
   json.dump({"B":34,"accepted":certs,"modulus":prime,"core":core,"rhs":rhs%prime},open("budget-exact-one-generated.json","w"),indent=1)
   print("VERIFIED unconditional D>=35",len(E),len(core),prime,rhs%prime)
   sys.exit(0)
print("UNKNOWN: no modular contradiction found within cap")
