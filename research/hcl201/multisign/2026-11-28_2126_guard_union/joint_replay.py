import json,hashlib,itertools,time
from collections import defaultdict
J=lambda x:json.dumps(x,separators=(',',':'))
sha=lambda x:hashlib.sha256(x.encode()).hexdigest()
groups=[[1,2,3,4,5],[6,7,8,9,10],[11,12,13,14],[15,16,17,18,19,20,21],[22,23,24],[1,11,22],[2,3,6,15,16,23],[4,5,7,17,18],[12,19,24],[8,9,10,13,14,20,21],[2,13,17],[4,7,15,19],[6,8,14,20,22],[1,3,5,9],[10,11,12,16,18,21,23,24]]
clauses=[]
for g in groups:clauses += [g]+[[-a,-b] for a,b in itertools.combinations(g,2)]
dimacs='p cnf 24 '+str(len(clauses))+'\n'+''.join(' '.join(map(str,c))+' 0\n' for c in clauses)
assert sha(dimacs)=='68d21d234f32956200617b3a714d9f81f992cf2fa373f1285d639d6a703fa22b'
F=[]; nxt=24
for a in clauses:
 if len(a)<=3:F.append(a+[a[-1]]*(3-len(a)))
 else:
  nxt+=1;prev=nxt;F.append([a[0],a[1],prev])
  for j in range(2,len(a)-2):nxt+=1;F.append([-prev,a[j],nxt]);prev=nxt
  F.append([-prev,a[-2],a[-1]])
types=[];used=[];edges=[];occ=defaultdict(list)
def V(t):types.append(t);used.append(0);return len(types)-1
def P(v):p=4*v+used[v];used[v]+=1;return p
def E(a,b,s=0):edges.append([a,b,s])
def wire(a,b,s):
 v=[V('E') for _ in range(5)]
 for i,j in itertools.combinations(range(5),2):
  if (i,j)!=(0,1):E(P(v[i]),P(v[j]))
 E(a,P(v[0]),s);E(b,P(v[1]))
def L(x):return ('x'+str(abs(x)),int(x<0))
for i,(a,b,c) in enumerate(F):
 z='z'+str(i)
 for j,T in enumerate([[L(a),L(b),(z,0)],[(z,1),L(c),('f',0)]]):
  for k in range(2):
   v=V('B')
   for id,s in T:occ[id].append((P(v),s))
   occ['w'+str(i)+'_'+str(j)].append((P(v),0))
