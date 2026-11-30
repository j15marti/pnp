from itertools import product
from collections import Counter
from math import prod
import json,hashlib,time
PIN=[(10,1,-2),(-1,7,8),(2,-7,8),(-10,3,4),(3,-7,9),(-4,7,9),(-10,5,6),(-5,-8,-9),(-6,-8,-9),(-1,-2,-3),(1,4,-5),(2,-4,6),(-3,5,-6)]
G=[(34,1,2),(35,2,3),(36,3,1),(-1,-2,4),(-2,-3,5),(-3,-1,6)]
for j in range(3):
 G += [tuple((1 if l>0 else -1)*(4+j if abs(l)==10 else 6+9*j+abs(l)) for l in r) for r in PIN]
def occ(r,x):return sum(((x>>(abs(l)-1))&1)^(l<0) for l in r)
def t(R,x):return sum(occ(r,x)%2==0 for r in R)
def strict(R,n,p=0):
 assert len({tuple(sorted(r)) for r in R})==len(R) and all(len(set(map(abs,r)))==3 for r in R)
 c=Counter(l for r in R for l in r)
 assert all(c[i]==c[-i]==2 for i in range(1,n+1)) and all(c[i]==1 and c[-i]==0 for i in range(n+1,n+p+1))
def mul(a,b):
 r=[0]*(len(a)+len(b)-1)
 for i,x in enumerate(a):
  for j,y in enumerate(b):r[i+j]+=x*y
 return r
