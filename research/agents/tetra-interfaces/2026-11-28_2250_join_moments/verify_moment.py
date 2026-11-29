"""Independent replay: stdlib sparse GF3 row elimination, direct Cartesian joins,
separate matching graph checker and synchronous semijoin. Does not import moment_regions.
"""
import collections as co,itertools as it,json,hashlib,time,resource
from pathlib import Path
from verify_matching import source,check,tree
P=Path(__file__).parent

def reduce_row(x,B,L):
 x={i:v%3 for i,v in x.items() if v%3}
 for i in sorted(B):
  if i not in x:continue
  c=x[i];r=B[i];L['sparse_coefficient_updates']+=len(r)
  for j,v in r.items():
   z=(x.get(j,0)-c*v)%3
   if z:x[j]=z
   elif j in x:del x[j]
 return x

def insert(x,B,L):
 r=reduce_row(x,B,L)
 if r:
  i=min(r);c=r[i];B[i]={j:c*v%3 for j,v in r.items()};L['pivots']+=1
 return r

def local_eq(rows,k,L):
 B={}
 for r in rows:insert(dict(enumerate(r)),B,L)
 # Nullspace via back-substitution, rows as constraints on feature coefficients.
 for f in sorted(set(range(k))-B.keys()):
  q={f:1}
  for i,r in sorted(B.items(),reverse=True):
   z=-sum(v*q.get(j,0) for j,v in r.items() if j!=i)%3;L['backsub_coefficients']+=len(r)
   if z:q[i]=z
  yield q

def chars(S,d=2):return [()]+[(v,) for v in S]+(list(it.combinations(S,2)) if d==2 else [])
def word(w,S):return {v:(w>>j)&1 for j,v in enumerate(S)}
def val(x,a):return 1+sum(x[v] for v in a)%2 # 1 or 2 (sign)
def conj(A,B,L):
 S,R=A;T,Q=B;I=set(S)&set(T);U=tuple(sorted(set(S)|set(T)));out=set()
 for r in R:
  x=word(r,S)
  for q in Q:
   L['cartesian_pair_checks']+=1;y=word(q,T)
   if all(x[v]==y[v] for v in I):out.add(sum((x|y)[v]<<j for j,v in enumerate(U)))
 return U,tuple(sorted(out))
def close(F,L):
 F=[(S,tuple(sorted(R))) for S,R in F];pairs=[(i,j,tuple(sorted(set(S)&set(T)))) for i,(S,R) in enumerate(F) for j,(T,Q) in enumerate(F[:i]) if set(S)&set(T)]
 while True:
  X=[set(R) for S,R in F]
  for i,j,I in pairs:
   S,R=F[i];T,Q=F[j];a={w:tuple(word(w,S)[v] for v in I) for w in R};b={w:tuple(word(w,T)[v] for v in I) for w in Q};L['semijoin_support_rows']+=len(R)+len(Q)
   Y=set(a.values())&set(b.values());X[i]&={w for w,k in a.items() if k in Y};X[j]&={w for w,k in b.items() if k in Y}
  G=[(S,tuple(sorted(X[i]))) for i,(S,R) in enumerate(F)]
  if G==F or any(not R for S,R in G):return G
  F=G

def replay_mom(F,epochs,L):
 H=close(F,L)
 for e in epochs:
  G=list(H)
  parents=[]
  for i,A in enumerate(H):
   for j,B in enumerate(H[:i]):
    if len(set(A[0])&set(B[0]))>=2 and len(set(A[0])|set(B[0]))<=10:
     G.append(conj(A,B,L));parents.append([i,j])
  assert parents==e['joins']
  if e.get('empty'):
   assert any(not r for s,r in G);return 'UNSAT'
  assert all(R for S,R in G)
  # Put constant coordinate last; its coefficient alone means 0=nonzero.
  cols=sorted({a for S,R in G for a in chars(S)}-{()},key=lambda a:(len(a),a))+[()];idx={a:i for i,a in enumerate(cols)};const=idx[()];B={}
  for S,R in G:
   C=chars(S);rows=[[val(word(w,S),a) for a in C] for w in R]
   for q in local_eq(rows,len(C),L):insert({idx[C[j]]:v for j,v in q.items()},B,L)
  assert const not in B
  assert len(cols)==e['columns'] and len(cols)-len(B)==e['homogeneous_nullity']
  dels=set(map(tuple,e['deleted']));removed=set()
  # Verify every claimed deletion independently by inconsistency of global equations
  # with local coordinates fixed. No use of producer nullspace or projections.
  for i,w in sorted(dels):
   S,R=H[i];assert w in R;D=B.copy();x=word(w,S)
   for a in chars(S)[1:]:
    insert({idx[a]:1,const:(-val(x,a))%3},D,L)
    if const in D:break
   assert const in D,(i,w);removed.add((i,w));L['verified_deletions']+=1
  H=[(S,tuple(w for w in R if (i,w) not in removed)) for i,(S,R) in enumerate(H)]
  if any(not R for S,R in H):return 'UNSAT'
  H=close(H,L)
  if any(not R for S,R in H):return 'UNSAT'
 return 'UNKNOWN'

def run(name):
 t=time.monotonic();p=P/(name+'.moment-certificate.json');C=json.loads(p.read_bytes());net,root,sg,rows,ports=source((P/(name+'.eb.json')).read_bytes(),C['sha256'],C['N']);anchor=root[10];aval=sg[10];assert C['guard']=='EMPTY';own={tuple(v):k for k,v in rows.items()};seen=set();occ=co.Counter(v for g in own for v,s in ports[g[0]]);hi={v for v,n in occ.items() if n>2}|{anchor};F=[];low_seen=set();L=co.Counter()
 for R in C['regions']:
  groups=[tuple(g) for g in R['owners']];assert all(g in own and g not in seen for g in groups);seen.update(groups);ps=[ports[g[0]] for g in groups];V={v for p in ps for v,s in p};assert not (V-hi)&low_seen;low_seen|=V-hi;B=tuple(R['scope']);assert B==tuple(sorted(V&hi-{anchor}));assert len(R['certificates'])==1<<len(B);rr=[]
  for w,c in enumerate(R['certificates']):
   if check(ps,{anchor:aval,**{v:w>>j&1 for j,v in enumerate(B)}},c,L) is not None:rr.append(w)
  F.append((B,tuple(rr)))
 assert seen==set(own);assert F==[(tuple(s),tuple(r)) for s,r in C['chart']]
 decision=replay_mom(F,C['arms']['(2, True)']['epochs'],L)
 if C['tree'][0]=='YES':
  x=C['bits'];assert len(x)==4*len(net['types']) and all(x[a]^x[b]==s for a,b,s in net['edges']) and all(len(set(x[4*i:4*i+4]))==1 if t=='E' else sum(x[4*i:4*i+4])==2 for i,t in enumerate(net['types']));L['verified_ports']=len(x);base='SAT'
 else:tree(F,C['tree'],L);base='UNSAT'
 return {'moment_decision':decision,'baseline_decision':base,'stats':L,'seconds':time.monotonic()-t,'certificate_sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'rss_kib':resource.getrusage(resource.RUSAGE_SELF).ru_maxrss}
if __name__=='__main__':
 out={}
 for n in ('JOINT-24','RANDOM-3CNF-40','SAT-CONTROL'):
  out[n]=run(n);print(n,json.dumps(out[n]),flush=True)
 (P/'moment_replay.json').write_text(json.dumps(out,indent=2)+'\n')
