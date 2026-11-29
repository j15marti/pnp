import hashlib,itertools,json,sys
from pathlib import Path

def sha(b):return hashlib.sha256(b).hexdigest()
def enc(x):return (json.dumps(x,separators=(',',':'))+'\n').encode()
def check(raw,cert):
 assert len(raw)*8==cert['original_N_bits'] and 'STRICT-EB4-v1:sha256:'+sha(raw)==cert['instance_id']
 assert cert['guard_id']=='EMPTY' and cert['residual_id']=='ROOT'
 g=json.loads(raw);ts=g['types'];edges=g['edges'];n=4*len(ts);p=list(range(n));s=[0]*n;sz=[1]*n
 assert g['format']=='STRICT-EB4-v1' and all(t in ('E','B') for t in ts)
 def find(a):
  if p[a]==a:return a,0
  r,t=find(p[a]);s[a]^=t;p[a]=r;return r,s[a]
 def join(a,b,t):
  a,u=find(a);b,v=find(b)
  if a==b:assert u^v==t;return
  if sz[a]<sz[b]:a,b=b,a;u,v=v,u
  p[b]=a;s[b]=u^v^t;sz[a]+=sz[b]
 ports=set();pairs=set()
 for a,b,t in edges:
  assert 0<=a<n and 0<=b<n and a not in ports and b not in ports and a//4!=b//4 and t in (0,1)
  ports.update((a,b));k=tuple(sorted((a//4,b//4)));assert k not in pairs;pairs.add(k);join(a,b,t)
 assert len(ports)==n
 for v,t in enumerate(ts):
  if t=='E':
   for j in range(1,4):join(4*v,4*v+j,0)
 rows={}
 for v,t in enumerate(ts):
  if t!='B':continue
  row=tuple(sorted(find(4*v+j) for j in range(4)));row=min(row,tuple(sorted((a,1-b) for a,b in row)));rows[row]=None
 fs={}
 for i,row in enumerate(rows):
  vs=tuple(sorted(set(a for a,b in row)));ws=[]
  for bits in itertools.product((0,1),repeat=len(vs)):
   d=dict(zip(vs,bits))
   if sum(d[a]^b for a,b in row)==2:ws.append(bits)
  fs[i]=(vs,tuple(ws))
 nextid=len(fs);removed=0;checks=0
 while True:
  inc={}
  for i,(vs,ws) in fs.items():
   for v in vs:inc.setdefault(v,[]).append(i)
  opts=[]
  for v,ids in inc.items():
   if len(ids)>2:continue
   scope=tuple(sorted(set().union(*(set(fs[i][0]) for i in ids))))
   if len(scope)<=cert['projection']['cap']:opts.append((len(scope),len(ids),v,ids,scope))
  if not opts:break
  _,_,v,ids,scope=min(opts);out=tuple(x for x in scope if x!=v);parents=[fs.pop(i) for i in ids];ws=set()
  for words in itertools.product(*(w for vs,w in parents)):
   checks+=1;d={};ok=True
   for (vs,_),word in zip(parents,words):
    for x,b in zip(vs,word):
     if x in d and d[x]!=b:ok=False;break
     d[x]=b
    if not ok:break
   if ok:ws.add(tuple(d[x] for x in out))
  fs[nextid]=(out,tuple(sorted(ws)));nextid+=1;removed+=1
  if not ws:break
 assert removed==cert['projection']['eliminated']
 active=set(x for vs,ws in fs.values() for x in vs);visits=0
 def close(d):
  nonlocal visits
  while True:
   change=False
   for vs,ws in reversed(list(fs.values())):
    live=[]
    for w in ws:
     visits+=1
     if all(b in d[x] for x,b in zip(vs,w)):live.append(w)
    if not live:return False
    for j,v in enumerate(vs):
     a=d[v]&{w[j] for w in live}
     if a!=d[v]:d[v]=a;change=True
     if not a:return False
   if not change:return True
 def replay(d,proof):
  if not close(d):return True
  if len(proof)!=4 or proof[0]!='B' or proof[1] not in d:return False
  v=proof[1]
  for b in d[v]:
   q=d.copy();q[v]={b}
   if not replay(q,proof[2+b]):return False
  return True
 ps=cert['guard_ports'];assert len(set(ps))==len(ps) and set(ps)<=active and all(find(v)==(v,0) for v in ps)
 covered=set()
 for a in cert['arms']:
  pins=a['pins'];assert pins==sorted(pins) and len(pins)==len(ps) and {x for x,b in pins}==set(ps) and all(b in (0,1) for x,b in pins)
  assert a['guard_id']=='GUARD-v1:sha256:'+sha(enc(['PNP-GUARD-v1',cert['instance_id'],'EB-PORT-PINS-v1',sha(enc(pins))]))
  d={v:{0,1} for v in active};d.update({v:{b} for v,b in pins});assert replay(d,a['proof']);covered.add(tuple(dict(pins)[v] for v in ps))
 assert covered==set(itertools.product((0,1),repeat=len(ps)))
 assert replay({v:{0,1} for v in active},cert['baseline']['proof'])
 return {'UNSAT':True,'covered':len(covered),'join_pairs':checks,'support_rows_visited':visits}
if __name__=='__main__':
 print(json.dumps(check(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes()))))
