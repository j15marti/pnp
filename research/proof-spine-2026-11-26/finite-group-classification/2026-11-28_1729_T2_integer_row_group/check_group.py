#!/usr/bin/env python3
"""Independent rational row-space sign-group checker for STRICT-EB4-v1 bytes."""
import hashlib,json,sys,itertools
from fractions import Fraction as Q
from collections import defaultdict,deque

def check(path,expected_sha,expected_N):
 raw=open(path,'rb').read();assert hashlib.sha256(raw).hexdigest()==expected_sha and 8*len(raw)==expected_N
 G=json.loads(raw);assert G['format']=='STRICT-EB4-v1';T=G['types'];n=4*len(T);adj=[[] for _ in range(n)];used=set();edges=set()
 def add(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
 for a,b,s in G['edges']:
  assert 0<=a<n and 0<=b<n and a//4!=b//4 and s in (0,1) and a not in used and b not in used
  e=tuple(sorted((a//4,b//4)));assert e not in edges;edges.add(e);used.update((a,b));add(a,b,s)
 assert len(used)==n
 for v,t in enumerate(T):
  assert t in ('E','B')
  if t=='E':
   for j in range(1,4):add(4*v,4*v+j,0)
 P={};roots=[]
 for p in range(n):
  if p in P:continue
  roots.append(p);P[p]=(p,0);q=deque([p])
  while q:
   a=q.popleft();r,s=P[a]
   for b,t in adj[a]:
    if b in P:assert P[b]==(r,s^t)
    else:P[b]=(r,s^t);q.append(b)
 rows=set()
 for v,t in enumerate(T):
  if t!='B':continue
  c=defaultdict(int)
  for j in range(4):r,s=P[4*v+j];c[r]+=1-2*s
  c={r:a for r,a in c.items() if a}
  if c:
   if c[min(c)]<0:c={r:-a for r,a in c.items()}
   rows.add(tuple(sorted(c.items())))
 piv={};ops=0
 for row in sorted(rows):
  a={j:Q(v) for j,v in row}
  while a:
   p=min(a);v=a[p]
   if p not in piv:piv[p]={j:w/v for j,w in a.items()};break
   for j,w in piv[p].items():
    z=a.get(j,0)-v*w;ops+=1
    if z:a[j]=z
    elif j in a:del a[j]
 for p in sorted(piv,reverse=True):
  for q in sorted(k for k in piv if k<p):
   v=piv[q].get(p,0)
   if not v:continue
   for j,w in piv[p].items():
    z=piv[q].get(j,0)-v*w;ops+=1
    if z:piv[q][j]=z
    elif j in piv[q]:del piv[q][j]
 graph={p:set() for p in roots}
 for p,a in piv.items():
  assert a[p]==1 and not (set(a)&set(piv)-{p})
  for j in a:graph[p].add(j);graph[j].add(p)
 visited=set();groups=[]
 for p in roots:
  if p in visited:continue
  q=[p];visited.add(p);c=[]
  while q:
   j=q.pop();c.append(j)
   for k in graph[j]-visited:visited.add(k);q.append(k)
  groups.append(sorted(c))
 return dict(sha256=expected_sha,N=expected_N,carriers=len(roots),rows=len(rows),rank=len(piv),groups=groups,group_sizes=sorted(map(len,groups),reverse=True),rref_nonzeros=sum(map(len,piv.values())),rational_coefficient_updates=ops)
if __name__=='__main__':print(json.dumps(check(sys.argv[1],sys.argv[2],int(sys.argv[3])),sort_keys=True))
