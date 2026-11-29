"""Bounded source-only PCM-11 acquirer: native pair-overlap closure on projected row pins."""
import experiment as E, independent as Q, collections as C, hashlib, json
from pathlib import Path
P=Path(__file__).parent

def prepare(F):
 inc=C.defaultdict(list)
 for i,(s,W) in enumerate(F):
  for v in s:inc[v].append(i)
 pairs=[]
 for i,(s,W) in enumerate(F):
  for j in sorted(set().union(*(set(inc[v]) for v in s))-{i}):
   t=F[j][0];a=sorted(set(s)&set(t));pairs.append((i,j,tuple(s.index(v) for v in a),tuple(t.index(v) for v in a)))
 return pairs

def close(F,pairs,pins,cap,reverse=False):
 R=[(s,[w for w in W if all(v not in pins or pins[v]==b for v,b in zip(s,w))]) for s,W in F];m=C.Counter();changed=True
 while changed:
  changed=False
  if any(not W for s,W in R):return 'REFUTED',dict(m)
  for i,j,a,b in (reversed(pairs) if reverse else pairs):
   s,W=R[i];t,Z=R[j]
   if reverse:
    V=[]
    for w in W:
     for z in Z:
      m['pair_tests']+=1
      if all(w[k]==z[l] for k,l in zip(a,b)):V.append(w);break
     if sum(m.values())>cap:return 'UNKNOWN',dict(m)
   else:
    keys={tuple(w[k] for k in b) for w in Z};m['key_rows']+=len(Z);V=[w for w in W if tuple(w[k] for k in a) in keys];m['tested_rows']+=len(W)
    if m['key_rows']+m['tested_rows']>cap:return 'UNKNOWN',dict(m)
   if len(V)!=len(W):R[i]=(s,V);changed=True;m['deletions']+=len(W)-len(V)
   if not V:return 'REFUTED',dict(m)
 return 'SURVIVES',dict(m)

def main():
 out={}
 for name in ('JOINT-24','RANDOM-3CNF-40'):
  raw=(P/(name+'.eb.json')).read_bytes();assert (hashlib.sha256(raw).hexdigest(),len(raw)*8)==Q.expected[name];net=json.loads(raw);pm,roots,F=E.normalize(net);H,maps,pc=E.contract(len(roots),F);q,rows,source=Q.source(name);pairs=prepare(rows);degree=C.Counter(v for s,w in H for v in s)
  # No target or peer ordering. Cap applies to all rejected probes. One complement orbit per word pair.
  candidates=[]
  for i,(vs,ws) in enumerate(H):
   if not 1<=len(vs)<=4:continue
   for w in ws:
    comp=w^((1<<len(vs))-1);assert comp in ws
    if w<comp:candidates.append((len(ws),-sum(degree[v] for v in vs),i,w))
  attempts=[];budget=4_000_000
  for _,__,i,w in sorted(candidates)[:8]:
   if budget<=0:break
   vs,ws=H[i];p=[(roots[v],(w>>j)&1) for j,v in enumerate(vs)];pins={q[v][0]:b^q[v][1] for v,b in p};status,m=close(rows,pairs,pins,min(budget,1_000_000));budget-=m.get('key_rows',0)+m.get('tested_rows',0);a={'factor':i,'word':w,'physical_pins':p,'status':status,'discovery':m}
   if status=='REFUTED':
    st,verify=close(rows,pairs,pins,5_000_000,reverse=True);a['independent_reverse_pair_replay']={'status':st,'work':verify};assert st in ('REFUTED','UNKNOWN')
    if st=='REFUTED':attempts.append(a);break
   attempts.append(a)
  out[name]={'chart_sha256':hashlib.sha256(E.ser(H).encode()).hexdigest(),'source':dict(source),'candidate_orbits':len(candidates),'directed_overlap_pairs':len(pairs),'projection_checks':pc,'attempts':attempts,'remaining_discovery_budget':budget};print(name,out[name],flush=True)
 (P/'source-rows-results.json').write_text(E.ser(out))
if __name__=='__main__':main()
