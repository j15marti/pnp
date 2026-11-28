"""Independent native chart reconstruction and fused-table admission replay."""
import sys,json
from pathlib import Path
from check47 import chart,sha,enc

def verify(raw,c,omit=None):
 assert c['instance_id']=='STRICT-EB4-v1:sha256:'+sha(raw) and c['original_N_bits']==8*len(raw)
 assert c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and c['internal_guard']==[[10,0]]
 C,work=chart(raw);assert sha(enc(C))==c['chart_sha256'];F=[(tuple(S),set(W)) for S,W in C];P={};vis=0;H={x for S,W in F for x in S}
 def close(T,d,reverse=False):
  nonlocal vis
  d=dict(d)
  while True:
   old=len(d)
   for S,W in reversed(T) if reverse else T:
    keep=[]
    for w in W:
     vis+=1
     if all(x not in d or d[x]==(w>>i&1) for i,x in enumerate(S)):keep.append(w)
    if not keep:return False
    for i,x in enumerate(S):
     b={w>>i&1 for w in keep}
     if len(b)==1:d[x]=b.pop()
   if len(d)==old:return True
 accepted=0;rejected=0
 for j,((x,a),(y,b)) in enumerate(c['forbidden_pairs']):
  if j==omit:continue
  assert x<y and x in H and y in H and a in (0,1) and b in (0,1)
  if close(F+list(P.items()),{x:a,y:b}):
   if omit is None:raise AssertionError(('invalid admission',j))
   rejected+=1;continue
  P.setdefault((x,y),set(range(4))).discard(a+2*b);accepted+=1
  if not close(F+list(P.items()),{},True):return dict(status='UNSAT',accepted=accepted,rejected=rejected,terminal=j+1,local_word_checks=work,support_visits=vis)
 return dict(status='UNKNOWN',accepted=accepted,rejected=rejected,local_word_checks=work,support_visits=vis)
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();c=json.loads(Path(sys.argv[2]).read_bytes());r=verify(raw,c);assert r['status']=='UNSAT';print(json.dumps(r))
