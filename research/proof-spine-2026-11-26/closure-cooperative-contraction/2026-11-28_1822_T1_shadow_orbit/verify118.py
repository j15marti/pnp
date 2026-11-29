"""Standalone scalar T1-18 native certificate checker, Python 3, assertions ON.
Usage: python verify118.py INSTANCE.eb.json INSTANCE.T118.cert.json [INSTANCE.map.json]
No discovery solver, cache, compiled-source provenance advice or SAT oracle.
"""
import sys,json,hashlib,itertools as I,collections as C
from pathlib import Path
enc=lambda o:(json.dumps(o,separators=(',',':'))+'\n').encode()
H=lambda b:hashlib.sha256(b).hexdigest()
REG={'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209':('JOINT-24',5363624,'dd44a7eee2ade0cb42bf9e29c08bd1bc96dad43dfe2a5e06b02f1d09fd97c998'),'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb':('RANDOM-3CNF-40',5027816,'3a3dc143d60bd7b6b2f2d17b1eaa32ccdb2d3613d23d68489c48abd40ca219c3')}
PINS={'registry':'0c14cdc57925788cf7a451dcd5aa171dce860f2c','compiler':'21b9d53fb8166c819b24e708656c742cd3c24f10','corpus':'e315349cd6c1fe3fa696504859f28312f6aab69a'}

