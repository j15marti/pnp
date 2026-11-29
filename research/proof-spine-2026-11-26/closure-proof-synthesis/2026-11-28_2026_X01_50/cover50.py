"""Independent certificate verifier: cost-free asynchronous semijoin; native-to-CNF implication.
No matching, SAT, or optimization oracle. Input pins are the only guards.
"""
import json,hashlib,itertools,collections,resource,time
from pathlib import Path
P=Path(__file__).parent
sha=lambda b:hashlib.sha256(b).hexdigest()
GUARDS=[[(32,0)],[(32,1),(6,0)],[(32,1),(6,1),(9,0)],[(32,1),(6,1),(9,1)]]
def parse(raw):return [tuple(map(int,l.split()))[:-1] for l in raw.decode().splitlines() if l and l[0] not in 'pc']
def native_lift(C):
 raw=(P/'random.eb.json').read_bytes();assert sha(raw)=='8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb' and len(raw)*8==5027816
 mr=(P/'random.map.json').read_bytes();assert sha(mr)=='3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3'
 g=json.loads(raw);m=json.loads(mr);n=len(g['types']);assert g['format']=='STRICT-EB4-v1' and m['original_n']==40 and list(map(tuple,m['ternary_clauses']))==C and m['original_clause_ids']==list(range(1,185))
 A=[[] for _ in range(4*n)];seen=set();pairs=set()
 def add(i,j,s):A[i].append((j,s));A[j].append((i,s))
 for i,j,s in g['edges']:
  assert 0<=i<4*n and 0<=j<4*n and i//4!=j//4 and i not in seen and j not in seen and s in (0,1)
  p=tuple(sorted((i//4,j//4)));assert p not in pairs;pairs.add(p);seen.update((i,j));add(i,j,s)
 assert len(seen)==4*n
 for v,t in enumerate(g['types']):
  assert t in ('E','B')
  if t=='E':
   for j in (1,2,3):add(4*v,4*v+j,0)
 coord={};vis=0
 for i in range(4*n):
  if i in coord:continue
  coord[i]=(i,0);Q=[i]
  for u in Q:
   a,b=coord[u]
   for v,s in A[u]:
    vis+=1
    if v in coord:assert coord[v]==(a,b^s)
    else:coord[v]=(a,b^s);Q.append(v)
 reps=m['representative_ports'];known={k:(coord[p][0],coord[p][1]^s) for k,(p,s) in reps.items()};assert len({r for r,s in known.values()})==len(known)
 L=lambda l:('x'+str(abs(l)),int(l<0));matched=set();maps=0;local=0
 for v,t in enumerate(g['types']):
  if t!='B':continue
  own=m['vertex_provenance'][v];assert own[0]=='clause';_,cid,i,j,k=own;assert cid==i+1 and j in (0,1) and k in (0,1);assert (i,j,k) not in matched;matched.add((i,j,k));a,b,c=C[i];z='z'+str(i);w='w'+str(i)+'_'+str(j)
  spec=[L(a),L(b),(z,0),(w,0)] if j==0 else [(z,1),L(c),('f',0),(w,0)]
  for h,(name,s) in enumerate(spec):
   r,t=known[name];assert coord[4*v+h]==(r,t^s);maps+=1
 assert len(matched)==4*len(C)
 # generic truth table, all relative literal values, anchors and auxiliaries; necessary and sufficient.
 for a,b,c,f in itertools.product((0,1),repeat=4):
  hit=False
  for z,u,v in itertools.product((0,1),repeat=3):
   local+=1;hit|=(a+b+z+u==2 and (1-z)+c+f+v==2)
  assert hit==bool((a^f)|(b^f)|(c^f))
 return {'map_hash':sha(mr),'graph_arc_visits':vis,'port_checks':maps,'local_equivalence_checks':local,'relative_guards':{str(i):[reps['x'+str(i)],reps['f']] for i in (32,6,9)}}
def tables(C,groups):
 own=set();T=[];wordchecks=0;litvis=0
 for ids in groups:
  for i in ids:assert 1<=i<=len(C) and i not in own;own.add(i)
 for ids in groups+[[i] for i in range(1,len(C)+1) if i not in own]:
  S=sorted({abs(l) for i in ids for l in C[i-1]});mask=sum(1<<(v-1) for v in S);out=[]
  for bits in itertools.product((0,1),repeat=len(S)):
   wordchecks+=1;x=sum(b<<(v-1) for v,b in zip(S,bits));ok=True
   for i in ids:
    hit=False
    for l in C[i-1]:
     litvis+=1;hit|=bool((x>>(abs(l)-1)&1)^int(l<0))
    if not hit:ok=False;break
   if ok:out.append(x)
  T.append((ids,mask,out))
 return T,wordchecks,litvis

def replay(T,guard,cap=20000000):
 R=[{x for x in rows if all(not (mask>>(v-1)&1) or (x>>(v-1)&1)==b for v,b in guard)} for _,mask,rows in T];before=sum(map(len,R));vis=0;rounds=0
 while True:
  rounds+=1;changed=False
  for i in reversed(range(len(T))):
   for j in reversed(range(len(T))):
    if i==j:continue
    mask=T[i][1]&T[j][1]
    if not mask:continue
    if vis+len(R[j])+len(R[i])>cap:return {'status':'CAP','visits':vis}
    vis+=len(R[j])+len(R[i]);p={x&mask for x in R[j]};K={x for x in R[i] if x&mask in p}
    if K!=R[i]:R[i]=K;changed=True
    if not K:return {'status':'UNSAT','guard':guard,'guard_id':sha(json.dumps(guard,separators=(',',':')).encode()),'visits':vis,'rounds':rounds,'initial_rows':before,'empty_original_clause_ids':T[i][0]}
  if not changed:return {'status':'UNKNOWN','visits':vis,'rounds':rounds,'final_rows':sum(map(len,R))}

def main():
 t=time.perf_counter();raw=(P/'random.cnf').read_bytes();assert sha(raw)=='cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67' and len(raw)*8==17480;C=parse(raw);groups=json.load(open(P/'cover50.cert.json'))['partition'];T,w,l=tables(C,groups)
 for b in itertools.product((0,1),repeat=3):
  d=dict(zip((32,6,9),b));assert sum(all(d[v]==x for v,x in g) for g in GUARDS)==1
 checks=[replay(T,g) for g in GUARDS];assert all(x['status']=='UNSAT' for x in checks)
 result={'model':'STRICT-EB4-v1','native_hash':'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb','N_bits':5027816,'source_cnf_hash':sha(raw),'source_cnf_bits':len(raw)*8,'guard':'EMPTY','residual':'ROOT','partition':groups,'scope':'native via verified relative CNF adapter; all original clause IDs 1..184, all native ports 0..71059','parent':'3924e8ad1aab5c0f633d8669af633368c563c836','word_build':w,'literal_checks':l,'rows':sum(len(x[2]) for x in T),'leaves':checks,'native_lift':native_lift(C),'seconds':time.perf_counter()-t,'peak_rss_kib':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss}
 print(json.dumps(result,indent=2))
if __name__=='__main__':main()
