"""Usage: python narrow_check45.py native.eb.json narrow.json. No solver needed."""
import sys,json,hashlib,itertools,collections
raw=open(sys.argv[1],'rb').read();G=json.loads(raw);c=json.load(open(sys.argv[2]));n=4*len(G['types'])
assert c['instance_id']=='STRICT-EB4-v1:sha256:'+hashlib.sha256(raw).hexdigest() and c['original_N_bits']==8*len(raw)
assert G['format']=='STRICT-EB4-v1' and c['guard_id']=='EMPTY' and c['residual_id']=='ROOT' and c['parents']==[]
A=[[] for _ in range(n)];used=set();edges=set()
def link(u,v,s):A[u].append((v,s));A[v].append((u,s))
for u,v,s in G['edges']:
 assert 0<=u<n and 0<=v<n and u//4!=v//4 and u not in used and v not in used and s in (0,1)
 e=tuple(sorted((u//4,v//4)));assert e not in edges;edges.add(e);used.update((u,v));link(u,v,s)
assert len(used)==n
for i,k in enumerate(G['types']):
 assert k in ('E','B')
 if k=='E':
  for j in (1,2,3):link(4*i,4*i+j,0)
r=[-1]*n;p=[0]*n
for i in range(n):
 if r[i]>=0:continue
 r[i]=i+1;Q=[i]
 for u in Q:
  for v,s in A[u]:
   z=p[u]^s
   if r[v]<0:r[v]=r[u];p[v]=z;Q.append(v)
   else:assert r[v]==r[u] and p[v]==z
S=c['boundary'];w=c['forbidden'];assert len(S)==len(w)==len(set(S)) and all(z in (0,1) for z in w)
g=dict(zip(S,w));assert c['clause']==[-x if b else x for x,b in zip(S,w)]
I=collections.defaultdict(list);E=[];B={};D=collections.defaultdict(list)
for v,ls in c['owner_rows']:
 assert G['types'][v]=='B' and v not in B
 assert ls==[r[j]*(-1 if p[j] else 1) for j in range(4*v,4*v+4)]
 b=2-sum(g[abs(l)]^(l<0) for l in ls if abs(l) in g);B[v]=(b,b)
 for l in ls:
  if abs(l) not in g:I[abs(l)].append((v,l<0))
for x,L in sorted(I.items()):
 assert 1<=len(L)<=2
 if len(L)==1:
  z=('p',x);B[z]=(0,1);E.append((L[0][0],z))
 elif L[0][1]==L[1][1]:E.append((L[0][0],L[1][0]))
 else:
  z=('a',x);B[z]=(1,1);E.extend([(L[0][0],z),(L[1][0],z)])
J=[];M=set()
def add(req):
 x=len(J);J.append(set())
 if req:M.add(x)
 return x
def edge(u,v):J[u].add(v);J[v].add(u)
for u,v in E:
 x,y=add(True),add(True);edge(x,y);D[u].append(x);D[v].append(y)
for v,(l,h) in B.items():
 d=len(D[v]);assert 0<=l<=h<=d
 for j in range(d-l):
  x=add(j<d-h)
  for y in D[v]:edge(x,y)
O=sorted(set(range(len(J)))-M);dummy=[]
for v in O:
 z=add(False);edge(v,z);dummy.append(z)
if len(J)%2:dummy.append(add(False))
for u,v in itertools.combinations(dummy,2):edge(u,v)
assert len(J)==c['gadget_vertices'] and sum(map(len,J))//2==c['gadget_edges']
bar=set(c['barrier']);assert len(bar)==len(c['barrier']) and bar<=set(range(len(J)));seen=set(bar);odd=0
for i in range(len(J)):
 if i in seen:continue
 Q=[i];seen.add(i)
 for u in Q:
  for v in J[u]-seen:seen.add(v);Q.append(v)
 odd+=len(Q)%2
assert odd==c['odd_components'] and odd>len(bar)
print('PASS',c['instance'],'odd components',odd,'barrier',len(bar))
