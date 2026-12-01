import networkx as nx, itertools, hashlib,json
H=[[0,5,12],[1,2,6],[4,7,12],[3,11,14],[2,4,14],[1,7,13],[3,10,15],[4,6,9],[0,3,14],[6,8,9],[11,12,15],[8,9,13],[2,7,11],[5,10,15],[1,8,13],[0,5,10]]
B=[[6,7,10],[1,5,7],[0,3,5],[0,1,4],[2,3,4],[6,8,10],[8,9,11],[1,2,10],[0,3,4],[7,9,11],[6,8,9],[2,5,11]]
def G(t):return nx.Graph((i,len(t)+j) for i,s in enumerate(t) for j in s)
def check(t):
 g=G(t);p,emb=nx.check_planarity(g); assert p and all(d==3 for _,d in g.degree()) and len(g)==2*len(t); seen=set();fs=[]
 for a,b in emb.edges():
  if (a,b) not in seen:fs.append(len(emb.traverse_face(a,b,seen)))
 return (nx.edge_connectivity(g) if len(t)<=192 else 'inductive'),sum(x//4-1 for x in fs),[list(emb.neighbors_cw_order(i)) for i in range(len(g))]
def rs(t):return [sum(1<<i for i,s in enumerate(t) if j in s) for j in range(len(t))]
def ker(rows,n):
 piv={}
 for v in rows:
  while v:
   j=v.bit_length()-1
   if j in piv:v^=piv[j]
   else:piv[j]=v;break
 out=[]
 for j in range(n):
  if j in piv:continue
  x=1<<j
  for k,v in sorted(piv.items()):
   if (x&v).bit_count()%2:x^=1<<k
  out.append(x)
 return out
def inflate(t,P):
 n=len(t);g=G(t);match=nx.bipartite.maximum_matching(g,top_nodes=set(range(n)));out=[];pp=[]
 for i,s in enumerate(t):
  a=match[i]-n; others=sorted(set(s)-{a});mapping={3:others[0],10:others[1],12:a}
  for j,h in enumerate(H):out.append(sorted([n+15*i+c-(c>11) if c!=11 else mapping[j] for c in h]))
  pp.extend(16*i+j for j in ([3,7,10,12,14,15] if i in P else [1,2,8,11,13]))
 return out,set(pp)
def mod3word(t):
 n=len(t);A=[[(int(j in t[i])) for i in range(n)]+[1] for j in range(n)];r=0;pv=[]
 for j in range(n):
  q=next((k for k in range(r,n) if A[k][j]%3),None)
  if q is None:continue
  A[q],A[r]=A[r],A[q];A[r]=[(x*pow(A[r][j],-1,3))%3 for x in A[r]]
  for k in range(r+1,n):
   if A[k][j]%3:A[k]=[(x-A[k][j]*y)%3 for x,y in zip(A[k],A[r])]
  pv.append(j);r+=1
 assert all(not any(a[:-1]) and a[-1]==0 for a in A[r:]);x=[0]*n
 for k,j in reversed(list(enumerate(pv))):x[j]=(A[k][-1]-sum(a*b for a,b in zip(A[k][:-1],x)))%3
 return x
print('H,B',check(H),check(B));print('base mod3',mod3word(B));print('base covers',sum(all((x&r).bit_count()==1 for r in rs(B)) for x in range(1<<12)))
# SAT companion
C=[];g=nx.circular_ladder_graph(12);col=nx.bipartite.color(g);X=sorted(v for v in g if col[v]==0);Y=sorted(set(g)-set(X));C=[sorted(Y.index(w) for w in g[v]) for v in X];W=next(x for x in range(1<<12) if all((x&r).bit_count()==1 for r in rs(C)));print('SAT',C,[i for i in range(12) if W>>i&1],check(C))
for label,t,P in [('UNSAT',B,{0,2,6}),('SAT',C,{i for i in range(12) if W>>i&1})]:
 for level in range(3):
  n=len(t);occ=[sum(j in t[i] for i in P) for j in range(n)];assert max(occ)==1
  R=rs(t);b=ker(R,n);labels=[sum((v>>i&1)<<j for j,v in enumerate(b)) for i in range(n)];source=json.dumps(t,separators=(',',':')).encode();k,E,_=check(t);print(label,level,n,len(b),len(set(labels)),sum(v==0 for v in labels),sum(v==0 for v in occ),k,E,len(source)*8,hashlib.sha256(source).hexdigest(),flush=True)
  if level<2:t,P=inflate(t,P)
# Exact open-module boundary mask and counts, all 65536 assignments.
from collections import Counter
R=rs(H); port=R[11]; counts=Counter(x&port for x in range(1<<16) if all((x&r).bit_count()==1 for j,r in enumerate(R) if j!=11)); assert counts=={0:2,port:1}
openbasis=ker(R[:11]+R[12:],16); labels=[sum((v>>i&1)<<j for j,v in enumerate(openbasis)) for i in range(16)]; assert labels==[1,2,4,5,1,7,1,5,4,7,5,2,3,4,5,5]; assert len(openbasis)==3
L0={1,2,8,11,13};L1={3,7,10,12,14,15}
for p in [3,5,7,11,1009]:
 for base in [B,C]:
  t=base;w=mod3word(t) if p==3 else [pow(3,-1,p)]*len(t)
  for level in range(1,3):
   t,_=inflate(t,set());w=[(int(j in L0)+x*(int(j in L1)-int(j in L0)))%p for x in w for j in range(16)];R=rs(t); bs=ker(R,len(t)); labs=[sum((v>>i&1)<<j for j,v in enumerate(bs)) for i in range(len(t))];d={}
   for a,x in zip(labs,w):assert d.setdefault(a,x)==x
   assert all(sum(w[i] for i in range(len(t)) if r>>i&1)%p==1 for r in R)
print('open module masks',counts,'20 quotient-lift checks passed')
