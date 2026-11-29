"""Independent finite proof checker: explicit native reconstruction and signed-set
fixed point, sparse complements counted exactly on learned scopes. No packed code.
"""
from check47 import chart,enc,sha
import collections as co, itertools as it, json, sys
from pathlib import Path

def full_map(raw):
 G=json.loads(raw);n=4*len(G['types']);adj=[[] for _ in range(n)]
 def link(x,y,s):adj[x].append((y,s));adj[y].append((x,s))
 for x,y,s in G['edges']:link(x,y,s)
 for v,k in enumerate(G['types']):
  if k=='E':
   for j in (1,2,3):link(4*v,4*v+j,0)
 r=[-1]*n;p=[0]*n
 for x in range(n):
  if r[x]>=0:continue
  r[x]=x;q=[x]
  for u in q:
   for v,s in adj[u]:
    if r[v]<0:r[v]=x;p[v]=p[u]^s;q.append(v)
    else:assert r[v]==x and p[v]==p[u]^s
 rows={};ids=[];ls=[]
 for v,k in enumerate(G['types']):
  if k!='B':continue
  L=tuple((r[i],p[i]) for i in range(4*v,4*v+4));S=tuple(sorted({x for x,s in L}));W=[]
  for w in it.product((0,1),repeat=len(S)):
   z=dict(zip(S,w))
   if sum(z[x]^s for x,s in L)==2:W.append(w)
  key=(S,tuple(W))
  if key not in rows:rows[key]=len(rows);ids.append([]);ls.append(L)
  ids[rows[key]].append(v)
 L=list(rows);occ=co.defaultdict(list)
 for i,rr in enumerate(ls):
  for x,s in rr:occ[x].append(i)
 H={x for x,o in occ.items() if len(o)>2};adj=[set() for _ in L]
 for x,o in occ.items():
  if x not in H and len(o)==2:adj[o[0]].add(o[1]);adj[o[1]].add(o[0])
 seen=set();regions=[]
 for i in range(len(L)):
  if i in seen:continue
  q=[i];seen.add(i)
  for j in q:
   for v in sorted(adj[j]-seen):q.append(v);seen.add(v)
  q.sort();S=sorted(H.intersection(x for j in q for x in L[j][0]));regions.append(dict(rows=q,boundary=S,original_B_vertices=[v for j in q for v in ids[j]]))
 assert r[10]==10 and p[10]==0
 return dict(format='X01-48-NATIVE-PROJECTION-MAP-v1',carrier=r,offset=p,row_original_B_vertices=ids,regions=regions,gauge=[[10,0]])

class Verify:
 def __init__(self,T):
  self.E={};self.B={};self.work=co.Counter();self.H=set()
  for S,W in T:
   S=tuple(S);self.H.update(S);Z={frozenset((x+1)*(1 if w>>i&1 else -1) for i,x in enumerate(S)) for w in W}
   if S in self.E:self.E[S]&=Z
   else:self.E[S]=Z
 def close(self,g):
  a=set((x+1)*(1 if b else -1) for x,b in g)
  while True:
   prev=len(a);neg={-l for l in a}
   if a&neg:return False
   for S,W in self.E.items():
    opts=[]
    for w in W:
     self.work['explicit_row_checks']+=1
     if not w&neg:opts.append(w)
    if not opts:return False
    a.update(set.intersection(*map(set,opts)))
   neg={-l for l in a}
   if a&neg:return False
   for S,B in self.B.items():
    neg={-l for l in a}
    if a&neg:return False
    opts=[]
    for w in B:
     self.work['forbidden_row_checks']+=1
     if not w&neg:opts.append(w)
    free=[x+1 for x in S if (x+1) not in a and -(x+1) not in a];size=1<<len(free)
    if len(opts)==size:return False
    assert len(opts)<size
    if not free:continue
    for l in free:
     self.work['literal_count_checks']+=len(opts)
     k=sum(l in w for w in opts)
     if k==size//2:a.add(-l)
     if len(opts)-k==size//2:a.add(l)
   if len(a)==prev:return True
 def add(self,g):
  S=tuple(x for x,b in g);assert list(S)==sorted(set(S));assert all(x in self.H and b in (0,1) for x,b in g)
  w=frozenset((x+1)*(1 if b else -1) for x,b in g)
  if S in self.E:assert w in self.E[S];self.E[S].remove(w)
  else:Z=self.B.setdefault(S,set());assert w not in Z;Z.add(w)
 def verify(self,ad,omit=None):
  n=0;r=0
  if not self.close([]):return dict(status='UNSAT',accepted=0,rejected=0,work=dict(self.work))
  for i,g in enumerate(ad):
   if i==omit:continue
   if self.close(g):
    if omit is None:raise AssertionError(('unsound admission',i,g))
    r+=1;continue
   self.add(g);n+=1
   if not self.close([]):return dict(status='UNSAT',accepted=n,rejected=r,work=dict(self.work))
  return dict(status='UNKNOWN',accepted=n,rejected=r,work=dict(self.work))

def check(raw,C,omit=None):
 assert C['instance_id']=='STRICT-EB4-v1:sha256:'+sha(raw);assert C['original_N_bits']==8*len(raw)
 assert C['guard_id']=='EMPTY' and C['residual_id']=='ROOT';assert C['internal']['guard']==[[10,0]]
 gsha=sha(enc(C['internal']['guard']));gid='GUARD-v1:sha256:'+sha(enc(['PNP-GUARD-v1',C['instance_id'],'EB-PORT-PINS-v1',gsha]));assert gid==C['internal']['guard_id']
 T,events=chart(raw);mp=full_map(raw);ch=sha(enc(T));mh=sha(enc(mp));assert ch==C['internal']['chart_sha256'] and mh==C['internal']['map_sha256']
 rid='RESIDUAL-v1:sha256:'+sha(enc(['PNP-RESIDUAL-v1',C['instance_id'],gid,'X01-48-REGIONAL-TABLE-v1',ch,mh]));assert rid==C['internal']['residual_id']
 z=Verify(T).verify(C['forbidden_guards'],omit);z['native_reconstruction_word_checks']=events;return z
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();C=json.loads(Path(sys.argv[2]).read_bytes());r=check(raw,C);assert r['status']=='UNSAT';print(json.dumps(r))
