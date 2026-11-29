import json,hashlib,sys,collections
from pathlib import Path

def canon(rs):
 B={}
 for r in rs:
  while r>1:
   p=r.bit_length()-1
   if p not in B:B[p]=r;break
   r^=B[p]
  if r==1:return None
 for p in sorted(B):
  for q in B:
   if q>p and B[q]>>p&1:B[q]^=B[p]
 return tuple(B[p] for p in sorted(B))
def clean(F):return sorted(set(c for f in F if (c:=canon(f)) is not None))
def chart(raw):
 g=json.loads(raw);n=4*len(g['types']);p=list(range(n));s=[0]*n;size=[1]*n
 def find(x):
  a=0
  while p[x]!=x:a^=s[x];x=p[x]
  return x,a
 def join(x,y,c):
  a,u=find(x);b,v=find(y)
  if a==b:assert u^v==c;return
  if size[a]<size[b]:a,b=b,a
  p[b]=a;s[b]=u^v^c;size[a]+=size[b]
 seen=set();edges=set()
 for a,b,c in g['edges']:
  assert 0<=a<n and 0<=b<n and a//4!=b//4 and c in (0,1) and a not in seen and b not in seen
  e=tuple(sorted((a//4,b//4)));assert e not in edges;edges.add(e);seen.update([a,b]);join(a,b,c)
 assert len(seen)==n
 for v,t in enumerate(g['types']):
  assert t in ('E','B')
  if t=='E':
   for k in range(1,4):join(4*v,4*v+k,0)
 reps={};ph={};port=[];phase=[];original=[]
 for x in range(n):
  a,b=find(x)
  if a not in reps:reps[a]=len(reps);ph[a]=b;original.append(x)
  port.append(reps[a]);phase.append(b^ph[a])
 rows=[[(port[4*v+k],phase[4*v+k]) for k in range(4)] for v,t in enumerate(g['types']) if t=='B'];freq=collections.Counter(i for f in rows for i,s in f);m=len(original);gauge=max(range(m),key=lambda i:freq[i]);eq=[1<<(gauge+1)]
 for f in rows:
  r=0
  for i,s in f:r^=(1<<(i+1))|s
  eq.append(r)
 R=canon(eq);assert R is not None;piv={r.bit_length()-2:r for r in R};free=[i for i in range(m) if i not in piv];forms={i:1<<(k+1) for k,i in enumerate(free)}
 for i,r in piv.items():
  a=r&1
  for j in free:
   if r>>(j+1)&1:a^=forms[j]
  forms[i]=a
 F=[]
 for f in rows:
  a=[forms[i]^s for i,s in f];F.append((a[0]^a[1],a[0]^a[2]))
 return clean(F),len(free),original[gauge]
def project(F,j):
 q=1<<(j+1);A=[f for f in F if any(r&q for r in f)];assert len(A)<=2;G=[f for f in F if f not in A]
 P=clean(tuple(r&~q for r in f)+tuple((r&~q)^int(bool(r&q)) for r in g) for f in A for g in A)
 assert len(P)<=2
 if len(P)==1:G+=P
 elif len(P)==2:
  U,V=P;assert [r>>1 for r in U]==[r>>1 for r in V];i=next(i for i in range(len(U)) if U[i]!=V[i]);G.append(tuple(r^(U[i] if r!=V[k] else 0) for k,r in enumerate(U) if k!=i))
 return clean(G)
def branch(F,j,b):
 q=1<<(j+1);return clean(tuple((r&~q)^int(bool(r&q) and b) for r in f) for f in F)
def replay(F,A,t):
 while F and () not in F:
  u=next((f[0] for f in F if len(f)==1),None)
  if u is None:break
  j=u.bit_length()-2;q=1<<(j+1);assert j in A;A=A-{j};F=clean(tuple(r^(u^1) if r&q else r for r in f) for f in F)
 if () in F:return t==0
 if not t:return False
 j,l,r=t;return j in A and replay(branch(F,j,0),A-{j},l) and replay(branch(F,j,1),A-{j},r)
if __name__=='__main__':
 cert=json.loads(Path(sys.argv[1]).read_text())
 for name,r in cert.items():
  raw=Path(sys.argv[2],name+'.eb.json').read_bytes();assert len(raw)*8==r['N'] and hashlib.sha256(raw).hexdigest()==r['sha256'];F,h,g=chart(raw);assert h==r['h0'] and g==r['gauge_original_port'];A=set(range(h))
  for j in r['steps']:
   assert j in A;F=project(F,j);A.remove(j)
  assert hashlib.sha256(json.dumps(F,separators=(',',':')).encode()).hexdigest()==r['final_sha256'];assert replay(F,A,r['terminal_tree']);print(name,'UNSAT',len(A))
