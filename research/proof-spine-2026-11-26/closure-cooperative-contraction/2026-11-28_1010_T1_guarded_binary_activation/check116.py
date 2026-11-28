"""T1-16 independent proof replay. Python standard library; run with assertions.
Obtain replay15.py at pinned prior commit 9941b03b105bda1f9dfbadc398afe5ae36e37f0d,
verify SHA256 81f94422e75859b7c116519864bb6fa6f8e1909a27b201921085bffbe36be493.
Usage: python check116.py native.eb.json certificate.json
"""
import json,sys,collections as C
from pathlib import Path
import replay15 as a

def check(raw,c):
 g=json.loads(raw);iid='STRICT-EB4-v1:sha256:'+a.H(raw)
 assert c['instance_id']==iid and c['original_N_bits']==8*len(raw)
 F,p=a.source(g);X,R,T,tests=a.chart(F,p)
 assert a.H(a.enc({'high':X,'regions':R,'allowed':T}))==c['chart_sha256']
 assert a.H(a.enc({'port':p}))==c['map_sha256']
 gp=c['inner_guard_artifact'];assert len(gp)==1 and gp[0][0] in X
 G=dict(gp);assert all({w^((1<<len(r['B']))-1) for w in t}==set(t) for r,t in zip(R,T))
 gid='GUARD-v1:sha256:'+a.H(a.enc(['PNP-GUARD-v1',iid,'EB-PORT-PINS-v1',a.H(a.enc(gp))]));assert gid==c['inner_guard_id']
 rid='RESIDUAL-v1:sha256:'+a.H(a.enc(['PNP-RESIDUAL-v1',iid,gid,'TAGGED-DEMAND-REGIONS-v1',c['chart_sha256'],c['map_sha256']]));assert rid==c['inner_residual_id']
 base=[(tuple(r['B']),set(t)) for r,t in zip(R,T)];count=0
 def prop(F,pins):
  nonlocal count
  A=dict(pins)
  while True:
   new={}
   for B,T in reversed(F):
    W=[]
    for w in reversed(sorted(T)):
     count+=1
     if all(x not in A or A[x]==(w>>i&1) for i,x in enumerate(B)):W.append(w)
    if not W:return None
    for i,x in enumerate(B):
     S={w>>i&1 for w in W}
     if len(S)==1:
      b=next(iter(S))
      if (x in A and A[x]!=b) or (x in new and new[x]!=b):return None
      new[x]=b
   if all(x in A for x in new):return A
   A.update(new)
 seen=set()
 for c0 in c['clauses']:
  assert 1<=len(c0)<=2 and len({abs(l) for l in c0})==len(c0) and all(abs(l)-1 in X for l in c0)
  cl=tuple(sorted(c0,key=abs));assert cl not in seen;seen.add(cl)
  G0={abs(l)-1:int(l<0) for l in cl};assert any(x in G and G[x]!=b for x,b in G0.items()) or prop(base,{**G,**G0}) is None
  B=tuple(sorted(G0));T={w for w in range(1<<len(B)) if any((w>>i&1)!=G0[x] for i,x in enumerate(B))};base.append((B,T))
 if prop(base,G) is None:terminal='scalar_GAC'
 else:
  adj=C.defaultdict(set)
  for v,T in base+[((x,),{b}) for x,b in G.items()]:
   if len(v)==1:
    for w in set(range(2))-T:adj[v[0],w].add((v[0],1-w))
   elif len(v)==2:
    for w in set(range(4))-T:
     x,y=v;b,c0=w&1,w>>1;adj[x,b].add((y,1-c0));adj[y,c0].add((x,1-b))
  def reach(x):
   S={x};Q=[x]
   for u in Q:
    for v in adj[u]:
     if v not in S:S.add(v);Q.append(v)
   return S
  assert any((x,1) in reach((x,0)) and (x,0) in reach((x,1)) for x in X);terminal='binary_SCC'
 return {'checked_clauses':len(seen),'scalar_word_checks':count,'source_table_tests':tests,'terminal':terminal,'root_complement_discharge':True}
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();cr=Path(sys.argv[2]).read_bytes();print(json.dumps({'certificate_id':'CERT-v1:sha256:'+a.H(cr),'result':check(raw,json.loads(cr))},separators=(',',':')))
