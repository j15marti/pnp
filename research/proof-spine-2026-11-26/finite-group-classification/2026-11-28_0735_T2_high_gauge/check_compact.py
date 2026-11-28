#!/usr/bin/env python3
"""Independent source-only checker for compact high-carrier gauge refutations."""
import hashlib,json,itertools as it,collections as co,sys

def sha(b):return hashlib.sha256(b).hexdigest()
def enc(x):return (json.dumps(x,separators=(',',':'))+'\n').encode('ascii')

def check(raw,c):
 assert c['instance_id']=='STRICT-EB4-v1:sha256:'+sha(raw) and c['original_N_bits']==len(raw)*8
 G=json.loads(raw);T=G['types'];E=G['edges'];assert G['format']=='STRICT-EB4-v1' and len(E)==2*len(T) and set(T)<=set('EB')
 n=4*len(T);adj=[[] for _ in range(n)];used=set();pairs=set()
 def edge(p,q,s):adj[p].append((q,s));adj[q].append((p,s))
 for p,q,s in E:
  pair=tuple(sorted((p//4,q//4)));assert 0<=p<n and 0<=q<n and p//4!=q//4 and p not in used and q not in used and pair not in pairs and s in (0,1);used.update((p,q));pairs.add(pair);edge(p,q,s)
 assert len(used)==n
 for i,t in enumerate(T):
  if t=='E':
   for j in range(1,4):edge(4*i,4*i+j,0)
 mp=[None]*n
 for p in range(n):
  if mp[p] is not None:continue
  mp[p]=(p,0);todo=[p]
  for q in todo:
   r,u=mp[q]
   for z,s in adj[q]:
    x=(r,u^s)
    if mp[z] is None:mp[z]=x;todo.append(z)
    else:assert mp[z]==x
 D={}
 for i,t in enumerate(T):
  if t!='B':continue
  physical=mp[4*i:4*i+4];S=tuple(sorted({v for v,s in physical}));A=[]
  for w in range(1<<len(S)):
   x={v:w>>j&1 for j,v in enumerate(S)}
   if sum(x[v]^s for v,s in physical)==2:A.append(w)
  D.setdefault((S,tuple(A)),[]).append(i)
 R=[(s,a,o) for (s,a),o in D.items()];occ=co.Counter(v for s,a,o in R for v,t in mp[4*o[0]:4*o[0]+4]);H=sorted(v for v,k in occ.items() if k>2);assert H==c['high'];high=set(H)
 # Independent connectivity traversal on the factor graph restricted to low carriers.
 F=co.defaultdict(list)
 for i,(s,a,o) in enumerate(R):
  for v in s:
   if v not in high:F[v].append(i)
 seen=set();Z=[];wordchecks=0
 for i in range(len(R)):
  if i in seen:continue
  seen.add(i);todo=[i]
  for j in todo:
   for v in R[j][0]:
    for k in F[v]:
     if k not in seen:seen.add(k);todo.append(k)
  W=[R[j] for j in sorted(todo)];owners=sorted(set().union(*(set(o) for s,a,o in W)))
  while True:
   L=set(v for s,a,o in W for v in s)-high
   if not L:break
   choices=[]
   for v in L:
    old=[r for r in W if v in r[0]];U=tuple(sorted(set().union(*(set(s) for s,a,o in old))-{v}));choices.append((len(U),v,U,old))
   k,v,U,old=min(choices);assert k<=12;A=set()
   for bits in it.product((0,1),repeat=k+1):
    wordchecks+=1;x=dict(zip(U+(v,),bits))
    if all(sum(x[p]<<j for j,p in enumerate(s)) in a for s,a,o in old):A.add(sum(x[p]<<j for j,p in enumerate(U)))
   W=[r for r in W if v not in r[0]]+[(U,tuple(sorted(A)),[])]
  U=tuple(sorted(set(v for s,a,o in W for v in s)));assert len(U)<=12;A=[]
  for w in range(1<<len(U)):
   wordchecks+=1;x={v:w>>j&1 for j,v in enumerate(U)}
   if all(sum(x[p]<<j for j,p in enumerate(s)) in a for s,a,o in W):A.append(w)
  Z.append((U,tuple(A),owners))
 assert sha(enc(sorted(Z)))==c['canonical_region_sha256']
 # The strict source and each projected factor are complement invariant.
 g=c['gauge_port'];assert g in H and all({w^((1<<len(s))-1) for w in a}==set(a) for s,a,o in Z)
 C=set();V=[v for v in H if v!=g];dense={v:i+1 for i,v in enumerate(V)}
 for s,a,o in Z:
  keep=[j for j,v in enumerate(s) if v!=g];U=tuple(s[j] for j in keep);B={sum((w>>j&1)<<i for i,j in enumerate(keep)) for w in a if g not in s or not(w>>s.index(g)&1)}
  # All forbidden partial assignments, not discovery clause extraction/order.
  for k in range(len(U)+1):
   for J in it.combinations(range(len(U)),k):
    good={tuple(w>>j&1 for j in J) for w in B}
    for b in it.product((0,1),repeat=k):
     if b not in good:C.add(frozenset(dense[U[j]]*(1-2*t) for j,t in zip(J,b)))
 # Retain inclusion-minimal clauses. Semantically exact (full forbidden assignments included).
 A=[]
 for c0 in sorted(C,key=lambda z:(len(z),tuple(sorted(z)))):
  if not any(d<=c0 for d in A):A.append(c0)
 def conflict(pins):
  d=dict(pins)
  while True:
   changed=False
   for c0 in A:
    if any(d.get(abs(l))==(l>0) for l in c0):continue
    rest=[l for l in c0 if abs(l) not in d]
    if not rest:return True
    if len(rest)==1:d[abs(rest[0])]=rest[0]>0;changed=True
   if not changed:return False
 def replay(tree,pins):
  if tree==0:return conflict(pins)
  v,l,r=tree;assert 1<=v<=len(V) and v not in dict(pins)
  return replay(l,pins+[(v,False)]) and replay(r,pins+[(v,True)])
 assert replay(c['tree'],[])
 return {'regions':len(Z),'wordchecks':wordchecks,'clauses':len(A),'high':len(H),'decision':'UNSAT'}

if __name__=='__main__':
 print(json.dumps(check(open(sys.argv[1],'rb').read(),json.load(open(sys.argv[2])))))
