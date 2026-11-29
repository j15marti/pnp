"""Independent finite certificate verifier, standard library only. No polynomial claim for regional joins."""
import json,sys,hashlib,itertools as it,collections as co
from pathlib import Path

def enc(x):return (json.dumps(x,separators=(',',':'))+'\n').encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def chart(raw):
 G=json.loads(raw); assert G['format']=='STRICT-EB4-v1'; n=4*len(G['types']);a=[[] for _ in range(n)];seen=set();edges=set()
 def link(x,y,s):a[x].append((y,s));a[y].append((x,s))
 for x,y,s in G['edges']:
  assert 0<=x<n and 0<=y<n and x not in seen and y not in seen and x//4!=y//4 and s in (0,1);seen.update((x,y));e=tuple(sorted((x//4,y//4)));assert e not in edges;edges.add(e);link(x,y,s)
 assert len(seen)==n
 for v,k in enumerate(G['types']):
  assert k in ('E','B')
  if k=='E':
   for j in (1,2,3):link(4*v,4*v+j,0)
 r=[-1]*n;p=[0]*n
 for x in range(n):
  if r[x]>=0:continue
  r[x]=x;q=[x]
  for u in q:
   for v,s in a[u]:
    if r[v]<0:r[v]=x;p[v]=p[u]^s;q.append(v)
    else:assert r[v]==x and p[v]==p[u]^s
 rows={}
 for v,k in enumerate(G['types']):
  if k!='B':continue
  ls=tuple((r[i],p[i]) for i in range(4*v,4*v+4));S=tuple(sorted({x for x,s in ls}));W=[]
  for w in it.product((0,1),repeat=len(S)):
   z=dict(zip(S,w))
   if sum(z[x]^s for x,s in ls)==2:W.append(w)
  rows.setdefault((S,tuple(W)),ls)
 L=list(rows);occ=co.defaultdict(list)
 for i,ls in enumerate(rows.values()):
  for x,s in ls:occ[x].append(i)
 H={x for x,o in occ.items() if len(o)>2};adj=[set() for _ in L]
 for x,o in occ.items():
  if x not in H and len(o)==2:adj[o[0]].add(o[1]);adj[o[1]].add(o[0])
 seen=set();out=[];events=0
 def join(todo,z):
  nonlocal events
  if not todo:return True
  opts=[]
  for i in todo:
   S,W=L[i];f=[]
   for w in W:
    events+=1
    if all(x not in z or z[x]==b for x,b in zip(S,w)):f.append(w)
   if not f:return False
   opts.append((len(f),i,f))
  _,i,f=min(opts);return any(join([j for j in todo if j!=i],z|dict(zip(L[i][0],w))) for w in f)
 for i in range(len(L)):
  if i in seen:continue
  q=[i];seen.add(i)
  for j in q:
   for v in sorted(adj[j]-seen):q.append(v);seen.add(v)
  q.sort();S=tuple(sorted(H.intersection(x for j in q for x in L[j][0])));W=set()
  for w in range(1<<len(S)):
   if join(q,{x:w>>j&1 for j,x in enumerate(S)}):W.add(w)
  assert {w^((1<<len(S))-1) for w in W}==W
  E=tuple(x for x in S if x!=10);V={sum((w>>S.index(x)&1)<<j for j,x in enumerate(E)) for w in W if 10 not in S or not (w>>S.index(10)&1)};out.append([list(E),sorted(V)])
 assert r[10]==10 and p[10]==0
 return out,events

def check(raw,c):
 assert c['instance_id']=='STRICT-EB4-v1:sha256:'+sha(raw) and c['original_N_bits']==8*len(raw)
 assert c['guard_id']=='EMPTY' and c['residual_id']=='ROOT'
 C,events=chart(raw);assert sha(enc(C))==c['chart_sha256'];F=[(tuple(S),set(W)) for S,W in C];ad=[];vis=0
 def close(T,pins,rev=False):
  nonlocal vis
  d=dict(pins)
  while True:
   old=len(d)
   for S,W in (reversed(T) if rev else T):
    keep=[]
    for w in sorted(W):
     vis+=1
     if all(x not in d or d[x]==(w>>i&1) for i,x in enumerate(S)):keep.append(w)
    if not keep:return False
    for i,x in enumerate(S):
     b={w>>i&1 for w in keep}
     if len(b)==1:d[x]=b.pop()
   if len(d)==old:return True
 for (x,a),(y,b) in c['forbidden_pairs']:
  assert x<y and a in (0,1) and b in (0,1) and x!=10 and y!=10
  assert not close(F+ad,{x:a,y:b},False);ad.append(((x,y),set(range(4))-{a+2*b}))
 J={};rest=[]
 for S,W in F+ad:
  if len(S)<=2:J.setdefault(S,set(range(1<<len(S)))).intersection_update(W)
  else:rest.append((S,W))
 assert not close(rest+list(J.items()),{},True)
 return {'local_word_checks':events,'replay_support_visits':vis,'accepted_pairs':len(ad)}
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();c=json.loads(Path(sys.argv[2]).read_bytes());print(check(raw,c))