def chart(g):
 n=4*len(g['types']);adj=[[] for _ in range(n)];p=[None]*n
 assert g['format']=='STRICT-EB4-v1' and set(g['types'])<=set('EB')
 assert sorted(x for a,b,s in g['edges'] for x in (a,b))==list(range(n))
 assert len({tuple(sorted((a//4,b//4))) for a,b,s in g['edges']})==len(g['edges'])
 def link(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
 for a,b,s in g['edges']:assert a//4!=b//4 and s in (0,1);link(a,b,s)
 for v,t in enumerate(g['types']):
  if t=='E':
   for j in range(1,4):link(4*v,4*v+j,0)
 for i in range(n):
  if p[i] is not None:continue
  q=[i];p[i]=(i,0)
  for a in q:
   for b,s in adj[a]:
    u=(i,p[a][1]^s)
    if p[b] is None:p[b]=u;q.append(b)
    else:assert p[b]==u
 F={}
 for v,t in enumerate(g['types']):
  if t!='B':continue
  P=p[4*v:4*v+4];S=tuple(sorted({x for x,s in P}));T=tuple(w for w in I.product((0,1),repeat=len(S)) if sum(w[S.index(x)]^s for x,s in P)==2);F.setdefault((S,T),[]).append(v)
 F=[(S,T,O) for (S,T),O in F.items()];rows=[p[4*O[0]:4*O[0]+4] for S,T,O in F];deg=C.Counter(x for P in rows for x,s in P);X=sorted(x for x,v in deg.items() if v>2);hi=set(X);inc=C.defaultdict(set)
 for i,P in enumerate(rows):
  for x,s in P:
   if x not in hi:inc[x].add(i)
 def join(A,B):
  S,T=A;U,V=B;Z=tuple(sorted(set(S)|set(U)));O=sorted(set(S)&set(U));P=[S.index(x) for x in O];Q=[U.index(x) for x in O];K=C.defaultdict(list);W=set()
  for v in V:K[tuple(v[j] for j in Q)].append(v)
  for u in T:
   for v in K[tuple(u[j] for j in P)]:
    d={**dict(zip(S,u)),**dict(zip(U,v))};W.add(tuple(d[x] for x in Z))
  return Z,W
 R=[];T=[];rem=set(range(len(F)))
 while rem:
  i=min(rem);ids=[i];rem.remove(i)
  for j in ids:
   for x,s in rows[j]:
    for k in sorted(inc.get(x,set())&rem):ids.append(k);rem.remove(k)
  ids.sort();vs={x for j in ids for x,s in rows[j]};B=sorted(vs&hi);L=sorted(vs-hi)
  R.append(dict(ids=ids,B=B,L=L,rows=[rows[j] for j in ids],owners=sorted(v for j in ids for v in F[j][2])))
  live=[(F[j][0],set(F[j][1])) for j in ids];left=set(L)
  while left:
   x=min(left,key=lambda x:(len({y for S,W in live if x in S for y in S}),-x));left.remove(x);selected=[(S,W) for S,W in live if x in S];live=[(S,W) for S,W in live if x not in S];Z,V=(),{()}
   for f in reversed(selected):Z,V=join((Z,V),f)
   j=Z.index(x);live.append((Z[:j]+Z[j+1:],{w[:j]+w[j+1:] for w in V}))
  Z,V=(),{()}
  for f in live:Z,V=join((Z,V),f)
  assert list(Z)==B;T.append(sorted(sum(b<<j for j,b in enumerate(w)) for w in V))
 ix={x:i for i,x in enumerate(X)};F=[(tuple(ix[x] for x in r['B']),tuple(w)) for r,w in zip(R,T)];return X,R,T,F,p

def fuse(F):
 D={}
 for S,W in F:D[S]=D.get(S,set(W))&set(W)
 return D

def gac(D,pins):
 A=dict(pins)
 while True:
  P={}
  for S,W in reversed(sorted(D.items())):
   U=[w for w in W if all(x not in A or A[x]==(w>>i&1) for i,x in enumerate(S))]
   if not U:return False
   for i,x in enumerate(S):
    T={w>>i&1 for w in U}
    if len(T)==1:
     b=T.pop()
     if (x in A and A[x]!=b) or (x in P and P[x]!=b):return False
     if x not in A:P[x]=b
  if not P:return True
  A.update(P)

def comp(D):return all(W=={w^((1<<len(S))-1) for w in W} for S,W in D.items())

def signed_chart(F,rels,n):
 E=C.defaultdict(list);p={}
 for i,j,b in rels:E[i].append((j,b));E[j].append((i,b))
 for i in range(n):
  if i in p:continue
  q=[i];p[i]=(i,0)
  for x in q:
   for y,b in E[x]:
    z=(i,p[x][1]^b)
    if y in p:assert p[y]==z
    else:p[y]=z;q.append(y)
 D=[];sh=[]
 for S,W in F:
  V=tuple(sorted({p[x][0] for x in S}));T=[];Y=set();W=set(W)
  for w in range(1<<len(V)):
   a={x:w>>i&1 for i,x in enumerate(V)};u=sum((a[p[x][0]]^p[x][1])<<i for i,x in enumerate(S))
   if u in W:T.append(w);Y.add(u)
  D.append((V,T));sh.append(Y)
 return fuse(D),sh,p

def verify(raw,cert,mapbytes=None):
 sha=H(raw);name,N,msha=REG[sha];g=json.loads(raw);assert cert['problem_id']==g['format']=='STRICT-EB4-v1';assert cert['instance']=='EB-'+name+'@'+sha[:12] and cert['instance_id']=='STRICT-EB4-v1:sha256:'+sha and cert['original_N_bits']==N==8*len(raw);assert cert['source_pin']==PINS and cert['guard_id']=='EMPTY' and cert['root_residual_id']=='ROOT' and cert['parents']==[];assert cert['compiler_source_map_sha256']==msha
 if mapbytes is not None:assert H(mapbytes)==msha
 X,R,T,F,p=chart(g);assert X==cert['root_carriers'];assert cert['original_ids']=={'vertices':[0,len(g['types'])-1],'ports':[0,len(p)-1],'edges':[0,len(g['edges'])-1]};csha=H(enc({'high':X,'regions':R,'allowed':T}));psha=H(enc({'port':p}));assert (csha,psha)==(cert['chart_sha256'],cert['port_map_sha256']);assert cert['residual_id']=='RESIDUAL-v1:sha256:'+H(enc(['PNP-RESIDUAL-v1',cert['instance_id'],'EMPTY','TAGGED-DEMAND-REGIONS-v1',csha,psha]));D=fuse(F);K=sorted(D);assert H(enc(K))==cert['fused_scopes_sha256'] and comp(D);r=cert['row_proof'];assert r['root_rows']==sum(map(len,D.values()));count=0
 for j,words in r['ordered_runs']:
  S=K[j]
  for w in words:
   opp=w^((1<<len(S))-1);assert w in D[S] and opp in D[S]
   for z in {w,opp}:assert not gac(D,{x:z>>i&1 for i,x in enumerate(S)})
   D[S]-={w,opp};count+=1
 assert count==r['admissions'] and not gac(D,{});D=fuse(F);b=cert['gauge_proof'];q=b['gauge_index'];assert X[q]==b['gauge_original_port'] and b['gauge_value']==0 and comp(D);count2=0
 for pins in b['ordered_failed_pins']:
  A=dict(pins);assert q not in A and len(A)==len(pins);assert not gac(D,{q:0,**A});S=tuple(sorted(A));w=sum(A[x]<<i for i,x in enumerate(S));W=D.get(S,set(range(1<<len(S))));assert w in W;D[S]=W-{w};count2+=1
 assert count2==b['admissions'] and not gac(D,{q:0});ans={'row_orbits_checked':count,'guarded_admissions_checked':count2,'root_result':'UNSAT'}
 if 'signed_contraction_proof' in cert:
  rels=[];old=[set(W) for S,W in F];r=cert['signed_contraction_proof']
  for i,j,b in r['ordered_equalities']:
   D,sh,p=signed_chart(F,rels,len(X));assert p[i]==(i,0) and p[j]==(j,0) and i!=j
   for a in (0,1):assert not gac(D,{i:a,j:a^(1-b)})
   rels.append((i,j,b));D,sh,p=signed_chart(F,rels,len(X));assert all(a<=b for a,b in zip(sh,old));old=sh
  assert sum(map(len,old))==r['final_shadow_rows'] and not gac(D,{});ans['signed_contractions_checked']=len(rels)
 return ans
if __name__=='__main__':
 raw=Path(sys.argv[1]).read_bytes();c=Path(sys.argv[2]).read_bytes();print(json.dumps({'certificate_id':'CERT-v1:sha256:'+H(c),'replay':verify(raw,json.loads(c),Path(sys.argv[3]).read_bytes() if len(sys.argv)>3 else None)},separators=(',',':')))
