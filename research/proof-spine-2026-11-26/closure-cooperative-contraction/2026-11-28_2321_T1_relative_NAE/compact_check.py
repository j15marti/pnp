"""Replay T1-22 compact ROOT/EMPTY certificates from exact strict E/B bytes.
Standard library only. No producer, source map, reference label, or SAT oracle.
Usage: python compact_check.py original.eb.json compact.json
"""
import collections as C, hashlib, json, sys
from pathlib import Path
H=lambda b:hashlib.sha256(b).hexdigest()
E=lambda x:(json.dumps(x,separators=(',',':'))+'\n').encode()

def chart(raw):
 g=json.loads(raw);assert g['format']=='STRICT-EB4-v1';n=4*len(g['types']);adj=[[] for _ in range(n)];used=set();pairs=set()
 def edge(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
 for a,b,s in g['edges']:
  assert 0<=a<n and 0<=b<n and a//4!=b//4 and s in (0,1) and a not in used and b not in used
  used.update((a,b));p=tuple(sorted((a//4,b//4)));assert p not in pairs;pairs.add(p);edge(a,b,s)
 assert len(used)==n
 for i,t in enumerate(g['types']):
  assert t in ('E','B')
  if t=='E':
   for j in range(1,4):edge(4*i,4*i+j,0)
 p=[None]*n
 for i in range(n):
  if p[i] is not None:continue
  p[i]=(i,0);queue=[i]
  for a in queue:
   for b,s in adj[a]:
    u=(i,p[a][1]^s)
    if p[b] is None:p[b]=u;queue.append(b)
    else:assert p[b]==u
 ids=sorted({a for a,s in p});ix={a:i for i,a in enumerate(ids)};rows=[]
 for i,t in enumerate(g['types']):
  if t=='B':
   d=C.Counter()
   for a,s in p[4*i:4*i+4]:d[ix[a]]+=1-2*s
   rows.append({j:v%3 for j,v in d.items() if v%3})
 deg=C.Counter(j for r in rows for j in r);order=sorted(range(len(ids)),key=lambda j:(deg[j],ids[j]));pos={j:i for i,j in enumerate(order)};basis={};ops=0
 for row in rows:
  r={pos[j]:v for j,v in row.items()}
  while r:
   j=min(r);c=r[j]
   if j not in basis:basis[j]={k:v*c%3 for k,v in r.items()};ops+=len(r);break
   for k,v in basis[j].items():
    w=(r.get(k,0)-c*v)%3;ops+=1
    if w:r[k]=w
    else:r.pop(k,None)
 free=[j for j in range(len(ids)) if j not in basis];d=len(free);V={j:{k:1} for k,j in enumerate(free)}
 for j in sorted(basis,reverse=True):
  a=C.Counter()
  for k,c in basis[j].items():
   if k!=j:
    for u,v in V[k].items():a[u]-=c*v;ops+=1
  V[j]={u:v%3 for u,v in a.items() if v%3}
 K=[[V[pos[j]].get(k,0) for k in range(d)] for j in range(len(ids))];F={}
 for i,row in enumerate(K):
  f=[(k,v-1) for k,v in enumerate(row) if v];assert 1<=len(f)<=3
  if len(f)==1:continue
  if len(f)==2:f[1]=(f[1][0],f[1][1]^1)
  F[i]=set(f)
 return F,d,[ids[order[j]] for j in free],H(E({'ids':ids,'K':K})),ops

class P:
 def __init__(self,n):self.a=list(range(n));self.s=[0]*n
 def copy(self):q=P(0);q.a=self.a[:];q.s=self.s[:];return q
 def join(self,i,j,s):
  a,b=self.a[i],self.a[j];t=self.s[i]^self.s[j]^s
  if a==b:return t==0,False
  for k in range(len(self.a)):
   if self.a[k]==b:self.a[k]=a;self.s[k]^=t
  return True,True

def close(F,p,m):
 while True:
  change=False
  for f in reversed(list(F.values())):
   m['term_visits']+=len(f);r={(p.a[a],p.s[a]^s) for a,s in f}
   if any((a,s^1) in r for a,s in r):continue
   if len(r)<2:return False
   if len(r)==2:
    (a,s),(b,t)=r;ok,new=p.join(a,b,1^s^t);m['joins']+=1
    if not ok:return False
    change|=new
  if not change:return True

def replay(F,n,t,m,frontier=False):
 leaves=[]
 def go(p,t):
  m['nodes']+=1
  if not close(F,p,m):return
  if frontier and t==[]:leaves.append(p);return
  assert isinstance(t,list) and len(t)==4;a,b,l,r=t;assert 0<=a<n and 0<=b<n and a!=b
  for s,v in enumerate((l,r)):
   q=p.copy();ok,_=q.join(a,b,s)
   if ok:go(q,v)
 go(P(n),t);return leaves

def eliminate(F,m):
 Q={j:f.copy() for j,f in F.items()};newid=max(Q,default=-1)+1
 while True:
  inc=C.defaultdict(list)
  for j,f in sorted(Q.items()):
   for a,s in f:inc[a].append((j,s));m['incidence']+=1
  low=[a for a,z in inc.items() if len(z)<=2]
  if not low:return Q
  a=min(low,key=lambda a:(len(inc[a]),sum(len(Q[j]) for j,s in inc[a]),a));z=inc[a];rows=[Q.pop(j) for j,s in z];m['eliminations']+=1;assert all(len(f)>=2 for f in rows)
  if len(rows)==2:
   s,t=z[0][1],z[1][1];h={(i,v) for i,v in rows[0] if i!=a}|{(i,v^1^s^t) for i,v in rows[1] if i!=a}
   if not any((i,v^1) in h for i,v in h):
    Q[newid]=h
    if len(h)<2:return Q
  newid+=1

def verify(raw,c):
 assert c['instance']=='STRICT-EB4-v1:sha256:'+H(raw) and c['N']==8*len(raw) and c['guard']=='EMPTY' and c['residual']=='ROOT'
 F,n,free,h,ops=chart(raw);assert h==c['chart_hash'];a=C.Counter();assert not replay(F,n,c['pair_tree'],a);b=C.Counter();G=eliminate(F,b);assert not replay(G,n,c['contracted_tree'],b)
 m=C.Counter();L=replay(F,n,c['frontier_tree'],m,True);assert L
 for i,j,s in c['new']:assert all(p.a[i]==p.a[j] and p.s[i]^p.s[j]==s for p in L)
 assert c['original_port_relations']==[[free[i],free[j],s] for i,j,s in c['new']]
 return {'chart_ops':ops,'direct':dict(a),'contracted':dict(b),'frontier':dict(m),'open_cells':len(L),'checked_relations':c['original_port_relations']}

if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();craw=Path(sys.argv[2]).read_bytes();print(json.dumps({'certificate_sha256':H(craw),'replay':verify(raw,json.loads(craw))}))
