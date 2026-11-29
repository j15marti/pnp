"""Standalone replay of two source-port row probes; Python standard library only."""
import hashlib,json,itertools as I,collections as C,sys
from pathlib import Path
p=Path(sys.argv[1]);raw=p.read_bytes();assert len(raw)*8==5027816 and hashlib.sha256(raw).hexdigest()=='8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb'
G=json.loads(raw);n=4*len(G['types']);adj=[[] for _ in range(n)];ports=set();edges=set()
def add(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for a,b,s in G['edges']:
 e=tuple(sorted((a//4,b//4)));assert 0<=a<n and 0<=b<n and e[0]!=e[1] and e not in edges and a not in ports and b not in ports and s in (0,1);edges.add(e);ports.update((a,b));add(a,b,s)
assert len(ports)==n
for v,t in enumerate(G['types']):
 assert t in ('E','B')
 if t=='E':
  for j in range(1,4):add(4*v,4*v+j,0)
pm={}
for i in range(n):
 if i in pm:continue
 pm[i]=(i,0);q=[i]
 for a in q:
  r,s=pm[a]
  for b,t in adj[a]:
   if b in pm:assert pm[b]==(r,s^t)
   else:pm[b]=(r,s^t);q.append(b)
rows=set()
for v,t in enumerate(G['types']):
 if t=='B':
  a=tuple(sorted(pm[4*v+j] for j in range(4)));rows.add(min(a,tuple(sorted((x,1-s) for x,s in a))))
F=[]
for row in sorted(rows):
 vs=tuple(sorted({v for v,s in row}));W=[]
 for w in I.product((0,1),repeat=len(vs)):
  d=dict(zip(vs,w))
  if sum(d[v]^s for v,s in row)==2:W.append(w)
 F.append((vs,W))
pairs=[];inc=C.defaultdict(list)
for i,(s,W) in enumerate(F):
 for v in s:inc[v].append(i)
for i,(s,W) in enumerate(F):
 for j in sorted(set().union(*(set(inc[v]) for v in s))-{i}):
  t=F[j][0];a=sorted(set(s)&set(t));pairs.append((i,j,tuple(s.index(v) for v in a),tuple(t.index(v) for v in a)))
def check(probe):
 pins={}
 for p,b in probe:
  v,s=pm[p];assert v not in pins or pins[v]==(b^s);pins[v]=b^s
 R=[(s,[w for w in W if all(v not in pins or pins[v]==b for v,b in zip(s,w))]) for s,W in F];m=C.Counter();changed=True
 while changed:
  changed=False
  if any(not W for s,W in R):return False,dict(m)
  for i,j,a,b in pairs:
   s,W=R[i];t,Z=R[j];keys={tuple(w[k] for k in b) for w in Z};m['key_rows']+=len(Z);V=[w for w in W if tuple(w[k] for k in a) in keys];m['tested_rows']+=len(W)
   if len(V)!=len(W):R[i]=(s,V);changed=True;m['deletions']+=len(W)-len(V)
   if not V:return False,dict(m)
 return True,dict(m)
a=list(zip((10,217,425,496),(1,1,0,0)));b=list(zip((10,161,208,361),(1,0,1,0)))
result={k:check(probe) for k,probe in [('first',a),('second',b),('joint',a+b)]};assert not result['first'][0] and not result['joint'][0] and result['second'][0];print(json.dumps(result,sort_keys=True))
