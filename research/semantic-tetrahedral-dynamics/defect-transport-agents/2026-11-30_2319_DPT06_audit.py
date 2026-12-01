# DPT06 replay. Python 3 + networkx. No external data.
import itertools as it, random, collections, networkx as nx, hashlib, json
def word(b):return sum(x<<i for i,x in enumerate(b))
def partitions(xs):
 if not xs:yield ();return
 x,*rest=xs
 for p in partitions(rest):
  yield ((x,),)+p
  for i in range(len(p)):yield p[:i]+((x,)+p[i],)+p[i+1:]
def catalogue(k):
 out={}
 for typ in it.product(range(3),repeat=k):
  p0=tuple(i for i,t in enumerate(typ) if t==0);p1=tuple(i for i,t in enumerate(typ) if t==1);active=tuple(i for i,t in enumerate(typ) if t==2)
  for groups in partitions(active):
   g=len(groups)
   for lo in range(g+1):
    for hi in range(lo,g+1):
     mask=frozenset(w for w in range(1<<k) if all(not(w>>i&1) for i in p0) and all(w>>i&1 for i in p1) and all(sum(w>>i&1 for i in z)<=1 for z in groups) and lo<=sum(w>>i&1 for i in active)<=hi)
     for twist in range(1<<k):out.setdefault(frozenset(w^twist for w in mask),(twist,p0,p1,groups,lo,hi))
 return out
CAT=[catalogue(k) for k in range(5)]
def quotient(k,S):
 cols=[tuple(w>>i&1 for w in sorted(S)) for i in range(k)];reps=[];mapping=[]
 for c in cols:
  if len(set(c))==1:mapping.append((-1,c[0]));continue
  for j,d in enumerate(reps):
   if c==d or c==tuple(1-x for x in d):mapping.append((j,int(c!=d)));break
  else:mapping.append((len(reps),0));reps.append(c)
 Q=frozenset(word(row) for row in zip(*reps)) if reps else frozenset([0])
 assert frozenset(word([s if j<0 else (w>>j&1)^s for j,s in mapping]) for w in Q)==S
 return len(reps),Q,mapping
def classify():
 hist=collections.Counter();bad=[]
 for res in range(3):
  words=[w for w in range(16) if w.bit_count()%3==res]
  for z in range(1,1<<len(words)):
   S=frozenset(w for i,w in enumerate(words) if z>>i&1);k,Q,mp=quotient(4,S)
   a=S in CAT[4];b=Q in CAT[k];hist[res,a,b]+=1
   if not b:bad.append(sorted(S))
 return hist,bad
def recognize(k,S):
 if not S:return False
 for tw in range(1<<k):
  T={w^tw for w in S};p1=[i for i in range(k) if all(w>>i&1 for w in T)];p0=[i for i in range(k) if all(not(w>>i&1) for w in T)];active=[i for i in range(k) if i not in p1+p0];pin=sum(1<<i for i in p1);A={w^pin for w in T};lo=min(w.bit_count() for w in A);hi=max(w.bit_count() for w in A)
  H=nx.Graph();H.add_nodes_from(active);H.add_edges_from((i,j) for i,j in it.combinations(active,2) if not any((w>>i&1) and (w>>j&1) for w in A));groups=[tuple(c) for c in nx.connected_components(H)]
  if any(not H.has_edge(i,j) for g in groups for i,j in it.combinations(g,2)):continue
  R={sum(1<<i for i in s if i>=0) for s in it.product(*[(-1,)+g for g in groups]) if lo<=sum(i>=0 for i in s)<=hi}
  if R==A:return True
 return False
def transport_audit():
 h=collections.Counter()
 for m in range(1,512):
  S=frozenset({0}|{(1<<i)|(1<<(3+j)) for i in range(3) for j in range(3) if m>>(3*i+j)&1});k,Q,mp=quotient(6,S);a=recognize(6,S);b=recognize(k,Q);h[a,b]+=1
 for k in range(5):
  rng=random.Random(k)
  for S in list(CAT[k])+[frozenset(w for w in range(1<<k) if rng.randrange(2)) for _ in range(100)]:assert recognize(k,S)==(S in CAT[k])
 return h
