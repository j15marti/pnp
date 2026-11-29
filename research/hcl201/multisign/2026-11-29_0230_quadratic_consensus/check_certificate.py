"""Usage: python check_certificate.py native.eb.json certificate.json"""
import sys,json,hashlib,itertools
from collections import Counter
from pathlib import Path
raw=Path(sys.argv[1]).read_bytes();cert=json.loads(Path(sys.argv[2]).read_bytes());net=json.loads(raw)
assert hashlib.sha256(raw).hexdigest()==cert['sha256'] and len(raw)*8==cert['N']
assert net['format']==cert['model']=='STRICT-EB4-v1'
n=4*len(net['types']);adj=[[] for _ in range(n)]
def edge(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for i,t in enumerate(net['types']):
 if t=='E':
  for j in range(1,4):edge(4*i,4*i+j,0)
for a,b,s in net['edges']:edge(a,b,s)
tag=[None]*n
for p in range(n):
 if tag[p] is not None:continue
 tag[p]=(p,0);q=[p]
 while q:
  a=q.pop();r,z=tag[a]
  for b,s in adj[a]:
   if tag[b] is None:tag[b]=(r,z^s);q.append(b)
   else:assert tag[b]==(r,z^s)
f={}
for i,t in enumerate(net['types']):
 if t!='B':continue
 a=tag[4*i:4*i+4];v=tuple(sorted({r for r,s in a}));w=set()
 for pair in itertools.combinations(range(4),2):
  d={};ok=True
  for j,(r,s) in enumerate(a):
   x=int(j in pair)^s
   if r in d and d[r]!=x:ok=False;break
   d[r]=x
  if ok:w.add(sum(d[r]<<j for j,r in enumerate(v)))
 f.setdefault((v,tuple(sorted(w))),[]).append(i)
f=[(v,w,o) for (v,w),o in f.items()]
while True:
 cnt=Counter(x for v,w,o in f for x in v);g=[];changed=False
 for v,w,o in f:
  j=next((i for i,x in enumerate(v) if cnt[x]==1),None)
  if j is None:g.append((v,w,o));continue
  u=v[:j]+v[j+1:];g.append((u,tuple(sorted({sum(((r>>v.index(x))&1)<<i for i,x in enumerate(u)) for r in w})),o));changed=True
 f=g
 if not changed:break
vs=sorted({x for v,w,o in f for x in v});ix={v:i for i,v in enumerate(vs)}
chart={'v':vs,'f':[(tuple(ix[x] for x in v),w,o) for v,w,o in f]}
assert hashlib.sha256(json.dumps(chart,separators=(',',':')).encode()).hexdigest()==cert['root_chart_sha256']
# Sparse sets of square-free monomials using original port labels.
class Basis:
 def __init__(self):self.b={};self.q=[]
 def reduce(self,r):
  r=set(r)
  for k in sorted(self.b,key=lambda t:(len(t),tuple(-i for i in t)),reverse=True):
   if k in r:r^=self.b[k]
  return r
 def add(self,r):
  r=set(r)
  while r:
   k=max(r,key=lambda t:(len(t),tuple(-i for i in t)))
   if k in self.b:r^=self.b[k]
   else:
    self.b[k]=r
    if len(k)==1:self.q.append(r)
    return True
  return False
local=[]
for v,w,o in f:
 a=[int(i not in w) for i in range(1<<len(v))]
 for j in range(len(v)):
  for i in range(len(a)):
   if i>>j&1:a[i]^=a[i^(1<<j)]
 r={tuple(v[j] for j in range(len(v)) if i>>j&1) for i,t in enumerate(a) if t}
 assert all(len(t)<=2 for t in r);local.append(r)
def closure(guard=()):
 B=Basis()
 for r in local:B.add(r)
 if guard:B.add(guard)
 i=0
 while i<len(B.q) and () not in B.b:
  l=B.q[i];i+=1
  for x in vs:
   r=set()
   for t in l:r^={tuple(sorted(set(t)|{x}))}
   B.add(r)
   if () in B.b:break
 return B
parent=closure();assert len(parent.b)==cert['initial_rank'];probe=None;arms=[];checks=0
for row in cert['rows']:
 if row['probe']!=probe:
  probe=row['probe'];guard={(x,) for x in probe};arms=[closure(guard),closure(guard|{()})]
  for B in arms:
   for r in parent.b.values():B.add(r)
 r={tuple(t) for t in row['terms']}
 assert all(not B.reduce(r) for B in arms);checks+=2
 assert parent.add(r) and len(parent.b)==row['rank']
assert len(parent.b)==cert['final_rank']
print('PASS',len(cert['rows']),'independent admissions;',checks,'guarded membership checks; final rank',len(parent.b))
