"""DPT09 certificate replay. Python 3 + networkx. Finite reference enumeration only."""
import collections,itertools,random,hashlib,json,math
from fractions import Fraction
import networkx as nx
SEED=[35,34,15,25,31,30,17,16,33,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,5,4,22,8,1,0]
UNSAT=[35,10,9,14,33,30,17,16,15,2,1,12,11,34,3,8,7,6,29,28,27,26,25,31,32,22,21,20,19,18,5,23,24,4,13,0]
def R(i,k=1):return i//6*6+(i+k)%6
def chart(p):
 h=len(p)//6
 assert all(p[p[i]]==i and i//6!=p[i]//6 for i in range(len(p)))
 assert nx.is_connected(nx.Graph([(i//6,p[i]//6) for i in range(len(p))]))
 f=[-1]*len(p);m=0
 for d in range(len(p)):
  if f[d]>=0:continue
  u=d
  while f[u]<0:f[u]=m;u=R(p[u])
  assert u==d;m+=1
 assert m==2*h+2
 color=nx.bipartite.color(nx.Graph([(f[d],f[p[d]]) for d in range(len(p))]))
 A=nx.Graph();A.add_nodes_from(range(m));A.add_edges_from((f[d],f[R(d,3)]) for d in range(len(p)))
 q={}
 for k,S in enumerate(nx.connected_components(A)):
  for v in S:q[v]=k
 l=[q[x] for x in f];e=collections.Counter(tuple(sorted((l[d],l[p[d]]))) for d in range(len(p)) if d<p[d])
 Q=nx.Graph();Q.add_nodes_from(set(l));Q.add_edges_from((a,b) for a,b in e if a!=b)
 vs=[d for d in range(len(p)) if color[f[d]]==0];cs=[d for d in range(len(p)) if color[f[d]]==1];vi={d:i for i,d in enumerate(vs)}
 cl=[sorted([vi[R(d,-1)],vi[R(d)],vi[p[d]]]) for d in cs]
 return Q,e,cl,l,f,color,vs
def safe(p,v):
 Q,e,cl,l,f,c,vs=chart(p);cut=set(range(6*v,6*v+6))
 if len({l[i] for i in cut})!=3:return False
 G=nx.Graph();G.add_nodes_from(i for i in range(len(p)) if i not in cut)
 G.add_edges_from((i,j) for i in G for j in (R(p[i]),R(i,3)) if j not in cut)
 seen=collections.Counter(l[next(iter(S))] for S in nx.connected_components(G))
 return len(seen)==len(Q) and all(n==1 for n in seen.values())
def splice(a,b,v,w,s):
 off=len(a);p=a+[x+off for x in b];aa=list(range(6*v,6*v+6));bb=list(range(off+6*w,off+6*w+6));deleted=set(aa+bb)
 for i in range(6):
  x,y=p[aa[i]],p[bb[(s-i)%6]];p[x]=y;p[y]=x
 rem=[i for i in range(len(p)) if i not in deleted];ix={x:i for i,x in enumerate(rem)}
 return [ix[p[i]] for i in rem]
def audit(p):
 Q,e,cl,l,f,color,vs=chart(p);n=len(cl);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+i) for i,row in enumerate(cl) for x in row)
 assert len(vs)==n and all(len(set(row))==3 for row in cl) and nx.is_connected(G) and nx.is_bipartite(G) and nx.check_planarity(G)[0] and all(d==3 for _,d in G.degree())
 costs=collections.Counter();lifts=set();h=n//3
 for z in range(1<<len(Q)):
  c=sum(w for (a,b),w in e.items() if ((z>>a)^(z>>b))&1==0);costs[c]+=1;assert c>=h and (c-h)%2==0
  if c==h:
   y=[(z>>l[d]&1)^color[f[d]] for d in range(len(p))]
   w=sum((y[d]^y[p[d]])<<i for i,d in enumerate(vs));assert all(sum(w>>i&1 for i in row)==1 for row in cl);lifts.add(w)
 cov=[0]*n
 for i,row in enumerate(cl):
  for x in row:cov[x]|=1<<i
 full=(1<<n)-1;ref=set();nodes=0
 def rec(mask,w):
  nonlocal nodes;nodes+=1
  if mask==full:ref.add(w);return
  opts=min(([x for x in cl[i] if not cov[x]&mask] for i in range(n) if not mask>>i&1),key=len)
  for x in opts:rec(mask|cov[x],w|1<<x)
 rec(0,0);assert ref==lifts
 raw=json.dumps(cl,separators=(',',':')).encode()
 return dict(n=n,q=len(Q),sha=hashlib.sha256(raw).hexdigest(),N=len(raw)*8,hist=sorted(costs.items()),solutions=sorted(ref),nodes=nodes)
def main():
 prev=splice(splice(SEED,SEED,5,5,5),SEED,5,5,5)
 for p,sha,count in [(SEED,'9bce296bce0a60e28e43fe1422788928524946580dda05ab06f3ebc63cfc2de6',4),(prev,'d9493ea9ad13cee19b7632e089c5505b62e5ef05c23e01c5870f824d1d011b79',10),(UNSAT,'ee9774f2b5e66a139bfa5adc0b0fa7b09f00735980e072dd021ae7a6ae0f386f',0)]:
  a=audit(p);assert a['sha']==sha and len(a['solutions'])==count;print(a)
 r=random.Random(1201);stats=collections.Counter()
 for i in range(2000):
  a=prev if i<500 else SEED
  for _ in range(r.randrange(1,5)):
   v,w,s=r.randrange(len(a)//6),r.randrange(6),r.randrange(6);assert safe(a,v) and safe(SEED,w);stats['safe_splices']+=1;a=splice(a,SEED,v,w,s)
  Q,*_=chart(a)
  if nx.check_planarity(Q)[0]:stats['planar']+=1
  elif len(Q)<=8:stats['nonplanar_at_most_8']+=1
  else:stats['nonplanar_above_8']+=1
 assert stats=={'safe_splices':5054,'planar':1045,'nonplanar_at_most_8':708,'nonplanar_above_8':247};print(stats)
 for js in itertools.product((-4,-3,-2,-1,1,2,3,4),repeat=4):
  coef=Fraction(sum(-abs(sum(j*s for j,s in zip(js,z)))*math.prod(z) for z in itertools.product((-1,1),repeat=4)),16)
  a,b,c,d=sorted(map(abs,js),reverse=True);L=b+c-a
  expected=Fraction(max(L+d,0)-max(L-d,0),4)*math.prod(1 if j>0 else -1 for j in js)
  assert coef==expected and (coef==0)==(a>=b+c+d)
 print('4096 four-star checks passed')
if __name__=='__main__':main()
