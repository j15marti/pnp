"""Replay terminal certificates without producer data. Python 3, assertions enabled."""
import json,sys
from pathlib import Path
import replay15 as v
from checker123 import Check

def verify(raw, cert):
 assert cert['instance_id']=='STRICT-EB4-v1:sha256:'+v.H(raw) and cert['N']==len(raw)*8
 assert cert['guard']=='EMPTY' and cert['residual']=='ROOT' and cert['parents']==[]
 f,p=v.source(json.loads(raw)); X,R,T,ct=v.chart(f,p)
 assert cert['chart']==v.H(v.enc({'high':X,'regions':R,'allowed':T}))
 assert cert['map']==v.H(v.enc({'port':p}))
 F=[(tuple(q['B']),tuple(t)) for q,t in zip(R,T)]
 check=Check(F,cap=300_000_000);G=check.close(check.full,range(len(F)));assert G is not None
 owner=cert['owner'];assert cert['original_owners']==R[owner]['owners'] and tuple(cert['scope'])==F[owner][0]
 expected={(owner,w) for k,w in enumerate(F[owner][1]) if G[owner]>>k&1};seen=set();cache={}
 def probe(i,w):
  key=(i,w)
  if key not in cache:
   k=1<<check.idx[i][w];assert G[i]&k
   A=G.copy();A[i]=k;cache[key]=check.close(A,[i])
  return cache[key]
 for c in cert['claims']:
  i,w=c['row'];assert (i,w) in expected-seen;seen.add((i,w));A=probe(i,w)
  if c['kind']=='forward':assert A is None;continue
  assert c['kind']=='reverse_reclose' and A is not None
  A=A.copy();b=1<<check.idx[i][w]
  for j,t in c['rejected']:
   Z=probe(j,t);assert Z is None or not Z[i]&b
   A[j]&=~(1<<check.idx[j][t])
  assert check.close(A,range(len(F))) is None
 assert seen==expected and cert['terminal']
 return {'terminal':True,'owner':owner,'rows':len(seen),'cached_probes':len(cache),'checker_events':check.events,'chart_tests':ct}
if __name__=='__main__':
 for name in sys.argv[1:]:
  raw=Path(name+'.eb.json').read_bytes();b=Path(name+'.terminal124.json').read_bytes();print(name,v.H(b),verify(raw,json.loads(b)),flush=True)
