"""Independent scalar replay, with pinned verify43.py reconstruction dependency."""
import json,sys,itertools,collections
from pathlib import Path
from verify43 import reconstruct,H,J

def verify(raw,c):
 assert c['model']=='STRICT-EB4-v1' and c['instance_id']=='STRICT-EB4-v1:sha256:'+H(raw) and c['N_bits']==8*len(raw) and c['guard']=='EMPTY' and c['residual']=='ROOT' and not c['parents']
 G=json.loads(raw);F,vars,rt,sg,nv,tc=reconstruct(G);assert H(J(F))==c['chart_hash']
 assert c['original_ids']=={'vertices':[0,len(G['types'])-1],'ports':[0,len(rt)-1],'edges':[0,len(G['edges'])-1]}
 v,b=c['physical_gauge'];assert v in rt and b in (0,1);pins=[(rt[v],b^sg[v])];assert pins[0][0] in vars
 vis=0;M={}
 def close(pins):
  nonlocal vis
  d=dict(pins)
  if any(d[v]!=b for v,b in pins):return False
  T=F+[[list(V),[z for z in range(4) if z not in A],[]] for V,A in sorted(M.items())]
  while True:
   k=len(d)
   for V,A,_ in reversed(T):
    R=[]
    for z in A:
     vis+=1
     if all(v not in d or d[v]==(z>>j&1) for j,v in enumerate(V)):R.append(z)
    if not R:return False
    for j,v in enumerate(V):
     b=R[0]>>j&1
     if all(z>>j&1==b for z in R):d[v]=b
   if len(d)==k:return True
 if 'admissions' in c:
  for a in c['admissions']:
   if a[0]=='unit':
    _,v,b=a;assert v in vars and b in (0,1) and not close(pins+[(v,1-b)]);pins.append((v,b))
   else:
    kind,v,w,z=a;assert kind=='pair' and v<w and v in vars and w in vars and 0<=z<4
    assert not close(pins+[(v,z&1),(w,z>>1)]);M.setdefault((v,w),set()).add(z)
  assert not close(pins)
 else:
  # Independently check all guard words by original-carrier frontier recurrence.
  order=c['order'];assert sorted(order)==list(range(len(F))) and len(set(c['guardvars']))==len(c['guardvars']) and set(c['guardvars'])<=set(vars)
  for word in itertools.product((0,1),repeat=len(c['guardvars'])):
   d=dict(pins+list(zip(c['guardvars'],word)));assert len(d)==len(pins)+len(word)
   C=collections.Counter(v for V,A,O in F for v in V);old=[];R={()}
   for i in order:
    V,A,O=F[i]
    for v in V:C[v]-=1
    new=sorted(v for v in set(old)|set(V) if C[v]);T=set()
    for q in R:
     h=dict(zip(old,q))
     for z in A:
      vis+=1;a={v:z>>j&1 for j,v in enumerate(V)}
      if any(v in d and d[v]!=b or v in h and h[v]!=b for v,b in a.items()):continue
      w=h|a;T.add(tuple(w[v] for v in new))
    old=new;R=T
    if not R:break
   assert not R
 # Global complementation preserves every native equality, edge sign and B4 balance.
 return {'decision':'NO','row_visits':vis,'normalization_visits':nv,'rebuild_checks':tc}
if __name__=='__main__':
 print(verify(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_text())))
