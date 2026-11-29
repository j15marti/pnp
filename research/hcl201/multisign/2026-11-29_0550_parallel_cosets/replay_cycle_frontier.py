"""Independent BFS/native scalar checker. python replay_cycle_frontier.py joint.eb.json random.eb.json"""
import json,hashlib,itertools,sys,time
from collections import Counter,defaultdict
from pathlib import Path
REG=[('e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209',5363624),('8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb',5027816)]
def native(path,expected):
 raw=Path(path).read_bytes();assert (hashlib.sha256(raw).hexdigest(),len(raw)*8)==expected;net=json.loads(raw);assert net['format']=='STRICT-EB4-v1';n=len(net['types'])*4
 assert set(net['types'])<={'E','B'} and sorted(x for a,b,s in net['edges'] for x in (a,b))==list(range(n))
 assert all(a//4!=b//4 and s in (0,1) for a,b,s in net['edges']) and len({tuple(sorted((a//4,b//4))) for a,b,s in net['edges']})==len(net['edges'])
 adj=[[] for _ in range(n)]
 def link(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
 for a,b,s in net['edges']:link(a,b,s)
 for i,t in enumerate(net['types']):
  if t=='E':
   for j in (1,2,3):link(4*i,4*i+j,0)
 loc=[None]*n;visits=0
 for a in range(n):
  if loc[a] is not None:continue
  loc[a]=(a,0);stack=[a]
  while stack:
   x=stack.pop();root,z=loc[x]
   for y,s in adj[x]:
    visits+=1;tag=(root,z^s)
    if loc[y] is None:loc[y]=tag;stack.append(y)
    else:assert loc[y]==tag
 f={}
 for i,t in enumerate(net['types']):
  if t!='B':continue
  a=loc[4*i:4*i+4];v=tuple(sorted({r for r,s in a}));rows=set()
  for pair in itertools.combinations(range(4),2):
   d={};ok=True
   for j,(r,s) in enumerate(a):
    b=int(j in pair)^s
    if r in d and d[r]!=b:ok=False;break
    d[r]=b
   if ok:rows.add(sum(d[r]<<j for j,r in enumerate(v)))
  f.setdefault((v,tuple(sorted(rows))),[]).append(i)
 f=[(v,w,tuple(o)) for (v,w),o in f.items()];peels=0
 while True:
  count=Counter(x for v,w,o in f for x in v);out=[];changed=False
  for v,w,o in f:
   j=next((i for i,x in enumerate(v) if count[x]==1),None)
   if j is None:out.append((v,w,o));continue
   u=v[:j]+v[j+1:];out.append((u,tuple(sorted({sum(((r>>v.index(x))&1)<<i for i,x in enumerate(u)) for r in w})),o));changed=True;peels+=1
  f=out
  if not changed:break
 V=sorted({x for v,w,o in f for x in v});ix={x:i for i,x in enumerate(V)};chart={'v':V,'f':[(tuple(ix[x] for x in v),w,o) for v,w,o in f]};sha=hashlib.sha256(json.dumps(chart,separators=(',',':')).encode()).hexdigest()
 return f,V,sha,visits,peels

def metric(f,V):
 count=Counter(x for v,w,o in f for x in v);L={x for x in V if count[x]==2};H=set(V)-L;Y={};eq=[]
 for v,w,o in f:
  assert len(v)==3 and len(w)==6 and len(set(v)&L)==1
  z=min(set(range(8))-set(w));assert set(range(8))-set(w)=={z,z^7};l=next(iter(set(v)&L));row=[]
  for a,b in itertools.combinations(v,2):
   s=((z>>v.index(a))^(z>>v.index(b)))&1;val=2 if l not in (a,b) else (1 if s else 3)
   assert Y.setdefault((a,b),val)==val;row.append((a,b,s))
  assert sum(4-Y[a,b] if s else Y[a,b] for a,b,s in row)==8;eq.append(row)
 for a,b,c in itertools.combinations(V,3):
  x,y,z=(Y.get((a,b),2),Y.get((a,c),2),Y.get((b,c),2));assert x+y+z<=8 and 2*max(x,y,z)<=x+y+z
 G={x:{x:2} for x in H}
 for x in L:
  g={b if a==x else a:2-q for (a,b),q in Y.items() if x in (a,b)};assert set(g)<=H and sum(v*v for v in g.values())==4;G[x]=g
 assert all(sum(v*G[b].get(x,0) for x,v in G[a].items())==4-2*q for (a,b),q in Y.items())
 print('PASS metric',len(V),len(Y),dict(Counter(Y.values())),len(eq),'triangle count',len(V)*(len(V)-1)*(len(V)-2)//6,'PSD observed-edge rank',len(H))

def pieces(rows):
 rem=set(rows);n=0
 while rem:
  a=min(rem);p={a}
  for w in sorted(rem):
   if w in p:continue
   q={z^w^a for z in p}
   if q<=rem:p|=q
  rem-=p;n+=1
 return n

def scalar(f,V):
 # Independently compute each projected row by existentially trying the eliminated bit.
 n=len(V);idx={x:i for i,x in enumerate(V)};f=[(tuple(idx[x] for x in v),w,o) for v,w,o in f];elims=checks=0
 while True:
  occ=defaultdict(list)
  for i,(v,w,o) in enumerate(f):
   for x in v:occ[x].append(i)
  cand=[]
  for x,ids in occ.items():
   u=tuple(sorted({z for i in ids for z in f[i][0]}))
   if len(u)<=8:cand.append((len(u),x,u,ids))
  if not cand:break
  _,x,u,ids=min(cand);v=tuple(z for z in u if z!=x);old=[f[i] for i in ids];rows=[]
  for z in range(1<<len(v)):
   d={y:z>>j&1 for j,y in enumerate(v)};ok=False
   for b in (0,1):
    d[x]=b;good=True
    for a,r,o in old:
     checks+=1
     if sum(d[y]<<j for j,y in enumerate(a)) not in r:good=False;break
    ok|=good
   if ok:rows.append(z)
  ids=set(ids);f=[a for i,a in enumerate(f) if i not in ids]+[(v,tuple(rows),tuple(sorted(y for a,r,o in old for y in o)))];elims+=1
  if not rows:break
 C=[(v,w,o,pieces(w)) for v,w,o in f];remain=Counter(x for v,w,o,p in C for x in v);past=set();live={()};peak=1;steps=trans=0
 while C:
  def score(t):
   v,w,o,p=t;return (sum(remain[x]-(x in v)>0 for x in past|set(v)),p,-len(past&set(v)),o)
  t=min(C,key=score);C.remove(t);v,w,o,p=t;old=tuple(sorted(past));past.update(v)
  for x in v:remain[x]-=1
  past={x for x in past if remain[x]};new=tuple(sorted(past));nxt=set()
  for a in live:
   d=dict(zip(old,a))
   for r in w:
    trans+=1;row={x:r>>j&1 for j,x in enumerate(v)}
    if any(row[x]!=d[x] for x in set(row)&set(d)):continue
    nxt.add(tuple((row|d)[x] for x in new))
  steps+=1;live=nxt;peak=max(peak,len(live))
  if not live:break
 assert not live
 print('PASS scalar JOINT',elims,'bucket checks',checks,'steps',steps,'peak',peak,'transitions',trans)
if __name__=='__main__':
 for i,path in enumerate(sys.argv[1:]):
  f,V,sha,visits,peels=native(path,REG[i]);print('PASS authentication',REG[i],sha,'BFS edge visits',visits,'private peels',peels)
  if i==0:scalar(f,V)
  else:metric(f,V)
