"""C04-45 compact certificates; dependency verify43.py at f70240baff890d22d90e3be521c9725191b9371c.
Usage: python bus45.py JOINT-24.eb.json RANDOM-3CNF-40.eb.json
No solver oracle. Original port 10=0 is internal complement gauge, discharged by global complement.
"""
import itertools as it, json, sys, hashlib, time
from pathlib import Path
from verify43 import reconstruct

def H(x):return hashlib.sha256(x).hexdigest()
def J(x):return (json.dumps(x,separators=(',',':'))+'\n').encode()
ROOTS=[('JOINT-24','e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209',5363624,'2d2cd428631ffcf6f2e2d3cc11d8141839007f8a7046f2180784fe7324cc91d2',[(1,0)]),('RANDOM-3CNF-40','8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb',5027816,'5e2d35a9a33959a9667f3473ea2129a34a683b9d405e3f63ddc06230aede363f',[(2,6),(2,14),(3,2),(3,14),(5,5),(7,4),(8,2),(8,4)])]

class Checker:
 def __init__(self,F,g):
  self.F=F;self.g=g;self.ops=0;self.bits=0
  Q=[[q for k in (1,2) for q in it.combinations(V,k)] for V,A,O in F]
  U=sorted({q for L in Q for q in L});self.U=U;ix={q:i for i,q in enumerate(U)}
  self.C=[[ix[q] for q in L] for L in Q];self.W=[{z:[int(all(z>>V.index(v)&1 for v in q)) for q in L] for z in A} for (V,A,O),L in zip(F,Q)]
 def add(self,B,a,b):
  while a:
   self.ops+=1;self.bits+=a.bit_length();i=a.bit_length()-1
   if i not in B:B[i]=(a,b);return True
   v,c=B[i];a^=v;b^=c
  return b==0
 def close(self,S):
  while True:
   n=len(self.U);B={};start=n
   assert self.add(B,1<<self.U.index((self.g[0],)),self.g[1])
   for i,Z in enumerate(S):
    if not Z:return None
    z=sorted(Z);sel=[1<<(start+j) for j in range(len(z))];start+=len(z)
    if not self.add(B,sum(sel),1):return None
    for j,k in enumerate(self.C[i]):
     a=(1<<k)|sum(s for s,w in zip(sel,z) if self.W[i][w][j])
     if not self.add(B,a,0):return None
   G={i:r for i,r in B.items() if i<n};changed=False
   for i,Z in enumerate(S):
    keep=set()
    for z in Z:
     X=G.copy()
     if all(self.add(X,1<<k,b) for k,b in zip(self.C[i],self.W[i][z])):keep.add(z)
    if not keep:return None
    if keep!=Z:S[i]=keep;changed=True
   if not changed:return S

def check(path,root):
 name,h,N,ch,deletions=root;raw=Path(path).read_bytes();assert (H(raw),8*len(raw))==(h,N)
 G=json.loads(raw);F,Hh,rt,sg,nv,tc=reconstruct(G);assert H(J(F))==ch and (rt[10],sg[10])==(10,0)
 Q=Checker(F,(10,0));S=Q.close([set(A) for V,A,O in F]);initial=sum(map(len,S));prefix=None
 for j,(i,z) in enumerate(deletions):
  assert S is not None and z in S[i];T=[x.copy() for x in S];T[i]={z};assert Q.close(T) is None;S[i].remove(z);S=Q.close(S)
  if name.startswith('RANDOM') and j==1:
   assert F[2][0]==[10,32,33,41] and F[2][2]==[8,9,10,11] and S is not None
   assert not any((z&6)==6 for z in S[2]);prefix=sum(map(len,S))
 cert=dict(model='STRICT-EB4-v1',instance_id='STRICT-EB4-v1:sha256:'+h,N_bits=N,guard='EMPTY',residual='ROOT',chart_hash=ch,physical_gauge=[10,0],degree=2,deletions=deletions)
 if name=='JOINT-24':assert S is None
 else:assert S is not None and prefix==1284
 print(json.dumps(dict(name=name,certificate_sha256=H(J(cert)),status='NO' if S is None else 'partial UNKNOWN',initial=initial,remaining=None if S is None else sum(map(len,S)),relative_pair_export=(prefix is not None),events=Q.ops,operand_bits=Q.bits,normalization=nv,table_checks=tc)))
if __name__=='__main__':
 for path,root in zip(sys.argv[1:],ROOTS):check(path,root)
