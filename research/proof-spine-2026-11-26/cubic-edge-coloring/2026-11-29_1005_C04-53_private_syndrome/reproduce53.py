"""Reproduce C04-53 native hybrid block response from exact native bytes.
Dependency: check40.py at commit dff23bd4b387997ff2d35c77ee491dda0be753f6.
Usage: python reproduce53.py JOINT-24.eb.json [RANDOM-3CNF-40.eb.json]
This compact reproducer is separate from the detailed audit's lift/check scripts.
"""
import sys,json,hashlib,collections as co
from fractions import Fraction
from pathlib import Path
from check40 import normalize
ROOTS={
'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209':(5363624,248,24,224,'860f149752f42ad641dcb00b06aa88a7e05cf922cc0c87c7f74fba5dc1627651'),
'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb':(5027816,224,40,184,'39efc857460c89855021f4e53f7ea3055796eb1eecb59a9129135e40782c1fb6')}
def parity(x):return x.bit_count()&1
def basis(ms):
 B={}
 for m in ms:
  while m:
   p=m.bit_length()-1
   if p not in B:B[p]=m;break
   m^=B[p]
 return B
def rem(m,B):
 for p,v in sorted(B.items(),reverse=True):
  if m>>p&1:m^=v
 return m
def code(m,B):
 z=0;D={p:(v,i) for i,(p,v) in enumerate(B.items())}
 while m:
  v,i=D[m.bit_length()-1];m^=v;z^=1<<i
 return z
def affine(eq,n):
 B={};mask=(1<<n)-1
 for row in eq:
  while row&mask:
   p=(row&mask).bit_length()-1
   if p not in B:B[p]=row;break
   row^=B[p]
  else:assert not row
 def lift(x,b):
  for p,row in sorted(B.items()):x|=(parity(row&x)^((row>>n)&b))<<p
  return x
 return lift(0,1),[lift(1<<i,0) for i in range(n) if i not in B]
def fw(a):
 k=1
 while k<len(a):
  for i in range(0,len(a),2*k):
   for j in range(i,i+k):u,v=a[j],a[j+k];a[j]=u+v;a[j+k]=u-v
  k*=2
 return a
def source(raw):
 D,_=normalize(json.loads(raw));V=sorted({v for row in D for v,b in row});ix={v:i for i,v in enumerate(V)};n=len(V);eq=[1]
 for row in D:
  x=0
  for v,b in row:x^=(1<<ix[v])|(b<<n)
  eq.append(x)
 p,Z=affine(eq,n);h=len(Z);s=1<<h;L=[sum(((z>>i)&1)<<j for j,z in enumerate(Z)) for i in range(n)];P=co.Counter();O=co.Counter(v for row in D for v,b in row)
 for row,owners in D.items():
  X=[(L[ix[v]],((p>>ix[v])&1)^b) for v,b in row];w=len(owners)*s//4;P[0]+=w
  a,b=X[0]
  for c,d in X[1:]:P[a^c]+=w*(-1 if b^d else 1)
 return {m:c for m,c in P.items() if c},basis(L[ix[v]] for v in V if O[v]>2),h,s