def matching(factors):
 G=nx.Graph();required=set();ports=collections.defaultdict(list)
 def node(v,req=True):
  G.add_node(v)
  if req:required.add(v)
 def edge(u,v):G.add_edge(u,v)
 for f,(occ,S) in enumerate(factors):
  k=len(occ)
  if not S:return False,None
  if S not in CAT[k]:return None,None
  tw,p0,p1,groups,lo,hi=CAT[k][S]
  for i,(v,s) in enumerate(occ):
   p=(f,'p',i);node(p);ports[v].append((p,s^(tw>>i&1)))
   if i not in p1:
    a=(f,'a',i);node(a);edge(p,a)
    if i not in p0:
     g=next(j for j,z in enumerate(groups) if i in z);edge(a,(f,'g',g))
  for j in range(len(groups)):node((f,'g',j))
  for j in range(len(groups)-lo):
   d=(f,'d',j);node(d,j<len(groups)-hi)
   for h in range(len(groups)):edge(d,(f,'g',h))
 external=set()
 for v,L in ports.items():
  if len(L)>2:return None,None
  if len(L)==1:
   p,s=L[0];d=('leaf',v);node(d,False);edge(p,d);external.add(frozenset((p,d)))
  else:
   (p,s),(q,t)=L
   if s==t:edge(p,q);external.add(frozenset((p,q)))
   else:
    d=('xor',v);node(d);edge(p,d);edge(q,d);external.update([frozenset((p,d)),frozenset((q,d))])
 for u,v in G.edges:G[u][v]['weight']=int(u in required)+int(v in required)
 M=nx.max_weight_matching(G);covered={v for e in M for v in e}
 if not required<=covered:return False,None
 active={v for e in M if frozenset(e) in external for v in e};x={}
 for v,L in ports.items():
  for p,s in L:
   b=int(p in active)^s
   assert v not in x or x[v]==b;x[v]=b
 assert all(word([x[v]^s for v,s in occ]) in S for occ,S in factors)
 return True,x
def exhaustive(factors):
 vs=sorted({v for occ,S in factors for v,s in occ});count=0
 for a in it.product((0,1),repeat=len(vs)):
  x=dict(zip(vs,a));count+=1
  if all(word([x[v]^s for v,s in occ]) in S for occ,S in factors):return True,count
 return False,count
def random_audit(n=500):
 rng=random.Random(2606);hist=collections.Counter();work=0
 for _ in range(n):
  F=rng.randrange(2,6);degrees=[rng.randrange(1,5) for i in range(F)];slots=[(f,i) for f,k in enumerate(degrees) for i in range(k)];rng.shuffle(slots);cls={};v=0
  while slots:
   p=slots.pop();cls[p]=(v,rng.randrange(2));opts=[i for i,q in enumerate(slots) if q[0]!=p[0]]
   if opts and rng.random()<.8:
    q=slots.pop(rng.choice(opts));cls[q]=(v,rng.randrange(2))
   v+=1
  factors=[([(cls[f,i]) for i in range(k)],rng.choice(list(CAT[k]))) for f,k in enumerate(degrees)]
  a,x=matching(factors);b,w=exhaustive(factors);work+=w;assert a==b;hist[a]+=1
 return hist,work
class UF:
 def __init__(self,n):self.p=list(range(n+1));self.s=[0]*(n+1);self.zero=n
 def find(self,i):
  if self.p[i]!=i:
   r,s=self.find(self.p[i]);self.s[i]^=s;self.p[i]=r
  return self.p[i],self.s[i]
 def join(self,a,b,s):
  r,x=self.find(a);t,y=self.find(b)
  if r==t:return 0 if x^y==s else -1
  if r==self.zero:r,t=t,r
  self.p[r]=t;self.s[r]=x^y^s;return 1