def S(l,a,b,c):return [(l[0],-a,b),(l[1],-b,c),(l[2],a,-c),(a,b,c),(-a,-b,-c)]
def P(l,a,b,c):return [(l[0],a,-b),(l[1],b,c),(l[2],-a,c),(a,-b,-c),(-a,b,-c)]
def gen(extra,sat):
 F=[tuple(-v if (k>>(v-1))&1 else v for v in (1,2,3)) for k in range(8)]
 if sat:F[7]=F[0]
 n=3
 for _ in range(extra):F.append((1,n+1,n+2));n+=2
 sn=n;s,p,q=n+1,n+2,n+3;n+=3;C=[];ts=[]
 for a,b,c in F:
  for _ in range(2):n+=1;ts.append(n);C.extend([(s,a,n),(-n,b,c)])
 C.extend((-s,u,v) for u in (p,-p) for v in(q,-q));B=[];sec=[None];groups=[[] for _ in range(n+1)];ports=[]
 def fresh(v):sec.append(v);return len(sec)-1
 for cl in C:
  c=[]
  for l in cl:
   a=fresh(abs(l));groups[abs(l)].append(a);c.append(a if l>0 else -a);ports.append(-a if l>0 else a)
  B.append(tuple(c))
 for g in groups:
  for j,u in enumerate(g):
   v=g[(j+1)%len(g)];a,z=fresh('1'),fresh('0');B.append((-u,v,-a));ports.append(-a)
   for l in [(a,z,z),(a,-z,-z)]:B.extend(S(l,fresh('1'),fresh('0'),fresh('0')))
 for i in range(0,len(ports),3):B.extend(P(ports[i:i+3],fresh('1'),fresh('1'),fresh('1')))
 x=[0]*(n+1);x[s]=1;y=[0]*(n+1)
 for i in range(1,sn+1):y[i]=1
 for j,v in enumerate(ts):y[v]=int(F[j//2][0]<0)
 def lift(v):return [0]+[int(z) if isinstance(z,str) else v[z] for z in sec[1:]]
 return F,sn,B,len(sec)-1,lift(x),lift(y) if sat else None
def dimacs(F,n):return ('p cnf %d %d\n'%(n,len(F))+''.join(' '.join(map(str,r))+' 0\n' for r in F)).encode()
def sha(b):return hashlib.sha256(b).hexdigest()
def run(expected):
 start=time.perf_counter();strict(G,33,3);h=[[0]*14 for _ in range(2)];pin_min=[]
 for d,y in product(range(2),range(512)):
  a=t(PIN,y|(d<<9));h[d][a]+=1
  if d==0 and a==1:pin_min.append(y)
 assert h[0][1]==8 and not h[0][0] and not any(h[1][:4]) and h[1][4]==112
 assert all(a^b in pin_min for a,b in product(pin_min,repeat=2))
 local=[];lifts=[];full=[]
 for u in range(8):
  hist=[0]*46;best=99;w=None
  for a,d in product(range(8),repeat=2):
   x=a|(d<<3)|(u<<33);front=t(G[:6],x);p=[1]
   for i in range(3):p=mul(p,h[(d>>i)&1])
   for i,v in enumerate(p):hist[i+front]+=v
   if d==0 and front+3<best:best=front+3;w=a
  v=next(i for i,x in enumerate(hist) if x);assert v==3+u.bit_count()+2*(u==0);assert hist[v]==(2**(9+u.bit_count()) if u else 3072);assert t(G,w|(u<<33))==v;assert sum(hist)==2**33
  local.append((v,hist[v]));lifts.append(w);full.append(hist)
 H=[]
 for j,l in enumerate([(1,2,2),(1,-2,-2),(-1,3,3),(-1,-3,-3)]):H.extend(S(l,4+3*j,5+3*j,6+3*j))
 V=H[:];V[0]=(-V[0][0],*V[0][1:]);V[10]=(-V[10][0],*V[10][1:]);paired=[]
 for F in [H,V]:
  strict(F,15);hist=Counter();target=Counter()
  for x in range(2**15):
   us=[sum((((x>>(abs(l)-1))&1)^(l<0))<<i for i,l in enumerate(r)) for r in F];E=us.count(0);T=sum(local[u][0] for u in us);W=prod(local[u][1] for u in us)
   assert T==90+2*E and W==2**210*6**E;hist[E]+=1;target[T]+=W
  e=min(hist);assert target[90+2*e]==hist[e]*2**210*6**e;paired.append(dict(minE=e,sourceMinCount=hist[e],sourceSAT=hist[0],targetMinT=90+2*e,targetMinCount=str(target[90+2*e])))
 assert paired[0]['sourceSAT']==0 and paired[1]['sourceSAT']>0
 common=[];lifts_count=0;source_checks=0
 for ex in expected:
  extra=int(ex['id'].split('-')[2]);sat=ex['id'].endswith('-SAT');F,sn,B,n,w,y=gen(extra,sat);raw=dimacs(B,n)
  assert len(raw)*8==ex['N'] and sha(raw)==ex['sha256'];assert sha(dimacs(F,sn))==ex['sourceSha256'];assert sha(''.join(map(str,w[1:])).encode())==ex['nearWitnessSha256'];strict(B,n)
  if y:assert sha(''.join(map(str,y[1:])).encode())==ex['satWitnessSha256'];assert all(any(l>0 for l in r) for r in F)
  else:
   for x in range(8):assert any(occ(r,x)==0 for r in F[:8]);source_checks+=1
  for v in [w]+([y] if y else []):
   E=T=0
   for r in B:
    u=sum((v[abs(l)]^(l<0))<<i for i,l in enumerate(r));E+=u==0;T+=t(G,lifts[u]|(u<<33));lifts_count+=1
   assert E==(v is w) and T==3*len(B)+2*n+2*E
  # stream target exact encoded hash without allocating the full expansion
  hsh=hashlib.sha256();head=f'p cnf {45*n} {45*len(B)}\n'.encode();hsh.update(head);N2=len(head)*8
  for j,r in enumerate(B):
   offset=n+33*j
   chunk=''.join(' '.join(str(r[l-34] if l>33 else (1 if l>0 else -1)*(offset+abs(l))) for l in row)+' 0\n' for row in G).encode();hsh.update(chunk);N2+=len(chunk)*8
  common.append(dict(id=ex['id'],n=n,N=ex['N'],sha256=ex['sha256'],sourceSha256=ex['sourceSha256'],nearWitnessSha256=ex['nearWitnessSha256'],satWitnessSha256=ex['satWitnessSha256'],targetN=N2,targetSHA=hsh.hexdigest(),targetVariables=45*n,targetClauses=45*len(B),baseline=3*len(B)+2*n,certifiedMinT=3*len(B)+2*n+2*(not sat),guard='EMPTY',residual='ROOT'))
 return dict(status='PASS',pinHist=h,pinMin=pin_min,template=G,local=local,full=full,paired=paired,common=common,localLifts=lifts_count,sourceChecks=source_checks,expandedLiteralVisits=135*lifts_count,pinAssignments=1024,frontCases=512,pairedAssignments=65536,elapsedSeconds=time.perf_counter()-start)
if __name__=='__main__':
 import sys
 with open(sys.argv[1]) as f:expected=json.load(f)
 print(json.dumps(run(expected),indent=2))
