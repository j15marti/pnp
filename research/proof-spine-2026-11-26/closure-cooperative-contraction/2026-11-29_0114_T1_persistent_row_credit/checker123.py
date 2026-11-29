"""Independent row-oriented bitset replay; no producer propagation imported."""
import collections as C, hashlib,json,sys,time
from pathlib import Path
import replay15 as v
class Check:
 def __init__(self,F,cap=100_000_000):
  self.F=F;self.cap=cap;self.events=0;self.jobs=[[] for _ in F];self.idx=[{w:k for k,w in enumerate(W)} for B,W in F]
  self.full=[(1<<len(W))-1 for B,W in F]
  for j,(D,V) in enumerate(F):
   for i,(B,W) in enumerate(F):
    if i==j:continue
    self.events+=1;S=tuple(sorted(set(B)&set(D)))
    if not S:continue
    p=[D.index(x) for x in S];q=[B.index(x) for x in S];a=C.defaultdict(int);b=C.defaultdict(int)
    for k,w in enumerate(V):a[tuple(w>>z&1 for z in p)]|=1<<k;self.events+=1
    for k,w in enumerate(W):b[tuple(w>>z&1 for z in q)]|=1<<k;self.events+=1
    self.jobs[j].append((i,tuple((a[k],m) for k,m in b.items())))
 def close(self,A,Q):
  A=A.copy();Q=C.deque(Q);queued=set(Q)
  if not all(A):return None
  while Q:
   j=Q.popleft();queued.remove(j);cur=A[j]
   for i,pairs in self.jobs[j]:
    self.events+=len(pairs)+1
    if self.events>self.cap:raise RuntimeError('checker cap')
    ok=0
    for x,y in pairs:
     if x&cur:ok|=y
    z=A[i]&ok
    if z==0:return None
    if z!=A[i]:
     A[i]=z
     if i not in queued:queued.add(i);Q.append(i)
  return A
 def replay(self,c):
  A=self.full.copy();n=0;rounds=[];start=time.monotonic();terminal=False
  for e in c['epochs']:
   G=self.close(A,range(len(A)))
   if e['root_empty']:
    assert G is None;terminal=True;break
   for i,w in e['removed']:
    k=1<<self.idx[i][w];assert A[i]&k
    if G is not None and G[i]&k:
     tmp=G.copy();tmp[i]=k;assert self.close(tmp,[i]) is None,(i,w)
    n+=1
   for i,w in e['removed']:A[i]&=~(1<<self.idx[i][w])
   rounds.append(len(e['removed']))
   if not all(A):terminal=True;break
  assert (c['status']=='NO')==terminal
  return {'verified_rows':n,'epoch_sizes':rounds,'terminal_checked':terminal,'events':self.events,'seconds':time.monotonic()-start}
if __name__=='__main__':
 for name in sys.argv[1:]:
  raw=Path(name+'.eb.json').read_bytes();d=json.loads(Path(name+'.compact123.json').read_bytes());assert d['instance_id']=='STRICT-EB4-v1:sha256:'+v.H(raw) and d['N']==8*len(raw)
  f,p=v.source(json.loads(raw));X,R,T,ct=v.chart(f,p);assert v.H(v.enc({'high':X,'regions':R,'allowed':T}))==d['chart'];assert v.H(v.enc({'port':p}))==d['map'];F=[(tuple(q['B']),tuple(t)) for q,t in zip(R,T)]
  c=Check(F);out=c.replay(d['results']['True']);out['chart_tests']=ct;print(name,out,flush=True);Path(name+'.verified123.json').write_bytes(v.enc(out))