def normalize(factors,n,pins=None):
 U=UF(n);pins=pins or {}
 for v,s in pins.items():
  if U.join(v,n,s)<0:return None,U
 while True:
  changed=False;out={}
  for occ,S in factors:
   M=[(r,t^s) for v,s in occ for r,t in [U.find(v)]];vs=sorted({v for v,s in M if v!=n});idx={v:i for i,v in enumerate(vs)}
   Q=frozenset(w for w in range(1<<len(vs)) if word([s if v==n else (w>>idx[v]&1)^s for v,s in M]) in S)
   if not Q:return None,U
   k,R,mp=quotient(len(vs),Q);representatives={}
   for i,(j,s) in enumerate(mp):
    if j<0:ans=U.join(vs[i],n,s)
    elif j not in representatives:representatives[j]=(vs[i],s);continue
    else:v,t=representatives[j];ans=U.join(vs[i],v,s^t)
    if ans<0:return None,U
    changed|=bool(ans)
   if vs:out[(tuple(vs),Q)]=([(v,0) for v in vs],Q)
  if not changed:return list(out.values()),U
def solve(factors,n,pins=None,stats=None):
 pins=pins or {};stats=stats if stats is not None else collections.Counter();stats['nodes']+=1
 F,U=normalize(factors,n,pins)
 if F is None:return False,None
 count=collections.Counter(v for occ,S in F for v,s in occ)
 high=[v for v,c in count.items() if c>2];bad=[occ for occ,S in F if S not in CAT[len(occ)]]
 if high or bad:
  v=max(high,key=count.get) if high else bad[0][0][0];stats['branches']+=1
  for bit in (0,1):
   ok,x=solve(factors,n,{**pins,v:bit},stats)
   if ok:return ok,x
  return False,None
 stats['matching']+=1;ok,z=matching(F)
 if not ok:return False,None
 x={v:(z.get(r,0)^s) for v in range(n) for r,s in [U.find(v)]}
 assert all(word([x[v]^s for v,s in occ]) in S for occ,S in factors)
 return True,x
def native_prisms():
 rng=random.Random(2607);results=[];total=collections.Counter()
 for n in [4,6,8,12,18,24,48,96,192,384,600,602]:
  for trial in range(5):
   if trial==0:lengths=[2]*(n//2)
   else:
    lengths=[];left=n
    while left:
     t=rng.randint(2,min(10,left))
     if left-t==1:t+=1
     lengths.append(t);left-=t
   F=[];B=[];i=0
   for t in lengths:
    ids=[i,(i+t-1)%n,(i-1)%n,(i+t)%n];S=frozenset(word([(j%3)==p for j in [0,t-1,-1,t]]) for p in range(3));F.append(([(v,0) for v in ids],S));B.append((i,t,ids));i+=t
   stats=collections.Counter();ok,x=solve(F,n,stats=stats);assert ok==(n%3==0)
   clauses=[[(i-1)%n,i,(i+1)%n] for i in range(n)];G=nx.Graph();G.add_edges_from((('x',v),('c',i)) for i,C in enumerate(clauses) for v in C);assert all(d==3 for v,d in G.degree()) and nx.check_planarity(G)[0] and nx.is_connected(G)
   if n<=18:
    ref=any(all(sum(v in a for v in C)==1 for C in clauses) for a in it.combinations(range(n),n//3)) if n%3==0 else False;assert ref==ok
   if ok:
    lift={}
    for i,t,ids in B:
     phase=next(p for p in range(3) if all(x[v]==int(j%3==p) for j,v in zip([0,t-1,-1,t],ids)))
     for j in range(t):lift[i+j]=int(j%3==phase)
    assert all(sum(lift[v] for v in C)==1 for C in clauses)
   raw=json.dumps(clauses,separators=(',',':')).encode();results.append(dict(n=n,trial=trial,blocks=len(B),sat=ok,stats=dict(stats),sha256=hashlib.sha256(raw).hexdigest(),N=8*len(raw)));total.update(stats)
 return results,total
if __name__=='__main__':
 print('classification',classify());print('transport',transport_audit());print('random',random_audit())
 r,t=native_prisms();print('native',len(r),collections.Counter(x['sat'] for x in r),t);print(json.dumps(r,indent=2))
