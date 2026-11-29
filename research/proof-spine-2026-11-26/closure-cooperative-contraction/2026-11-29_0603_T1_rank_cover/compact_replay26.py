#!/usr/bin/env python3
"""Replay T126 compact guarded pair-fill certificate. Python 3, standard library.
Usage: python compact_replay26.py input.eb.json input.compact26.json
Source reconstruction uses replay15.py (same archive). No producer or CNF oracle.
"""
import itertools as I,json,sys
from pathlib import Path
import replay15 as v

def verify(raw,cert):
 assert cert['format']=='T126-PAIR-FILL-CERT-v1'
 assert cert['model']=='STRICT-EB4-v1' and cert['instance_id']=='STRICT-EB4-v1:sha256:'+v.H(raw) and cert['N_bits']==8*len(raw)
 assert cert['source_guard']=='EMPTY' and cert['source_residual']=='ROOT' and cert['parent_ids']==[] and cert['guard']==[[10,0]]
 assert cert['source_pin']=='0c14cdc57925788cf7a451dcd5aa171dce860f2c'
 F,p=v.source(json.loads(raw));X,R,T,ct=v.chart(F,p);B=[tuple(q['B']) for q in R];D=[set(w) for w in T];anchor=10;assert all(anchor in b and {w^((1<<len(b))-1) for w in d}==d for b,d in zip(B,D));vis=0
 def close(B,D):
  nonlocal vis
  arcs=[]
  for i,j in I.combinations(range(len(B)),2):
   S=sorted(set(B[i])&set(B[j]));vis+=1
   if S:arcs.append((i,j,[B[i].index(x) for x in S],[B[j].index(x) for x in S]))
  def key(w,idx):return tuple(w>>k&1 for k in idx)
  while True:
   change=False
   for i,j,a,b in arcs:
    A={key(w,a) for w in D[i]};Z={key(w,b) for w in D[j]};K=A&Z;vis+=2*(len(D[i])+len(D[j]));U={w for w in D[i] if key(w,a) in K};V={w for w in D[j] if key(w,b) in K};change|=(U!=D[i] or V!=D[j]);D[i],D[j]=U,V
   if not change:return
 close(B,D)
 for i,b in enumerate(B):
  k=b.index(anchor);D[i]={sum((w>>j&1)<<a for a,j in enumerate(x for x in range(len(b)) if x!=k)) for w in D[i] if not(w>>k&1)};B[i]=tuple(x for x in b if x!=anchor)
 close(B,D);assert v.H(v.enc([(b,tuple(sorted(d))) for b,d in zip(B,D)]))==cert['chart_sha256'];assert v.H(v.enc(p))==cert['port_map_sha256']
 gid='GUARD-v1:sha256:'+v.H(v.enc(['PNP-GUARD-v1',cert['instance_id'],'EB-PORT-PINS-v1',v.H(v.enc([[anchor,0]]))]));rid='RESIDUAL-v1:sha256:'+v.H(v.enc(['PNP-RESIDUAL-v1',cert['instance_id'],gid,'T126-GAUGED-REGIONS-v1',cert['chart_sha256'],cert['port_map_sha256']]));assert gid==cert['guard_id'] and rid==cert['residual_id']
 P={}
 for i,j in I.combinations(range(len(B)),2):
  S=sorted(set(B[i])&set(B[j]));a=[B[i].index(x) for x in S];b=[B[j].index(x) for x in S]
  if not S:continue
  U={(u,w) for u in D[i] for w in D[j] if all((u>>k&1)==(w>>l&1) for k,l in zip(a,b))};vis+=len(D[i])*len(D[j])
  if len(U)!=len(D[i])*len(D[j]):P[i,j]=U
 def allows(i,u,j,w):return ((u,w) in P[i,j] if (i,j) in P else (w,u) in P[j,i] if (j,i) in P else True)
 nb={i:sorted(j for j in range(len(B)) if i!=j and ((i,j) in P or (j,i) in P)) for i in range(len(B))};total=0
 for i,owners,expected,digest in cert['steps']:
  assert owners==R[i]['owners'];delta=[]
  for j,k in I.combinations(nb[i],2):
   old={(u,w) for u in D[j] for w in D[k] if allows(j,u,k,w)};new=set()
   for u,w in sorted(old):
    vis+=len(D[i]);
    if any(allows(j,u,i,a) and allows(k,w,i,a) for a in D[i]):new.add((u,w))
   if new!=old:
    P[j,k]=new;delta.extend([[j,u,k,w] for u,w in sorted(old-new)])
  assert len(delta)==expected and v.H(v.enc(delta))==digest;total+=len(delta)
 assert total==cert['deleted_pairs'];return {'verified_pair_deletions':total,'named_events':vis,'chart_tests':ct,'scope':'guarded necessary pair exclusions, not decision'}
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();c=Path(sys.argv[2]).read_bytes();print('CERT-v1:sha256:'+v.H(c),verify(raw,json.loads(c)))
