"""Replay compact certificate on native JSON bytes; standard library only."""
import sys,json,hashlib,itertools as it,collections as co
from pathlib import Path

def check(raw,cert):
 assert hashlib.sha256(raw).hexdigest()==cert['instance_id'].split(':')[-1]
 assert len(raw)*8==cert['original_N_bits'] and cert['guard_id']=='EMPTY' and cert['residual_id']=='ROOT'
 g=json.loads(raw);assert g['format']=='STRICT-EB4-v1';n=4*len(g['types']);adj=[[] for _ in range(n)];used=set();edges=set();work=co.Counter()
 def link(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
 for a,b,s in g['edges']:
  assert 0<=a<n and 0<=b<n and a not in used and b not in used and a//4!=b//4 and s in (0,1)
  e=tuple(sorted((a//4,b//4)));assert e not in edges;edges.add(e);used.update((a,b));link(a,b,s)
 assert len(used)==n
 for v,t in enumerate(g['types']):
  assert t in ('E','B')
  if t=='E':
   for j in (1,2,3):link(4*v,4*v+j,0)
 r=[-1]*n;p=[0]*n
 for a in range(n):
  if r[a]>=0:continue
  r[a]=a;q=[a]
  for x in q:
   for y,s in adj[x]:
    work['signed_arc']+=1
    if r[y]<0:r[y]=a;p[y]=p[x]^s;q.append(y)
    else:assert r[y]==a and p[y]==p[x]^s
 rows=[];phys=[];seen=set();occ=co.defaultdict(list)
 for v,t in enumerate(g['types']):
  if t!='B':continue
  ls=[(r[j],p[j]) for j in range(4*v,4*v+4)];S=tuple(sorted(set(x for x,s in ls)));W=[]
  for w in it.product((0,1),repeat=len(S)):
   work['local_word']+=1;z=dict(zip(S,w))
   if sum(z[x]^s for x,s in ls)==2:W.append(w)
  k=(S,tuple(W));assert W
  if k in seen:continue
  seen.add(k);i=len(rows);rows.append(k);phys.append(ls)
  for x,s in ls:occ[x].append(i)
 H={x for x,o in occ.items() if len(o)>2};assert sorted(H)==cert['high'];A=[set() for _ in rows]
 for x,o in occ.items():
  if x not in H and len(o)==2:i,j=o;A[i].add(j);A[j].add(i)
 seen=set();F=[]
 def feasible(todo,z):
  if not todo:return True
  opts=[]
  for i in todo:
   S,W=rows[i];w=[]
   for a in W:
    work['join_word']+=1
    if all(x not in z or z[x]==b for x,b in zip(S,a)):w.append(a)
   if not w:return False
   opts.append((len(w),i,w))
  _,i,w=min(opts);S,_=rows[i];todo=[j for j in todo if j!=i]
  return any(feasible(todo,z|dict(zip(S,a))) for a in w)
 for i in range(len(rows)):
  if i in seen:continue
  Q=[i];seen.add(i)
  for j in Q:
   for k in sorted(A[j]-seen):seen.add(k);Q.append(k)
  Q.sort();S=sorted(H.intersection(x for j in Q for x,s in phys[j]))
  for w in range(1<<len(S)):
   work['boundary_word']+=1;z={x:w>>j&1 for j,x in enumerate(S)}
   if not feasible(Q,z):F.append(tuple((x+1)*(-1 if z[x] else 1) for x in S))
 F=list(dict.fromkeys(F));assert len(F)==cert['projected_clauses'];assert hashlib.sha256((json.dumps(F,separators=(',',':'))+'\n').encode()).hexdigest()==cert['projected_sha256']
 T=cert['preorder'];i=0
 def replay(z):
  nonlocal i
  v=T[i];i+=1
  while True:
   U=set();conflict=False
   for c in F:
    work['proof_literal']+=len(c)+1
    if any(l in z for l in c):continue
    q={l for l in c if -l not in z}
    if not q:conflict=True;break
    if len(q)==1:U.update(q)
   if conflict or any(-l in U for l in U):
    assert v==0;return
   if not U-z:break
   z=z|U
  assert v>0 and v not in z and -v not in z;replay(z|{-v});replay(z|{v})
 replay(set());assert i==len(T);return dict(work)
if __name__=='__main__':print(check(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes())))