for id,O in occ.items():
 if len(O)==2:wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue
 a=[V('E') for _ in range((len(O)-2)//2)]
 for u,v in zip(a,a[1:]):wire(P(u),P(v),0)
 k=0
 for v in a:
  while used[v]<4:
   p,s=O[k];k+=1;wire(P(v),p,s)
assert sha(J(dict(format='STRICT-EB4-v1',types=types,edges=edges))+'\n')=='e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209'
# Independently reconstruct the same root orientation / owner ordering as the producer.
n=4*len(types);par=list(range(n));sign=[0]*n;size=[1]*n
calls=0
def find(i):
 s=0
 while par[i]!=i:s^=sign[i];i=par[i]
 return i,s
def union(a,b,s):
 x,u=find(a);y,v=find(b)
 if x==y:assert u^v==s;return
 if size[x]<size[y]:x,y=y,x
 par[y]=x;sign[y]=u^v^s;size[x]+=size[y]
for i,t in enumerate(types):
 if t=='E':
  for j in range(1,4):union(4*i,4*i+j,0)
for a,b,s in edges:union(a,b,s)
roots={};rels=[]
for i,t in enumerate(types):
 if t!='B':continue
 rr=[]
 for p in range(4*i,4*i+4):
  r,s=find(p)
  if r not in roots:roots[r]=len(roots)
  rr.append((roots[r],s))
 v=sorted({r for r,s in rr});w=[x for x in range(1<<len(v)) if sum(((x>>v.index(r))&1)^s for r,s in rr)==2];rels.append(dict(v=v,w=w,ids=[i]))
def dedup(F):
 out={}
 for f in F:
  k=tuple(f['v'])
  if k in out:out[k]['w']=sorted(set(out[k]['w'])&set(f['w']));out[k]['ids']+=f['ids']
  else:out[k]=dict(v=f['v'][:],w=f['w'][:],ids=f['ids'][:])
 return list(out.values())
def proj(x,fr,to):return sum(((x>>fr.index(v))&1)<<j for j,v in enumerate(to))
rels=dedup(rels);elims=0
while True:
 inc=defaultdict(list)
 for i,f in enumerate(rels):
  for v in f['v']:inc[v].append(i)
 choices=[]
 for v,ii in inc.items():
  if len(ii)<=2:
   u=sorted({a for i in ii for a in rels[i]['v']})
   if len(u)<=9:choices.append((len(u),v,ii,u))
 if not choices:break
 _,v,ii,u=min(choices);out=[a for a in u if a!=v];B=[rels[i] for i in ii];W=set()
 # independent natural join by pair compatibility, not full union enumeration
 if len(B)==1:W={proj(w,B[0]['v'],out) for w in B[0]['w']}
 else:
  f,g=B;over=sorted(set(f['v'])&set(g['v']))
  for x,y in itertools.product(f['w'],g['w']):
   if proj(x,f['v'],over)==proj(y,g['v'],over):
    a={v:(x>>j)&1 for j,v in enumerate(f['v'])};a.update({v:(y>>j)&1 for j,v in enumerate(g['v'])});W.add(sum(a[v]<<j for j,v in enumerate(out)))
 rels=dedup([f for i,f in enumerate(rels) if i not in ii]+[dict(v=out,w=sorted(W),ids=sum([f['ids'] for f in B],[]))]);elims+=1
 if any(not f['w'] for f in rels):break
vars=sorted({v for f in rels for v in f['v']});d=len(vars)
for f in rels:f['v']=[vars.index(v) for v in f['v']]
assert sha(J(rels))=='5fb28e9dd323dd3f697228b69ee9db2163783388ea6171254c62c6b77f54710f'
print('authenticated chart',d,elims,len(rels),flush=True)
# Independent affine membership tests: add each local word as unary pins and test consistency.
C=1<<d; scopes=[f['v'] for f in rels];pair=[]
for i,j in itertools.combinations(range(len(rels)),2):
 o=sorted(set(scopes[i])&set(scopes[j]))
 if o:pair.append((i,j,o))
work=0
def gaussian(rows):
 global work
 B={}
 for row in rows:
  while row&(C-1):
   k=(row&(C-1)).bit_length()-1
   if k not in B:B[k]=row;break
   row^=B[k];work+=1
  else:
   if row&C:return None
 return B
def close(W,seed):
 global work
 W=[set(w) for w in W]
 while True:
  if any(not w for w in W):return None
  old=sum(map(len,W));rows=list(seed)
  for v,w in zip(scopes,W):
   a0=min(w)
   for a in range(1,1<<len(v)):
    p=(a&a0).bit_count()%2
    if all((a&x).bit_count()%2==p for x in w):rows.append(sum(1<<j for k,j in enumerate(v) if a>>k&1)+p*C)
  B=gaussian(rows)
  if B is None:return None
  for i,(v,w) in enumerate(zip(scopes,W)):
   W[i]={x for x in w if gaussian(list(B.values())+[(1<<j)+((x>>k&1)*C) for k,j in enumerate(v)]) is not None}
  for i,j,o in reversed(pair):
   p={proj(x,scopes[i],o) for x in W[i]}&{proj(y,scopes[j],o) for y in W[j]}
   W[i]={x for x in W[i] if proj(x,scopes[i],o) in p};W[j]={y for y in W[j] if proj(y,scopes[j],o) in p}
  if sum(map(len,W))==old:return W
seed=[1<<vars.index(0)];W=close([f['w'] for f in rels],seed)
assert W is not None
for carrier,expect in [(1,[True,False]),(5,[True,False]),(7,[False,False])]:
 v=vars.index(carrier);a=close(W,seed+[1<<v]);b=close(W,seed+[(1<<v)+C]);got=[a is not None,b is not None];print('guard',carrier,got,'xor operations',work,flush=True);assert got==expect
 if not any(got):break
 if not got[1]:seed.append(1<<v);W=close(a,seed)
 else:raise AssertionError('unexpected')
print('independent JOINT guard refutation passed',work)
