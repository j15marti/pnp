"""Reconstruct compact seed-star claims using scalar closure, no packed solver."""
import json, hashlib, itertools as I, collections as C, sys
from pathlib import Path
AUTH={
 'JOINT-24':('e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209',5363624,[40,86,112],[]),
 'RANDOM-3CNF-40':('8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb',5027816,[154,158,10],[(139,6,10,4),(139,9,10,11),(151,7,10,11),(151,8,10,4)])}
H=lambda b:hashlib.sha256(b).hexdigest()
enc=lambda x:(json.dumps(x,separators=(',',':'))+'\n').encode()

def chart(raw):
 g=json.loads(raw);n=4*len(g['types']);p=list(range(n));q=[0]*n
 assert g['format']=='STRICT-EB4-v1' and set(g['types'])<=set('EB')
 assert sorted(x for a,b,s in g['edges'] for x in (a,b))==list(range(n))
 assert len({tuple(sorted((a//4,b//4))) for a,b,s in g['edges']})==len(g['edges'])
 assert all(a//4!=b//4 and s in (0,1) for a,b,s in g['edges'])
 def find(i):
  s=0
  while p[i]!=i:s^=q[i];i=p[i]
  return i,s
 def join(a,b,s):
  u,x=find(a);v,y=find(b)
  if u==v:assert x^y==s
  else:p[max(u,v)]=min(u,v);q[max(u,v)]=x^y^s
 for a,b,s in g['edges']:join(a,b,s)
 for i,t in enumerate(g['types']):
  if t=='E':
   for j in range(1,4):join(4*i,4*i+j,0)
 ports=[find(i) for i in range(n)];D={}
 for i,t in enumerate(g['types']):
  if t!='B':continue
  row=ports[4*i:4*i+4];B=tuple(sorted({x for x,s in row}));T=tuple(w for w in I.product((0,1),repeat=len(B)) if sum(w[B.index(x)]^s for x,s in row)==2);D.setdefault((B,T),[]).append(i)
 F=[(B,T,o) for (B,T),o in D.items()];rows=[ports[4*o[0]:4*o[0]+4] for B,T,o in F];deg=C.Counter(x for r in rows for x,s in r);hi={x for x,d in deg.items() if d>2};inc=C.defaultdict(set)
 for i,row in enumerate(rows):
  for x,s in row:
   if x not in hi:inc[x].add(i)
 rem=set(range(len(F)));out=[]
 while rem:
  i=min(rem);todo=[i];rem.remove(i)
  for j in todo:
   for x,s in rows[j]:
    for k in sorted(inc.get(x,set())&rem):todo.append(k);rem.remove(k)
  ids=sorted(todo);vs={x for j in ids for x,s in rows[j]};B=tuple(sorted(vs&hi));left=vs-hi;live=[(F[j][0],set(F[j][1])) for j in ids]
  while left:
   def scope(x):return sorted({y for v,t in live if x in v for y in v}-{x})
   x=min(left,key=lambda x:(len(scope(x)),x));s=tuple(scope(x));assert len(s)<=12
   fs=[(v,t) for v,t in live if x in v];T=set()
   for w in I.product((0,1),repeat=len(s)):
    a=dict(zip(s,w))
    for b in (0,1):
     a[x]=b
     if all(tuple(a[y] for y in v) in t for v,t in fs):T.add(w);break
   live=[(v,t) for v,t in live if x not in v]+[(s,T)];left.remove(x)
  W=[]
  for w in range(1<<len(B)):
   a={x:w>>j&1 for j,x in enumerate(B)}
   if all(tuple(a[y] for y in v) in t for v,t in live):W.append(w)
  out.append((B,tuple(W)))
 return out

def closure(F,seed,stars):
 L={};adj=C.defaultdict(list)
 for i,(B,W) in enumerate(F):
  for j in range(i):
   D,V=F[j];S=sorted(set(B)&set(D))
   if not S:continue
   a=[B.index(x) for x in S];b=[D.index(x) for x in S]
   K=[tuple(w>>k&1 for k in a) for w in W];T=[tuple(w>>k&1 for k in b) for w in V]
   L[i,j]=[{k for k,z in enumerate(T) if z==u} for u in K]
 for s,M in stars:
  P=len(F[s][1])
  for i,S in enumerate(M):
   if i==s or all(z==(1<<P)-1 for z in S):continue
   a,b=max(i,s),min(i,s);Z=[{j for j,z in enumerate(S) if z>>k&1} for k in range(P)] if a==s else [{k for k in range(P) if z>>k&1} for z in S]
   L[a,b]=[x&y for x,y in zip(L[a,b],Z)] if (a,b) in L else Z
 for (i,j),S in L.items():
  adj[j].append((i,S));V=[set() for _ in F[j][1]]
  for a,T in enumerate(S):
   for b in T:V[b].add(a)
  adj[i].append((j,V))
 M=[[0]*len(W) for B,W in F]
 for h in range(1 if seed is None else len(F[seed][1])):
  D=[set(range(len(W))) for B,W in F]
  if seed is not None:D[seed]={h}
  Q=C.deque(range(len(F)));pending=set(Q)
  while Q:
   j=Q.popleft();pending.remove(j)
   for i,S in adj[j]:
    Z={a for a in D[i] if S[a]&D[j]}
    if Z!=D[i]:
     D[i]=Z
     if i not in pending:pending.add(i);Q.append(i)
  if all(D):
   for i,S in enumerate(D):
    for a in S:M[i][a]|=1<<h
 return M

def verify(name):
 raw=Path(name+'.eb.json').read_bytes();sha,N,seeds,pairs=AUTH[name];assert (H(raw),8*len(raw))==(sha,N)
 F=chart(raw);M=closure(F,None,[]);F=[(B,tuple(w for w,z in zip(W,S) if z)) for (B,W),S in zip(F,M)];print(name,'chart',H(enc(F)),flush=True)
 baseline=closure(F,seeds[-1],[]);stars=[]
 for s in seeds:stars.append((s,closure(F,s,stars)))
 s,M=stars[-1]
 if name=='JOINT-24':assert any(not any(S) for S in M) and all(any(S) for S in baseline)
 for i,w,j,z in pairs:
  assert j==s;h=F[j][1].index(z);a=F[i][1].index(w)
  assert baseline[i][a]>>h&1 and not M[i][a]>>h&1
 print(name,'verified',len(pairs),'pairs; terminal', 'UNSAT' if any(not any(S) for S in M) else 'UNKNOWN',flush=True)
if __name__=='__main__':
 for name in sys.argv[1:]:verify(name)
