"""Replay compact row consensus certificate. Requires pinned check40.py (blob 4fd27374cdb5ac47789c526a7feb977fe8a51ea1)."""
import json, sys, hashlib
from pathlib import Path
from functools import lru_cache
import check40 as ck

def affine(eqs,n):
 R={}
 for a,b in eqs:
  while a:
   j=(a&-a).bit_length()-1
   if j not in R:R[j]=(a,b);break
   q,c=R[j];a^=q;b^=c
  else:
   if b:return None
 def lift(x,hom):
  for j,(a,b) in sorted(R.items(),reverse=True):
   x|=(((a&x).bit_count()%2)^(0 if hom else b))<<j
  return x
 return lift(0,False),[lift(1<<i,True) for i in range(n) if i not in R]

def proj(x,I):
 return sum(1<<k for k,i in enumerate(I) if x>>i&1)

@lru_cache(maxsize=50000)
def forms(A,w):
 return [(a,(a&A[0]).bit_count()%2) for a in range(1,1<<w) if all((a&(z^A[0])).bit_count()%2==0 for z in A[1:])]

def close(A,I,n,eq):
 A=list(A)
 while True:
  if any(not a for a in A):return None
  rows=list(eq)
  for J,a in zip(I,A):
   for q,b in forms(a,len(J)):
    rows.append((sum(1<<j for k,j in enumerate(J) if q>>k&1),b))
  s=affine(rows,n)
  if s is None:return None
  p,D=s;B=[]
  for J,a in zip(I,A):
   P={proj(p,J)}
   for d in D:
    e=proj(d,J);P|={x^e for x in P}
   B.append(tuple(x for x in a if x in P))
  if A==B:return A,p,D
  A=B

def check(raw,c):
 assert hashlib.sha256(raw).hexdigest()==c['hash'] and len(raw)*8==c['N_bits']
 assert c['guard']=='EMPTY' and c['residual']=='ROOT' and c['kind']=='row'
 F,V,_,_=ck.reconstruct(json.loads(raw))
 assert V==c['carriers'] and V[0]==c['gauge_root']
 n=len(V);idx={v:i for i,v in enumerate(V)}
 I=[tuple(idx[v] for v in J) for J,A,o in F];A=[tuple(A) for J,A,o in F]
 eq=[(1,0)];base=close(A,I,n,eq)
 for k,tr in enumerate(c['steps']):
  assert base is not None
  A,p,D=base;i=tr['index'];words=tr['words'];live=[];dead=[]
  assert F[i][0]==c['region_scope'][k] and F[i][2]==c['region_owners'][k]
  assert words==list(A[i])
  for z in words:
   B=A.copy();B[i]=(z,);s=close(B,I,n,eq)
   if s is None:dead.append(z)
   else:live.append(s)
  assert dead==tr['dead'] and [len(s[2]) for s in live]==tr['live_dimensions']
  if not live:base=None;assert k==len(c['steps'])-1;break
  Q=[(q&((1<<n)-1),q>>n) for q in tr['equations']]
  for a,b in Q:
   for _,p0,D0 in live:
    assert (a&p0).bit_count()%2==b and all((a&d).bit_count()%2==0 for d in D0)
  B=[tuple(z for z in a if any(z in s[0][j] for s in live)) for j,a in enumerate(A)]
  assert sum(map(len,A))-sum(map(len,B))==tr['rows_removed']
  eq+=Q;base=close(B,I,n,eq)
 assert (base is None)==(c['status']=='UNSAT')
 if base is not None:assert len(base[2])==c['dimension'] and sum(map(len,base[0]))==c['rows']
 # Complement symmetry discharges the gauge (every port complemented).
 return c['status']

if __name__=='__main__':
 print(check(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes())))
