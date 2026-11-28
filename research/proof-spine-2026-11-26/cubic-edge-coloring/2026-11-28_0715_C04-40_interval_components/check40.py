"""Independent stdlib checker: python check40.py native.eb.json certificate.json."""
import collections as co, itertools as it, json, hashlib, sys
from pathlib import Path

def J(x): return (json.dumps(x,separators=(',',':'))+'\n').encode()
def H(x): return hashlib.sha256(x).hexdigest()
def normalize(G):
 T=G['types'];n=len(T);assert G['format']=='STRICT-EB4-v1' and all(t in ('B','E') for t in T)
 A=[[] for _ in range(4*n)];P=set();E=set();vis=0
 def add(a,b,s):A[a].append((b,s));A[b].append((a,s))
 for a,b,s in G['edges']:
  e=tuple(sorted((a//4,b//4)));assert 0<=a<4*n and 0<=b<4*n and a not in P and b not in P and e[0]!=e[1] and e not in E and s in (0,1);P.update((a,b));E.add(e);add(a,b,s)
 assert len(P)==4*n
 for v,t in enumerate(T):
  if t=='E':
   for j in (1,2,3):add(4*v,4*v+j,0)
 root=[None]*(4*n);sg=[0]*(4*n)
 for a in range(4*n):
  if root[a] is not None:continue
  root[a]=a;q=[a]
  for x in q:
   for y,s in A[x]:
    vis+=1
    if root[y] is None:root[y]=a;sg[y]=sg[x]^s;q.append(y)
    else:assert root[y]==a and sg[y]==sg[x]^s
 D={}
 for v,t in enumerate(T):
  if t=='B':
   w=tuple(sorted((root[p],sg[p]) for p in range(4*v,4*v+4)));w=min(w,tuple(sorted((r,1-s) for r,s in w)));D.setdefault(w,[]).append(v)
 return D,vis

def reconstruct(G):
 D,vis=normalize(G);R=list(D);O=co.defaultdict(list)
 for i,w in enumerate(R):
  for r,s in w:O[r].append(i)
 high=sorted(r for r,L in O.items() if len(L)>2);adj=[set() for _ in R]
 for r,L in O.items():
  if len(L)==2:a,b=L;adj[a].add(b);adj[b].add(a)
 seen=set();F=[];checks=0
 for i in range(len(R)):
  if i in seen:continue
  I=[i];seen.add(i)
  for j in I:
   for k in sorted(adj[j]-seen):seen.add(k);I.append(k)
  I.sort();V=sorted({r for j in I for r,s in R[j] if r in high});low={r for j in I for r,s in R[j] if r not in high};L=[]
  for j in I:
   w=R[j];S=tuple(sorted({r for r,s in w}));A=set()
   for z in range(1<<len(S)):
    checks+=1
    if sum(((z>>S.index(r))&1)^s for r,s in w)==2:A.add(z)
   L.append((S,A))
  while low:
   choices=[]
   for r in low:
    K=[j for j,(S,A) in enumerate(L) if r in S];U=sorted({x for j in K for x in L[j][0]}-{r});choices.append((len(U),r,K,U))
   _,r,K,U=min(choices);low.remove(r);assert len(U)<=12;A=set()
   for z in range(1<<len(U)):
    h={x:z>>j&1 for j,x in enumerate(U)}
    for b in (0,1):
     h[r]=b
     for j in K:
      S,Q=L[j];checks+=1
      if sum(h[x]<<k for k,x in enumerate(S)) not in Q:break
     else:A.add(z);break
   L=[q for j,q in enumerate(L) if j not in K]+[(tuple(U),A)]
  A=[]
  for z in range(1<<len(V)):
   h={r:z>>j&1 for j,r in enumerate(V)}
   for S,Q in L:
    checks+=1
    if sum(h[r]<<j for j,r in enumerate(S)) not in Q:break
   else:A.append(z)
  F.append([V,A,sorted(o for j in I for o in D[R[j]])])
 assert sorted(o for V,A,ids in F for o in ids)==[v for v,t in enumerate(G['types']) if t=='B']
 return F,high,checks,vis

def cnf(F):
 C=set();checks=0
 for V,A,ids in F:
  local=[]
  for k in range(len(V)+1):
   for T in it.combinations(range(len(V)),k):
    P={sum((z>>j&1)<<i for i,j in enumerate(T)) for z in A};checks+=len(A)
    for b in range(1<<k):
     checks+=1
     if b in P:continue
     q=frozenset((V[j]+1)*(-1 if b>>i&1 else 1) for i,j in enumerate(T))
     if any(p<=q for p in local):continue
     local.append(q);C.add(tuple(sorted(q,key=lambda x:(abs(x),x))))
  # Both-direction direct verification of every boundary truth word.
  for z in range(1<<len(V)):
   h={v+1:bool(z>>j&1) for j,v in enumerate(V)};ok=True
   for q in local:
    checks+=1
    if not any(h[abs(l)]==(l>0) for l in q):ok=False;break
   assert ok==(z in A)
 return sorted(C,key=lambda q:(len(q),q)),checks

def up(C,ass):
 h={};vis=0
 for l in ass:
  if abs(l) in h and h[abs(l)]!=(l>0):return True,vis
  h[abs(l)]=l>0
 while True:
  n=len(h)
  for q in reversed(C):
   vis+=len(q);U=[];sat=False
   for l in q:
    if abs(l) not in h:U.append(l)
    elif h[abs(l)]==(l>0):sat=True;break
   if sat:continue
   if not U:return True,vis
   if len(U)==1:h[abs(U[0])]=U[0]>0
  if len(h)==n:return False,vis

def check(raw,C):
 G=json.loads(raw);assert C['instance_id']=='STRICT-EB4-v1:sha256:'+H(raw) and C['original_N_bits']==len(raw)*8 and C['guard_id']=='EMPTY' and C['residual_id']=='ROOT'
 F,high,t,v=reconstruct(G);assert H(J(F))==C['regional_support_sha256'];Q,w=cnf(F);assert H(J(Q))==C['projected_cnf_sha256'];g=C['gauge_root'];assert g in high;Q.append((-(g+1),));r=0
 for q in C['proof']:
  assert all(abs(l)-1 in high for l in q);ok,k=up(Q,[-l for l in q]);assert ok;r+=k;Q.append(tuple(q))
 assert C['proof'][-1]==[]
 # Complement of every original port preserves signed edges, E equality and B4 occupancy.
 return dict(status='UNSAT at ROOT by complement discharge',regions=len(F),high=len(high),normalization_visits=v,table_checks=t,clause_checks=w,rup_visits=r)
if __name__=='__main__':print(check(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes())))