def response(P,U):
 M=[];E={};R=[];A=co.Counter()
 for m,c in sorted(P.items()):
  b=rem(m,U)
  if not b:A[m]=c;continue
  z=1<<len(M);M.append((m,c));A[0]-=abs(c)
  while b:
   p=b.bit_length()-1
   if p not in E:E[p]=(b,z);break
   v,w=E[p];b^=v;z^=w
  else:R.append(z)
 groups=[]
 for r in R:
  hits=[g for g in groups if any(v&r for v in g)]
  for g in hits:groups.remove(g)
  groups.append([r]+[v for g in hits for v in g])
 ledger=co.Counter()
 for G in groups:
  I=[i for i in range(len(M)) if any(r>>i&1 for r in G)];d=len(G);q=len(I)-d;rhs=[];off=0
  for j,r in enumerate(G):
   m=b=0
   for i in I:
    if r>>i&1:m^=M[i][0];b^=int(M[i][1]>0)
   rhs.append(m);off|=b<<j
  W=basis(rhs);k=len(W);D=1<<k;rc=[code(m,W) for m in rhs];T=[None]*D
  if d<=19 and len(I)*(1<<d)<=(1<<(q+k))*(q+k+1):
   costs={0:0}
   for i in I:
    v=sum(((r>>i)&1)<<j for j,r in enumerate(G));w=abs(M[i][1]);new=costs.copy()
    for t,c in costs.items():new[t^v]=min(new.get(t^v,c+w),c+w)
    costs=new
   T=[costs[off^sum(parity(m&b)<<j for j,m in enumerate(rc))] for b in range(D)];ledger['dual_groups']+=1
  else:
   assert q+k<=19;V=basis(M[i][0] for i in I);assert len(V)==q+k;rows=[sum(((r>>i)&1)<<j for j,i in enumerate(I)) for r in G];weights=co.defaultdict(int)
   for j,i in enumerate(I):weights[abs(M[i][1])]|=1<<j
   for b in range(D):
    t=off^sum(parity(m&b)<<j for j,m in enumerate(rc));p,Z=affine([r|(((t>>j)&1)<<len(I)) for j,r in enumerate(rows)],len(I));assert len(Z)==q;z=p;best=None
    for j in range(1<<q):
     if j:z^=Z[(j&-j).bit_length()-1]
     v=sum(w*(z&m).bit_count() for w,m in weights.items())
     if best is None or v<best:best=v
    T[b]=best
   ledger['primal_groups']+=1
  for j,c in enumerate(fw(T)):
   if c:
    m=0
    for i,v in enumerate(W.values()):
     if j>>i&1:m^=v
    A[m]+=Fraction(2*c,D)
 assert all(c.denominator==1 if isinstance(c,Fraction) else True for c in A.values())
 return {m:int(c) for m,c in A.items() if c},len(E),ledger

def step(P,d):
 p=1<<(d.bit_length()-1);A=co.Counter();B={}
 for m,c in P.items():
  if parity(m&d):B[m&~p]=c
  else:A[m&~p]+=c
 ref=next(iter(B));V=basis(m^ref for m in B);r=len(V);assert r<=12;a=[0]*(1<<r)
 for m,c in B.items():a[code(m^ref,V)]+=c
 fw(a);fw(a:=[-abs(v) for v in a])
 for j,c in enumerate(a):
  assert c%(1<<r)==0
  if c:
   m=0
   for i,v in enumerate(V.values()):
    if j>>i&1:m^=v
   A[m]+=c//(1<<r)
 return {m:c for m,c in A.items() if c}
def run(path):
 raw=Path(path).read_bytes();N,h,k,q,H=ROOTS[hashlib.sha256(raw).hexdigest()];assert len(raw)*8==N;P,U,h0,s=source(raw);assert (h0,len(U))==(h,k);A,q0,ledger=response(P,U);assert q0==q
 digest=hashlib.sha256(json.dumps(sorted(A.items()),separators=(',',':')).encode()).hexdigest();assert digest==H
 print(path,h,'->',k,'terms',len(P),'->',len(A),dict(ledger),'checked SHA256',digest)
 if k==24:
  P={code(m,U):c for m,c in A.items()};active=list(range(k))
  for d in [2097152,16,8,4096,64,4]:P=step(P,d);active.remove(d.bit_length()-1)
  a=[0]*(1<<len(active))
  for m,c in P.items():a[sum(((m>>i)&1)<<j for j,i in enumerate(active))]+=c
  assert min(fw(a))==4*s;print('parity-restricted minimum physical violations = 4, UNSAT')
if __name__=='__main__':
 for p in sys.argv[1:]:run(p)
