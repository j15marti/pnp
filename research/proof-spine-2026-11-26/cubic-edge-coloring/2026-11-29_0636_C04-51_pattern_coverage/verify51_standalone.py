"""Verify C04-51 narrow JOINT affine certificate from exact STRICT-EB4-v1 bytes.
Usage: python verify51_standalone.py JOINT-24.eb.json JOINT-24-affine-cert.json
Uses only Python standard library; no solver, peer ordering, or reference proofs.
"""
import sys,json,hashlib,itertools as it,collections as co
from pathlib import Path

def sha(b):return hashlib.sha256(b).hexdigest()
def par(x):return x.bit_count()&1
def rank(rows):
 B={}
 for m in rows:
  while m:
   k=m.bit_length()-1
   if k not in B:B[k]=m;break
   m^=B[k]
 return len(B)
def normalize(G):
 T=G['types'];n=len(T);assert G['format']=='STRICT-EB4-v1' and all(t in ('E','B') for t in T);A=[[] for _ in range(4*n)];ports=set();edges=set()
 def add(u,v,s):A[u].append((v,s));A[v].append((u,s))
 for u,v,s in G['edges']:
  e=tuple(sorted((u//4,v//4)));assert 0<=u<4*n and 0<=v<4*n and u not in ports and v not in ports and e[0]!=e[1] and e not in edges and s in (0,1);ports.update((u,v));edges.add(e);add(u,v,s)
 assert len(ports)==4*n
 for i,t in enumerate(T):
  if t=='E':
   for j in (1,2,3):add(4*i,4*i+j,0)
 R=[-1]*(4*n);S=[0]*(4*n)
 for r in range(4*n):
  if R[r]>=0:continue
  R[r]=r;q=[r]
  for u in q:
   for v,s in A[u]:
    if R[v]<0:R[v]=r;S[v]=S[u]^s;q.append(v)
    else:assert R[v]==r and S[v]==S[u]^s
 D={}
 for v,t in enumerate(T):
  if t=='B':
   a=tuple(sorted((R[p],S[p]) for p in range(4*v,4*v+4)));a=min(a,tuple(sorted((r,1-s) for r,s in a)));D.setdefault(a,[]).append(v)
 return D

def regions(G):
 D=normalize(G);rows=list(D);inc=co.defaultdict(list)
 for i,a in enumerate(rows):
  for r,s in a:inc[r].append(i)
 H=sorted(r for r,L in inc.items() if len(L)>2);adj=[set() for _ in rows]
 for r,L in inc.items():
  if len(L)==2:u,v=L;adj[u].add(v);adj[v].add(u)
 seen=set();F=[]
 for i in range(len(rows)):
  if i in seen:continue
  I=[i];seen.add(i)
  for j in I:
   for v in sorted(adj[j]-seen):seen.add(v);I.append(v)
  V=sorted({r for j in I for r,s in rows[j] if r in H});low={r for j in I for r,s in rows[j] if r not in H};L=[]
  for j in I:
   a=rows[j];U=sorted({r for r,s in a});L.append((U,{z for z in range(1<<len(U)) if sum(((z>>U.index(r))&1)^s for r,s in a)==2}))
  def word(U,h):return sum(h[v]<<j for j,v in enumerate(U))
  while low:
   opts=[]
   for v in low:
    J=[j for j,(U,A) in enumerate(L) if v in U];U=sorted({x for j in J for x in L[j][0]}-{v});opts.append((len(U),v,J,U))
   _,v,J,U=min(opts);low.remove(v);assert len(U)<=12;A=set()
   for z in range(1<<len(U)):
    h={x:(z>>j)&1 for j,x in enumerate(U)}
    for b in (0,1):
     h[v]=b
     if all(word(L[j][0],h) in L[j][1] for j in J):A.add(z);break
   L=[p for j,p in enumerate(L) if j not in J]+[(U,A)]
  assert len(V)<=12;A=[]
  for z in range(1<<len(V)):
   h={x:(z>>j)&1 for j,x in enumerate(V)}
   if all(word(U,h) in B for U,B in L):A.append(z)
  F.append((V,set(A),sorted(o for j in I for o in D[rows[j]])))
 assert sorted(o for V,A,O in F for o in O)==[i for i,t in enumerate(G['types']) if t=='B'];return F,H

def verify(raw,C):
 assert C['model']=='STRICT-EB4-v1' and C['guard']=='EMPTY' and C['residual']=='ROOT';assert sha(raw)==C['sha256'] and 8*len(raw)==C['N_bits'];F,H=regions(json.loads(raw));g=min(H);V=[v for v in H if v!=g];k=len(V);scale=1<<k;assert (g,V,scale)==(C['gauge'],C['carrier_order'],C['scale']);Q=[]
 for S,A,O in F:
  U=[v for v in S if v!=g];f=[int(sum(((x>>U.index(v))&1)<<j for j,v in enumerate(S) if v!=g) not in A) for x in range(1<<len(U))];P={}
  for m in range(len(f)):
   a=sum(c*(-1 if par(m&x) else 1) for x,c in enumerate(f))
   if a:P[sum(1<<V.index(v) for j,v in enumerate(U) if m>>j&1)]=a*(scale>>len(U))
  Q.append((P,set(O)))
 E=[];allO=set();visits=0
 for a in C['groups']:
  W=a['W'];assert len(W)<=10 and rank(W)==len(W);O=set(a['owners']);assert not (O&allO);allO|=O;P=co.Counter();seen=set()
  for f,L in Q:
   if O&L:assert L<=O;seen|=L;P.update(f)
  assert O==seen;code={}
  for j in range(1<<len(W)):
   m=0
   for i,w in enumerate(W):
    if j>>i&1:m^=w
   code[m]=j
  D={code[m]:c for m,c in P.items() if c};T=[sum(c*(-1 if par(m&x) else 1) for m,c in D.items()) for x in range(1<<len(W))];visits+=len(D)*len(T);assert sha(json.dumps(T,sort_keys=True,separators=(',',':')).encode())==a['table_sha256'];Z=[j for j,t in enumerate(T) if t==0];assert Z
  for m,b in a['equations']:
   assert b in (0,1) and all(par(code[m]&x)==b for x in Z);E.append((m,b))
 assert rank(m for m,b in E)==rank(m|(b<<k) for m,b in E);assert k-rank(m for m,b in E)==C['remaining_dimension'];return {'equations':len(E),'rank':rank(m for m,b in E),'remaining_dimension':C['remaining_dimension'],'scalar_coefficient_visits':visits}
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();c=Path(sys.argv[2]).read_bytes();print(json.dumps({'certificate_sha256':sha(c),**verify(raw,json.loads(c))},sort_keys=True))
