"""Independent native replay for T1-15. Standard library only. Run with assertions.
Usage: python replay15.py original.eb.json compact-certificate.json
Reconstructs source, every regional table by exact low-bucket elimination,
all failed-demand orbit exclusions, and the final branching refutation if present.
No matching implementation, provenance map or discovery solver is imported.
"""
import itertools as I, collections as C, json, hashlib, sys
from pathlib import Path
enc=lambda x:(json.dumps(x,separators=(',',':'))+'\n').encode()
H=lambda x:hashlib.sha256(x).hexdigest()

def source(g):
 n=4*len(g['types']);p=list(range(n));q=[0]*n
 assert g['format']=='STRICT-EB4-v1' and set(g['types'])<=set('EB')
 assert sorted(x for a,b,s in g['edges'] for x in (a,b))==list(range(n))
 assert len({tuple(sorted((a//4,b//4))) for a,b,s in g['edges']})==len(g['edges'])
 assert all(a//4!=b//4 and s in (0,1) for a,b,s in g['edges'])
 def find(i):
  v=0;j=i
  while p[j]!=j:v^=q[j];j=p[j]
  return j,v
 def join(a,b,s):
  u,x=find(a);v,y=find(b)
  if u==v:return x^y==s
  p[max(u,v)]=min(u,v);q[max(u,v)]=x^y^s;return True
 for a,b,s in g['edges']:
  if not join(a,b,s):return None,None
 for i,t in enumerate(g['types']):
  if t=='E':
   for j in range(1,4):
    if not join(4*i,4*i+j,0):return None,None
 ports=[find(i) for i in range(n)];D={}
 for v,t in enumerate(g['types']):
  if t=='B':
   row=ports[4*v:4*v+4];B=tuple(sorted({x for x,s in row}));T=tuple(w for w in I.product((0,1),repeat=len(B)) if sum(w[B.index(x)]^s for x,s in row)==2);D.setdefault((B,T),[]).append(v)
 return [(B,T,tuple(o)) for (B,T),o in D.items()],ports

def chart(F,p):
 rows=[p[4*S[0]:4*S[0]+4] for _,_,S in F];deg=C.Counter(x for row in rows for x,s in row);X=sorted(x for x,d in deg.items() if d>2);hi=set(X);inc=C.defaultdict(set)
 for i,row in enumerate(rows):
  for x,s in row:
   if x not in hi:inc[x].add(i)
 rem=set(range(len(rows)));R=[];T=[];tests=0
 while rem:
  i=min(rem);todo=[i];rem.remove(i)
  for j in todo:
   for x,s in rows[j]:
    for k in sorted(inc.get(x,set())&rem):todo.append(k);rem.remove(k)
  ids=sorted(todo);vs={x for j in ids for x,s in rows[j]};B=sorted(vs&hi);L=sorted(vs-hi)
  R.append(dict(ids=ids,B=B,L=L,rows=[rows[j] for j in ids],owners=sorted(v for j in ids for v in F[j][2])))
  live=[(F[j][0],set(F[j][1])) for j in ids];left=set(L)
  while left:
   def scope(x):return sorted({y for v,t in live if x in v for y in v}-{x})
   x=min(left,key=lambda x:(len(scope(x)),x));s=scope(x);assert len(s)<=12
   fs=[(v,t) for v,t in live if x in v];out=set()
   for w in I.product((0,1),repeat=len(s)):
    a=dict(zip(s,w));good=False
    for b in (0,1):
     a[x]=b;tests+=len(fs);good|=all(tuple(a[y] for y in v) in t for v,t in fs)
    if good:out.add(w)
   live=[(v,t) for v,t in live if x not in v]+[(tuple(s),out)];left.remove(x)
  allowed=[]
  for w in range(1<<len(B)):
   a={x:w>>j&1 for j,x in enumerate(B)};tests+=len(live)
   if all(tuple(a[y] for y in v) in t for v,t in live):allowed.append(w)
  T.append(allowed)
 return X,R,T,tests

def demand(R,w):
 a={x:w>>i&1 for i,x in enumerate(R['B'])};return tuple(2-sum(a[x]^s for x,s in row if x in a) for row in R['rows'])
def forbid(B,w):return tuple((x+1)*(-1 if w>>i&1 else 1) for i,x in enumerate(B))

def proof(F,t):
 count=[0,0]
 def walk(t,a):
  count[0]+=1
  while True:
   pending={}
   for c in F:
    count[1]+=len(c)
    if any(a.get(abs(l))==int(l>0) for l in c):continue
    u=[l for l in c if abs(l) not in a]
    if not u:return
    if len(u)==1:
     x=abs(u[0]);v=int(u[0]>0)
     if x in pending and pending[x]!=v:return
     pending[x]=v
   if not pending:break
   a={**a,**pending}
  assert isinstance(t,list) and len(t)==3 and isinstance(t[0],int)
  x,L,R=t;assert x in {abs(l) for c in F for l in c}
  if x in a:walk(L if a[x]==0 else R,a)
  else:walk(L,{**a,x:0});walk(R,{**a,x:1})
 walk(t,{});return count

def verify(raw,c):
 g=json.loads(raw);iid='STRICT-EB4-v1:sha256:'+H(raw);assert iid==c['instance_id'] and len(raw)*8==c['original_N_bits']
 F,p=source(g);assert F is not None;X,R,T,tests=chart(F,p)
 assert H(enc({'high':X,'regions':R,'allowed':T}))==c['chart_sha256'] and H(enc({'port':p}))==c['map_sha256']
 gauge=c['inner_guard_artifact'];assert len(gauge)==1 and gauge[0][0] in X and gauge[0][1]==1
 gid='GUARD-v1:sha256:'+H(enc(['PNP-GUARD-v1',iid,'EB-PORT-PINS-v1',H(enc(gauge))]));assert gid==c['inner_guard_id']
 rid='RESIDUAL-v1:sha256:'+H(enc(['PNP-RESIDUAL-v1',iid,gid,'TAGGED-DEMAND-REGIONS-v1',c['chart_sha256'],c['map_sha256']]));assert rid==c['inner_residual_id']
 A=[(gauge[0][0]+1,)];seen=set(A);admitted=set();visits=0;symbolic=0
 for j,whex in c['corrections']:
  w=int(whex,16);assert 0<=w<1<<len(X);a={x:w>>i&1 for i,x in enumerate(X)};assert all(any(a[abs(l)-1]==int(l>0) for l in row) for row in A);visits+=sum(map(len,A))
  B=R[j]['B'];u=sum(a[x]<<i for i,x in enumerate(B));d=demand(R[j],u);t=tuple(sum(x in R[j]['L'] for x,s in row) for row in R[j]['rows']);opp=tuple(x-y for x,y in zip(t,d));key=(j,min(d,opp));assert key not in admitted;admitted.add(key)
  assert u not in T[j];W=[]
  for v in range(1<<len(B)):
   e=demand(R[j],v);symbolic+=1
   if e in (d,opp):assert v not in T[j];W.append(v)
  assert u in W
  for v in W:
   row=forbid(B,v)
   if row not in seen:seen.add(row);A.append(row)
 assert H(enc(A))==c['active_clauses_sha256']
 result={'source_table_tests':tests,'prior_literal_visits':visits,'demand_orbit_word_tests':symbolic,'checked_admissions':len(admitted),'clauses':len(A)}
 if c['status']=='NO':result['refutation_replay']=proof(A,c['proof'])
 else:assert c['status']=='UNKNOWN_CAP' and c['proof'] is None
 return result
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();cr=Path(sys.argv[2]).read_bytes();c=json.loads(cr);print(json.dumps({'certificate_id':'CERT-v1:sha256:'+H(cr),'replay':verify(raw,c)},separators=(',',':')))
