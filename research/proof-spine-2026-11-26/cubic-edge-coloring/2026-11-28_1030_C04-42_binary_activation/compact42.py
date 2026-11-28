# Independent stdlib verifier; check40.py at dff23bd4b387997ff2d35c77ee491dda0be753f6
import sys,json
from pathlib import Path
import check40 as ck

def replay(F,H,pins,ad,omit=None):
 D=[(tuple(V),tuple(A)) for V,A,_ in F];P={};pins=list(map(tuple,pins));vis=0;accepted=[];rejected=[]
 def g(T,ass):
  nonlocal vis
  h=dict(ass)
  if any(h[v]!=b for v,b in ass):return None
  while True:
   k=len(h)
   for V,A in reversed(T):
    good=[]
    for z in A:
     vis+=1
     if all(v not in h or h[v]==(z>>j&1) for j,v in enumerate(V)):good.append(z)
    if not good:return None
    for j,v in enumerate(V):
     b=good[0]>>j&1
     if all(z>>j&1==b for z in good):h[v]=b
   if len(h)==k:return h
 def tab():return D+[(V,tuple(z for z in range(4) if z not in U)) for V,U in sorted(P.items())]
 for i,x in enumerate(ad):
  if i==omit:continue
  if x[0]=='unit':
   _,v,b=x;assert v in H and b in (0,1)
   if g(tab(),pins+[(v,1-b)]) is not None:rejected.append(i);continue
   pins.append((v,b))
  elif x[0]=='pair':
   _,a,b,z=x;assert a in H and b in H and a<b and 0<=z<4
   if g(tab(),pins+[(a,z&1),(b,z>>1)]) is not None:rejected.append(i);continue
   P.setdefault((a,b),set()).add(z)
  else:raise ValueError(x)
  accepted.append(i)
  h=g(tab(),pins)
  if h is None:return dict(terminal=True,prefix=i+1,accepted=accepted,rejected=rejected,row_visits=vis)
 h=g(tab(),pins)
 return dict(terminal=h is None,prefix=len(ad),accepted=accepted,rejected=rejected,row_visits=vis,forced=h)

def verify(raw,c):
 assert c['instance_id']=='STRICT-EB4-v1:sha256:'+ck.H(raw) and c['original_N_bits']==8*len(raw)
 assert c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and c['parents']==[]
 F,H,checks,vis=ck.reconstruct(json.loads(raw));assert ck.H(ck.J(F))==c['regional_support_sha256'] and H==c['high']
 assert c['internal_gauge']==[10,0] and 10 in H
 # 10 in H means it is a minimum original port representative and x_10 is the guard.
 # Global complement preserves E4, B4 and signed edge constraints; discharges root NO.
 a=replay(F,H,[c['internal_gauge']],c['admissions']);assert a['terminal'] and not a['rejected'] and len(a['accepted'])==len(c['admissions'])
 return dict(replay=a,normalization_visits=vis,table_checks=checks)
if __name__=='__main__':
 print(json.dumps(verify(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes())),sort_keys=True))
