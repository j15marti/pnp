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
 R=[(s,a,o) for (s,a),o in D.items()];occ=co.Counter(v for s,a,o in R for v,t in mp[4*o[0]:4*o[0]+4]);H=sorted(v for v,k in occ.items() if k>2);high=set(H)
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
 # Rebuild exact gauges, verify both excluded assignments per XOR relation by UP.
 g=10;assert c['gauge']==[[g,0]] and g in H and all({w^((1<<len(s))-1) for w in a}==set(a) for s,a,o in Z)
 R=[]
 for s,a,o in Z:
  J=[i for i,v in enumerate(s) if v!=g];U=tuple(s[i] for i in J);A=tuple(sorted({sum((w>>j&1)<<i for i,j in enumerate(J)) for w in a if g not in s or not(w>>s.index(g)&1)}));R.append((U,A,o))
 C=set();V=[v for v in H if v!=g]
 for s,a,o in R:
  for k in range(len(s)+1):
   for J in it.combinations(range(len(s)),k):
    allowed={tuple(w>>j&1 for j in J) for w in a}
    for bits in it.product((0,1),repeat=k):
     if bits not in allowed:C.add(tuple((s[j],1-b) for j,b in zip(J,bits)))
 C=sorted(C,key=lambda a:(len(a),a));clauses=[]
 for a in C:
  A=set(a)
  if not any(b<=A for b in clauses):clauses.append(A)
 def conflict(pins):
  d=dict(pins)
  while True:
   change=False
   for a in clauses:
    if any(d.get(v)==b for v,b in a):continue
    rem=[(v,b) for v,b in a if v not in d]
    if not rem:return True
    if len(rem)==1:v,b=rem[0];d[v]=b;change=True
   if not change:return False
 adj={v:[] for v in V}
 for u,v,b in c['pair_equations']:
  assert u in adj and v in adj and b in (0,1)
  for i in (0,1):assert conflict([(u,i),(v,i^b^1)])
  adj[u].append((v,b));adj[v].append((u,b))
 M={}
 for v in V:
  if v in M:continue
  M[v]=(v,0);q=[v]
  for a in q:
   r,b=M[a]
   for w,t in adj[a]:
    if w in M:assert M[w]==(r,b^t)
    else:M[w]=(r,b^t);q.append(w)
 Q=[]
 for s,a,o in R:
  U=tuple(sorted({M[v][0] for v in s}));pos={v:i for i,v in enumerate(U)};D=[]
  for x in range(1<<len(U)):
   w=sum(((x>>pos[M[v][0]]&1)^M[v][1])<<j for j,v in enumerate(s))
   if w in a:D.append(x)
  Q.append((U,tuple(D),o))
 def basis(A):
  B={}
  for v in A:
   while v:
    p=v.bit_length()-1
    if p in B:v^=B[p]
    else:B[p]=v;break
  return B
 def audit(F):
  I=co.defaultdict(list)
  for i,(s,a,o) in enumerate(F):
   for v in s:I[v].append(i)
  tag=[{} for _ in F];k=0
  for v,L in sorted(I.items()):
   tag[L[0]][v]=0
   for i in L[1:]:tag[L[0]][v]^=1<<k;tag[i][v]=1<<k;k+=1
  D=[];periods=[]
  for i,(s,a,o) in enumerate(F):
   A=set()
   for w in a:
    x=0
    for j,v in enumerate(s):
     if w>>j&1:x^=tag[i][v]
    A.add(x)
   assert A;z=min(A);D.append([v^z for v in A]);periods.extend(h for h in D[-1] if {x^h for x in A}==A)
  B=basis(periods)
  def rem(v):
   for p,a in sorted(B.items(),reverse=True):
    if v>>p&1:v^=a
   return v
  def cut(F):
   rank=len(basis(x for a in F for x in a));l=[];r=[];p=[];s=[]
   for a in F:l=list(basis(l+a).values());p.append(len(l))
   for a in reversed(F):r=list(basis(r+a).values());s.append(len(r))
   return max([0]+[x+y-rank for x,y in zip(p[:-1],reversed(s[:-1]))])
  return len(B),[cut(D),cut([[rem(x) for x in a] for a in D])]
 a,ac=audit(Z);b,bc=audit(R);d,dc=audit(Q)
 assert (a,ac)==(c['root_period_rank'],c['root_cut']),(a,ac)
 assert bc[0]==c['gauge_cut']
 assert (d,dc)==(c['pair_period_rank'],c['pair_cut']),(d,dc)
 M[g]=(g,0);Q0=[]
 for s,allowed,o in Z:
  U=tuple(sorted({M[v][0] for v in s}));pos={v:i for i,v in enumerate(U)};D=[]
  for x in range(1<<len(U)):
   w=sum(((x>>pos[M[v][0]]&1)^M[v][1])<<j for j,v in enumerate(s))
   if w in allowed:D.append(x)
  Q0.append((U,tuple(D),o))
 p,pc=audit(Q0)
 return {'root_section_period_rank':p,'root_section_cut':pc,'root_section_coordinates':len(set(r for r,b in M.values())), 'root_section_hash':sha(enc({'factors':Q0})), 'regions':len(Z),'root_period_rank':a,'root_cut':ac,'gauge_cut':bc,'pair_period_rank':d,'pair_cut':dc,'pairs':len(c['pair_equations']),'section_coordinates':len(set(r for r,b in M.values()))-1,'wordchecks':wordchecks}
if __name__=='__main__':
 raw=open(sys.argv[1],'rb').read();parent=open(sys.argv[2],'rb').read();p=json.loads(parent);c=json.load(open(sys.argv[3]));assert c['parents']==['CERT-v1:sha256:'+sha(parent)] and c['instance_id']==p['instance_id'] and c['pair_equations']==p['pair_equations'];z=check(raw,p);assert (z['root_section_period_rank'],z['root_section_cut'],z['root_section_coordinates'],z['root_section_hash'])==(c['period_rank'],c['root_section_cut'],c['high_coordinates'][1],c['residual_sha256']);print(json.dumps(z))
