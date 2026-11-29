"""Independent JOINT-24 singleton projection terminal. Run: python projection45.py JOINT-24.eb.json"""
import itertools as it, json, sys
from pathlib import Path
from verify43 import reconstruct
from bus45 import Checker,ROOTS,H,J
raw=Path(sys.argv[1]).read_bytes();name,h,N,ch,_=ROOTS[0];assert (H(raw),len(raw)*8)==(h,N)
F,V,rt,sg,nv,tc=reconstruct(json.loads(raw));assert H(J(F))==ch and (rt[10],sg[10])==(10,0)
Q=Checker(F,(10,0));S=Q.close([set(A) for V0,A,O in F]);assert S is not None
U=Q.U;n=len(V);ordered=[(v,) for v in V]+[q for q in U if len(q)>1];ix={q:i for i,q in enumerate(ordered)};B={};j=len(ordered)
assert Q.add(B,1<<ix[(10,)],0)
for i,Z in enumerate(S):
 z=sorted(Z);sel=[1<<(j+k) for k in range(len(z))];j+=len(z);assert Q.add(B,sum(sel),1)
 for k,t in enumerate(Q.C[i]):
  u=1<<ix[U[t]];u|=sum(s for s,w in zip(sel,z) if Q.W[i][w][k]);assert Q.add(B,u,0)
P={i:v for i,v in B.items() if i<n};free=[i for i in range(n) if i not in P];assert len(free)==11
checks=0
for z in it.product((0,1),repeat=len(free)):
 v=sum(b<<i for i,b in zip(free,z))
 for i,(a,b) in sorted(P.items()):v|=((a&v).bit_count()%2^b)<<i
 x={v0:v>>i&1 for i,v0 in enumerate(V)}
 for W,A,O in reversed(F):
  checks+=1
  if sum(x[v0]<<i for i,v0 in enumerate(W)) not in A:break
 else:raise AssertionError('SAT candidate')
cert=dict(model='STRICT-EB4-v1',instance_id='STRICT-EB4-v1:sha256:'+h,N_bits=N,guard='EMPTY',residual='ROOT',chart_hash=ch,gauge=[10,0],degree=2,singletons=V,projected_equations=sorted((i,a,b) for i,(a,b) in P.items()),dimension=len(free))
print(json.dumps(dict(certificate_sha256=H(J(cert)),dimension=len(free),candidates=1<<len(free),checks=checks,elimination_events=Q.ops,operand_bits=Q.bits,normalization=nv,table_checks=tc,status='NO')))
