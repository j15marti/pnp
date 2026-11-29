"""Independent reverse scalar replay: no discovery solver, no cached domains.
Verify native digest, projected chart, guard, each admission, and optional terminal.
Requires replay15.py at a5bb1c783060bb3892161b6d43435b8b250a84dc
(SHA256 81f94422e75859b7c116519864bb6fa6f8e1909a27b201921085bffbe36be493).
"""
import sys,json,itertools as I
from pathlib import Path
import replay15 as v

def check(raw,cert,cap=2500000):
 g=json.loads(raw);assert cert['instance_id']=='STRICT-EB4-v1:sha256:'+v.H(raw) and cert['original_N_bits']==8*len(raw)
 F,p=v.source(g);X,R,T,ct=v.chart(F,p);assert v.H(v.enc({'high':X,'regions':R,'allowed':T}))==cert['chart_sha256'];assert v.H(v.enc({'port':p}))==cert['map_sha256']
 G=dict(cert['inner_guard_artifact']);assert len(G)==1 and all(x in X for x in G);assert all({w^((1<<len(B['B']))-1) for w in t}==set(t) for B,t in zip(R,T))
 gid='GUARD-v1:sha256:'+v.H(v.enc(['PNP-GUARD-v1',cert['instance_id'],'EB-PORT-PINS-v1',v.H(v.enc(cert['inner_guard_artifact']))]));assert gid==cert['inner_guard_id']
 rid='RESIDUAL-v1:sha256:'+v.H(v.enc(['PNP-RESIDUAL-v1',cert['instance_id'],gid,'TAGGED-DEMAND-REGIONS-v1',cert['chart_sha256'],cert['map_sha256']]));assert rid==cert['inner_residual_id']
 d={};count=0
 def tick(n=1):
  nonlocal count
  count+=n
  if count>cap:raise RuntimeError('checker cap')
 def add(B,T):d[B]=d.get(B,set(T))&set(T)
 for q,t in reversed(list(zip(R,T))):
  B=tuple(q['B']);add(B,{w for w in t if all(x not in G or G[x]==(w>>i&1) for i,x in enumerate(B))})
 def prop(A):
  A=dict(A)
  while True:
   pending={}
   for B,T in reversed(sorted(d.items())):
    W=[]
    for w in T:
     tick()
     if all(x not in A or A[x]==(w>>i&1) for i,x in enumerate(B)):W.append(w)
    if not W:return False
    for i,x in enumerate(B):
     vals={w>>i&1 for w in W}
     if len(vals)==1:
      b=next(iter(vals))
      if (x in A and A[x]!=b) or (x in pending and pending[x]!=b):return False
      pending[x]=b
   if set(pending)<=set(A):return True
   A.update(pending)
 def sj():
  keys=sorted(d,reverse=True);arcs=[]
  for B in keys:
   for C in keys:
    if B==C:continue
    z=sorted(set(B)&set(C))
    if z:arcs.append((B,C,tuple(B.index(x) for x in z),tuple(C.index(x) for x in z)))
  def proj(w,J):return tuple(w>>i&1 for i in J)
  changed=True
  while changed:
   changed=False
   for B,C,P,Q in arcs:
    tick(len(d[B])+len(d[C]));s={proj(w,Q) for w in d[C]};t={w for w in d[B] if proj(w,P) in s}
    if t!=d[B]:d[B]=t;changed=True
    if not t:return False
  return True
 if cert['semijoin']:assert sj()
 checked=0;rejected=[];seen=set()
 for c in cert['clauses']:
  B=tuple(sorted(abs(l)-1 for l in c));assert len(B)==len(set(B)) and set(B)<=set(X) and 1<=len(B)<=2
  A={abs(l)-1:int(l<0) for l in c};w=sum(A[x]<<i for i,x in enumerate(B));assert (B,w) not in seen;seen.add((B,w));assert all(x not in G or G[x]==b for x,b in A.items())
  if prop({**G,**A}):
   if cert.get('ablation'):rejected.append(c);continue
   raise AssertionError(('unproved exclusion',c))
  add(B,set(range(1<<len(B)))-{w});checked+=1
  if cert['semijoin'] and not sj():break
 terminal=not prop(G)
 if cert['claim']=='NO':assert terminal
 return {'accepted':checked,'rejected':rejected,'terminal':terminal,'word_checks':count,'source_table_tests':ct,'root_complement_discharge':terminal}
if __name__=='__main__':print(json.dumps(check(Path(sys.argv[1]).read_bytes(),json.load(open(sys.argv[2])))))
