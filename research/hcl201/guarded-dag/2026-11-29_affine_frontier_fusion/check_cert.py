"""Standalone certificate replay. Usage: python check_cert.py native.eb.json cert.json"""
import sys,json,hashlib,itertools as it,collections as co
from pathlib import Path
raw=Path(sys.argv[1]).read_bytes();c=json.loads(Path(sys.argv[2]).read_text());assert c['model']=='STRICT-EB4-v1' and c['guard']=='EMPTY' and c['residual']=='ROOT' and not c['parents'];assert (hashlib.sha256(raw).hexdigest(),8*len(raw))==(c['instance_id'].split(':')[-1],c['N']);G=json.loads(raw);assert G['format']==c['model'];n=4*len(G['types']);adj=[[] for _ in range(n)];edges=set();ports=set();m=co.Counter()
def add(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for a,b,s in G['edges']:
 e=tuple(sorted((a//4,b//4)));assert 0<=a<n and 0<=b<n and a//4!=b//4 and e not in edges and a not in ports and b not in ports and s in (0,1);edges.add(e);ports.update((a,b));add(a,b,s)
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
   m['edge_visits']+=1
   if b in pm:assert pm[b]==(r,s^t)
   else:pm[b]=(r,s^t);q.append(b)
rows=set()
for v,t in enumerate(G['types']):
 if t=='B':
  a=tuple(sorted(pm[4*v+j] for j in range(4)));b=tuple(sorted((x,1-s) for x,s in a));rows.add(min(a,b))
F=[]
for row in sorted(rows):
 vs=tuple(sorted(set(v for v,s in row)));W=[]
 for w in it.product((0,1),repeat=len(vs)):
  m['occupancy_tests']+=1;d=dict(zip(vs,w))
  if sum(d[v]^s for v,s in row)==2:W.append(w)
 F.append((vs,tuple(W)))
proof=c['certificate'];assert proof['ports']==c['original_ids']['ports'];rhs=proof['rhs']^1;S=set()
for p in proof['ports']:
 v,s=pm[p];rhs^=s;S.symmetric_difference_update({v})
vs=tuple(sorted(S));W=tuple(w for w in it.product((0,1),repeat=len(vs)) if sum(w)%2==rhs);F=dict(enumerate(F+[(vs,W)]));k=len(F);elims=0
while True:
 inc=co.defaultdict(list)
 for i,(vs,W) in F.items():
  for v in vs:inc[v].append(i);m['incidence_scans']+=1
 choices=[]
 for v,ids in inc.items():
  if len(ids)<=2:
   scope=tuple(sorted(set().union(*(set(F[i][0]) for i in ids))))
   if len(scope)<=8:choices.append((len(scope),len(ids),v,ids,scope))
 if not choices:break
 _,_,v,ids,scope=min(choices);out=tuple(x for x in scope if x!=v);T=set()
 for tup in it.product(*(F[i][1] for i in ids)):
  d={};ok=True
  for i,w in zip(ids,tup):
   for a,b in zip(F[i][0],w):
    m['join_reads']+=1
    if a in d and d[a]!=b:ok=False
    d[a]=b
  if ok:T.add(tuple(d[x] for x in out))
 for i in ids:del F[i]
 F[k]=(out,tuple(sorted(T)));k+=1;elims+=1
assert elims==proof['eliminations'];F=list(F.values());active={v for vs,W in F for v in vs}
def replay(D,p):
 changed=True
 while changed:
  changed=False
  for vs,W in reversed(F):
   V=[]
   for w in W:
    m['row_reads']+=1
    if all(b in D[v] for v,b in zip(vs,w)):V.append(w)
   if not V:return True
   for j,v in enumerate(vs):
    z=D[v]&{w[j] for w in V}
    if z!=D[v]:D[v]=z;changed=True
 if len(p)!=4 or p[0]!='B' or p[1] not in D:return False
 v=p[1]
 for b in D[v]:
  q=D.copy();q[v]={b}
  if not replay(q,p[2+b]):return False
 return True
assert replay({v:{0,1} for v in active},proof['proof']);print(json.dumps({'verified':True,'eliminations':elims,'work':dict(m)}))
