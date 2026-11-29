"""Reconstruct the native chart independently, verify root exchange certificates.
Usage: python verify43.py source.eb.json certificate.json
No numeric solver, no SAT oracle. Exact table elimination is admitted only on this scope.
"""
import json,itertools as it,collections as co,hashlib,sys
from pathlib import Path

def J(x):return (json.dumps(x,separators=(',',':'))+'\n').encode()
def H(x):return hashlib.sha256(x).hexdigest()
def reconstruct(G):
 assert G['format']=='STRICT-EB4-v1';types=G['types'];n=len(types);A=[[] for _ in range(4*n)];ports=set();edges=set()
 def link(a,b,s):A[a].append((b,s));A[b].append((a,s))
 for a,b,s in G['edges']:
  e=tuple(sorted((a//4,b//4)));assert 0<=a<4*n and 0<=b<4*n and a not in ports and b not in ports and e[0]!=e[1] and e not in edges and s in (0,1);ports.update((a,b));edges.add(e);link(a,b,s)
 assert len(ports)==4*n and all(t in 'BE' and len(t)==1 for t in types)
 for v,t in enumerate(types):
  if t=='E':
   for j in (1,2,3):link(4*v,4*v+j,0)
 rt={};sg={};vis=0
 for a in range(4*n):
  if a in rt:continue
  rt[a]=a;sg[a]=0;Q=[a]
  for x in Q:
   for y,s in A[x]:
    vis+=1
    if y not in rt:rt[y]=a;sg[y]=sg[x]^s;Q.append(y)
    else:assert rt[y]==a and sg[y]==sg[x]^s
 D={}
 for v,t in enumerate(types):
  if t=='B':
   w=tuple(sorted((rt[a],sg[a]) for a in range(4*v,4*v+4)));w=min(w,tuple(sorted((a,1-s) for a,s in w)));D.setdefault(w,[]).append(v)
 R=list(D);O=co.defaultdict(list)
 for i,w in enumerate(R):
  for a,s in w:O[a].append(i)
 high=sorted(a for a,L in O.items() if len(L)>2);adj=[set() for _ in R]
 for a,L in O.items():
  if len(L)==2:i,j=L;adj[i].add(j);adj[j].add(i)
 F=[];seen=set();tests=0
 for i in range(len(R)):
  if i in seen:continue
  Q=[i];seen.add(i)
  for j in Q:
   for k in sorted(adj[j]-seen):seen.add(k);Q.append(k)
  Q.sort();V=sorted({a for j in Q for a,s in R[j] if a in high});low={a for j in Q for a,s in R[j] if a not in high};L=[]
  for j in Q:
   w=R[j];S=tuple(sorted({a for a,s in w}));Z=[]
   for z in range(1<<len(S)):
    tests+=1
    if sum((z>>S.index(a)&1)^s for a,s in w)==2:Z.append(z)
   L.append((S,set(Z)))
  while low:
   choices=[]
   for a in low:
    K=[j for j,(S,Z) in enumerate(L) if a in S];U=sorted({b for j in K for b in L[j][0]}-{a});choices.append((len(U),a,K,U))
   _,a,K,U=min(choices);low.remove(a);assert len(U)<=12;Z=set()
   for z in range(1<<len(U)):
    h={b:z>>j&1 for j,b in enumerate(U)}
    for b in (0,1):
     h[a]=b
     for j in K:
      S,W=L[j];tests+=1
      if sum(h[b]<<k for k,b in enumerate(S)) not in W:break
     else:Z.add(z);break
   L=[q for j,q in enumerate(L) if j not in K]+[(tuple(U),Z)]
  Z=[]
  for z in range(1<<len(V)):
   h={a:z>>j&1 for j,a in enumerate(V)}
   for S,W in L:
    tests+=1
    if sum(h[a]<<j for j,a in enumerate(S)) not in W:break
   else:Z.append(z)
  F.append([V,Z,sorted(v for j in Q for v in D[R[j]])])
 return F,high,rt,sg,vis,tests

def verify(raw,c):
 assert c['instance_id']=='STRICT-EB4-v1:sha256:'+H(raw) and c['N_bits']==8*len(raw) and c['guard']=='EMPTY' and c['residual']=='ROOT'
 F,Hh,rt,sg,nv,tc=reconstruct(json.loads(raw));assert H(J(F))==c['chart_hash'];g,b=c['physical_gauge'];assert rt[g] in Hh;g=(rt[g],b^sg[g]);work=0;fixed=[g]
 # A coordinate is (a,) for an original root or (a,b) for XOR; no raw auxiliary indices.
 def close(F,pins):
  nonlocal work
  T=[];E={(v,):(-1,v) for v in Hh}
  for V,A,O in F:
   S=[(v,) for v in V]+list(it.combinations(V,2));E.update({q:q for q in S if len(q)==2});L=[]
   for z in A:L.append(tuple([z>>i&1 for i in range(len(V))]+[(z>>V.index(a)^z>>V.index(b))&1 for a,b in it.combinations(V,2)]))
   T.append((S,L))
  d={}
  for q,b in pins:
   q=tuple(q);assert q in E
   if q in d and d[q]!=b:return None
   d[q]=b
  while True:
   k=len(d)
   for S,L in reversed(T):
    Z=[]
    for z in L:
     work+=1
     if all(q not in d or d[q]==b for q,b in zip(S,z)):Z.append(z)
    if not Z:return None
    for j,q in enumerate(S):
     b=Z[0][j]
     if all(z[j]==b for z in Z):d[q]=b
   # Separate parity equation elimination rather than producer graph traversal.
   ix={v:i for i,v in enumerate(Hh)};B={}
   def reduce(u,b):
    for i,(v,s) in sorted(B.items(),reverse=True):
     if u>>i&1:u^=v;b^=s
    return u,b
   def mask(q):return sum(1<<ix[v] for v in q)
   for q,b in d.items():
    u,s=reduce(mask(q),b);work+=1
    if not u:
     if s:return None
    else:B[u.bit_length()-1]=(u,s)
   for q in E:
    u,s=reduce(mask(q),0);work+=1
    if not u:
     if q in d and d[q]!=s:return None
     d[q]=s
   if len(d)==k:return d
 fixed=[([g[0]],g[1])]
 for a,b,z in c['parent_exclusions']:
  assert a in Hh and b in Hh and a<b and rt[a]==a and rt[b]==b and sg[a]==sg[b]==0
  assert close(F,fixed+[([a],z&1),([b],z>>1)]) is None
  F.append([[a,b],[v for v in range(4) if v!=z],[]])
 for q,b in c['admissions']:
  assert close(F,fixed+[(q,1-b)]) is None;fixed.append((q,b))
 assert close(F,fixed) is None
 # Global bit complement maps either gauge half to the other and preserves all native rows and edges.
 return dict(status='NO at ROOT by complement discharge',normalization_visits=nv,table_checks=tc,scalar_and_parity_visits=work)
if __name__=='__main__':print(verify(Path(sys.argv[1]).read_bytes(),json.loads(Path(sys.argv[2]).read_bytes())))
