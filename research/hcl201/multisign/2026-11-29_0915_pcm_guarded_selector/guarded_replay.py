"""Independent native replay of 22 JOINT piecewise-affine min-energy contractions.
Dependency: replay_cycle_frontier.py, commit 14539a6802ae304c47908b6b58c52a71d950ff7e.
Run python guarded_replay.py joint.eb.json. No producer imports or reference label.
"""
import sys,json,hashlib,itertools
from collections import Counter,defaultdict
from replay_cycle_frontier import native,REG
TRACE=[(9,0,1,0,1,10,0),(217,10,208,209,1,10,0),(425,10,416,417,1,10,0),(553,10,544,545,1,10,0),(585,10,569,10,0,577,1),(1097,1,10,17,1,1,1),(1129,10,544,1113,0,10,0),(1401,10,33,41,1,10,0),(1673,10,225,241,1,10,0),(1705,10,433,1689,0,10,0),(2153,10,33,209,1,10,0),(2281,10,208,225,1,10,0),(2489,0,10,17,1,0,1),(2617,10,249,416,1,10,0),(2649,10,545,2633,0,10,0),(2681,10,617,2665,0,10,0),(25,10,33,41,0,0,1),(233,10,241,249,0,10,1),(601,10,609,617,0,10,1),(1417,10,561,577,0,10,1),(1721,10,609,617,0,10,1),(2297,10,609,960,0,10,1)]
ROOT='2bc62c5f55bcf4e730938d058ae398e8e09d2bb1687e20b00f2837c64765d42a'
TAIL='8af5e7fbb46a1877f0714990261ff78fcb84be02ec4d6d644e838332e8619cef'
def clean(d):return {m:c for m,c in d.items() if c}
def fingerprint(H,V,scale):
 ix={v:i for i,v in enumerate(V)};p=sorted((sum(1<<ix[x] for x in m),c) for m,c in H.items())
 return hashlib.sha256(json.dumps({'vars':V,'poly':p,'scale':scale},sort_keys=True,separators=(',',':')).encode()).hexdigest()
def build(path):
 F,V,h,visits,peels=native(path,REG[0]);assert all(len(v)==3 and len(w)==6 for v,w,o in F);occ=defaultdict(list)
 for j,(v,w,o) in enumerate(F):
  for x in v:occ[x].append(j)
 used=set();private=set();H=Counter()
 for z,js in sorted(occ.items()):
  if len(js)!=2 or set(js)&used:continue
  v=sorted(set().union(*(set(F[j][0]) for j in js))-{z})
  if len(v)>4:continue
  used.update(js);private.add(z);cost=[]
  for y in range(1<<len(v)):
   d={x:y>>i&1 for i,x in enumerate(v)};vals=[]
   for b in (0,1):
    d[z]=b;vals.append(sum(sum(d[x]<<i for i,x in enumerate(F[j][0])) not in F[j][1] for j in js))
   cost.append(min(vals))
  for k in range(len(cost)):
   H[frozenset(v[i] for i in range(len(v)) if k>>i&1)]+=sum(c*(1-2*((k&y).bit_count()%2)) for y,c in enumerate(cost))*(16//len(cost))
 assert len(used)==len(F);V=sorted(set(V)-private);H=clean(H);assert fingerprint(H,V,16)==ROOT
 return H,V,visits

def contract(H,V,scale,record):
 z,a,b,t0,c0,t1,c1=record;assert len({z,a,b})==3 and z not in (t0,t1) and {z,a,b,t0,t1}<=set(V)
 D={m-{z}:c for m,c in H.items() if z in m};S=sorted(set().union(*D)|{a,b,t0,t1});assert len(S)<=10
 checks=0
 for bits in itertools.product((0,1),repeat=len(S)):
  x=dict(zip(S,bits));g=x[a]^x[b];t,c=(t0,c0) if g==0 else (t1,c1);w=x[t]^c
  val=sum(k*(1-2*(sum(x[i] for i in m)%2)) for m,k in D.items());assert (1-2*w)*val<=0;checks+=1
 Q=Counter({m:2*c for m,c in H.items() if z not in m});g=frozenset((a,b))
 for j,(t,c) in enumerate(((t0,c0),(t1,c1))):
  for m,k in D.items():
   p=m^{t};Q[p]+=k*(1-2*c);Q[p^g]+=k*(1-2*c)*(1-2*j)
 Q=clean(Q)
 if all(c%2==0 for c in Q.values()):Q={m:c//2 for m,c in Q.items()}
 else:scale*=2
 V=sorted(set(V)-{z});return Q,V,scale,checks,len(S)

def min_sum(H,cap=15):
 const=H.get(frozenset(),0);F=[];width=0;evals=0
 for m,c in H.items():
  if not m:continue
  v=tuple(sorted(m));assert len(v)<=cap;F.append((v,[c*(1-2*(i.bit_count()%2)) for i in range(1<<len(v))]))
 while F:
  occ=defaultdict(list)
  for j,(v,r) in enumerate(F):
   for x in v:occ[x].append(j)
  candidates=[(len(set().union(*(set(F[j][0]) for j in js))),x,js) for x,js in occ.items()];w,z,js=min(candidates);assert w<=cap;width=max(width,w);u=sorted(set().union(*(set(F[j][0]) for j in js))-{z});v=u+[z];pos={x:i for i,x in enumerate(v)}
  old=[([pos[x] for x in F[j][0]],F[j][1]) for j in js];rows=[]
  for t in range(1<<len(u)):
   scores=[]
   for b in (0,1):
    x=t|(b<<len(u));scores.append(sum(r[sum((x>>k&1)<<i for i,k in enumerate(p))] for p,r in old));evals+=len(old)
   rows.append(min(scores))
  F=[f for j,f in enumerate(F) if j not in set(js)]
  if u:F.append((tuple(u),rows))
  else:const+=rows[0]
 return const,width,evals

def main(path):
 H,V,visits=build(path);scale=16;checks=0;max_scope=0
 for r in TRACE:
  H,V,scale,c,w=contract(H,V,scale,r);checks+=c;max_scope=max(max_scope,w)
 assert len(V)==30 and len(H)==335 and scale==32 and fingerprint(H,V,scale)==TAIL
 mn,width,evals=min_sum(H);assert mn==2*scale
 print(json.dumps({'native_sha256':REG[0][0],'N':REG[0][1],'guard':'EMPTY','root_energy':ROOT,'tail_energy':TAIL,'guarded_contractions':len(TRACE),'branch_truth_checks':checks,'max_local_scope':max_scope,'physical_graph_visits':visits,'tail_variables':len(V),'tail_terms':len(H),'scale':scale,'minimum_numerator':mn,'terminal_width':width,'terminal_factor_evals':evals,'status':'UNSAT'},sort_keys=True))
if __name__=='__main__':main(sys.argv[1])
