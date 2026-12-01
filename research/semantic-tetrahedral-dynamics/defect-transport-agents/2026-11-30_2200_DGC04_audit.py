"""DGC04 standalone audit. Python 3 + networkx. No SAT oracle."""
import itertools, json, hashlib, random
import networkx as nx
H=[[5,6,14],[0,1,2],[1,2,9],[3,4,8],[3,5,12],[4,7,11],[0,10,15],[6,7,13],[2,8,9],[3,8,9],[7,10,17],[0,11,16],[4,12,13],[5,12,13],[1,14,15],[6,14,15],[10,16,17],[11,16,17]]
B=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]
P=[sorted([(i-1)%6,i,(i+1)%6]) for i in range(6)]
def clauses(V,n=None):
 C=[[] for _ in range(len(V) if n is None else n)]
 for i,cs in enumerate(V):
  for j in cs:C[j].append(i)
 return C
def parity_chart(C,n):
 B={}
 for c in C:
  w=sum(1<<i for i in c)
  for i,v in sorted(B.items()):
   if w>>i&1:w^=v
  if w:
   i=(w&-w).bit_length()-1
   for j,v in list(B.items()):
    if v>>i&1:B[j]^=w
   B[i]=w
 free=[i for i in range(n) if i not in B];L=[0]*n
 for j,i in enumerate(free):L[i]=1<<j
 for i,w in B.items():L[i]=sum(1<<j for j,f in enumerate(free) if w>>f&1)
 for c in C:
  a=0
  for i in c:a^=L[i]
  assert a==0
 return L,len(free)
def graph(V):
 n=len(V);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+j) for i,cs in enumerate(V) for j in cs);return G
def valid(C,x):return all(sum(x[i] for i in c)==1 for c in C)
def ref(V):
 C=clauses(V);n=len(V);return [x for x in itertools.product(range(2),repeat=n) if valid(C,x)]
def source(V):
 s=json.dumps(V,separators=(',',':'));return {'n':len(V),'N':8*len(s),'sha256':hashlib.sha256(s.encode()).hexdigest()}
def inflate(V):
 n=len(V);W=[[] for _ in V];g=0
 for i,cs in enumerate(V):
  for c in cs:
   off=n+18*g;g+=1;W[i].append(off+11)
   for j,hs in enumerate(H):W.append([c if (j,k)==(5,11) else off+k for k in hs])
 return [sorted(x) for x in W]
O=[list(x) for x in H];O[5].remove(11);O.append([11]);C=clauses(O,18);L,h=parity_chart(C,19)
assert h==3 and L[18] and L[5] and L[18]!=L[5] and set(L)==set(range(1,8))
response={}
for x in itertools.product(range(2),repeat=19):
 if valid(C,x):response.setdefault((x[18],x[5]),[]).append(x)
assert set(response)=={(0,0),(1,1)}
print('open wire',{'labels':L,'h':h,'counts':{str(k):len(v) for k,v in response.items()},'witnesses':{str(k):v[0] for k,v in response.items()}})
for V,name in [(P,'SAT'),(B,'UNSAT')]:
 S=ref(V);assert bool(S)==(name=='SAT');W=inflate(V);n=len(W);C=clauses(W);G=graph(W)
 assert all(len(a)==3 and len(set(a))==3 for a in W+C) and nx.is_connected(G) and nx.check_planarity(G)[0]
 L,h=parity_chart(C,n);assert all(L)
 labels=set(L[len(V):len(V)+18]);fano=None
 for a,b,c in itertools.combinations(sorted(labels),3):
  if c!=a^b and {a,b,c,a^b,a^c,b^c,a^b^c}<=labels:fano=(a,b,c);break
 assert fano
 words=[a for a in (fano[0],fano[1],fano[2],fano[0]^fano[1],fano[0]^fano[2],fano[1]^fano[2],fano[0]^fano[1]^fano[2])]
 ids=[next(i for i in range(len(V),len(V)+18) if L[i]==a) for a in words]
 if S:
  base=S[0];x=list(base)
  for i,cs in enumerate(V):
   for _ in cs:x.extend(response[(base[i],base[i])][0][:18])
  assert len(x)==n and valid(C,x)
  selected=sum(x)
 else:
  assert all(not valid(clauses(V),[int(i in q) for i in range(len(V))]) for q in itertools.combinations(range(len(V)),len(V)//3))
  selected=None
 print(name,source(W),'base',source(V),'base covers',len(S),'h',h,'zero labels',L.count(0),'Fano IDs',ids,'selected',selected)
count=0
for colors in itertools.permutations(range(4)):
 for tri in itertools.combinations(range(4),3):
  es=list(itertools.combinations(tri,2));tags=[colors[u]^colors[v] for u,v in es]
  assert sorted(tags)==[1,2,3]
  for a in (1,2,3):assert sum(1-((t&a).bit_count()%2) for t in tags)==1;count+=1
print('four-color triangle checks',count)
R=random.Random(4104)
def theta(L):
 groups={l:[i for i,x in enumerate(L) if x==l] for l in sorted(set(L))}
 assert len(groups)==3 and 0 not in groups
 G=nx.Graph();G.add_nodes_from([0,1]);nxt=2
 for ids in groups.values():
  assert len(ids)>=2
  u=0
  for j,i in enumerate(ids):
   v=1 if j==len(ids)-1 else nxt
   if v==nxt:nxt+=1
   G.add_edge(u,v,i=i);u=v
 return G
def tjoin(G,offset,w):
 T=set()
 for u,v,d in G.edges(data=True):
  d['weight']=w[d['i']]
  if offset[d['i']]:T.symmetric_difference_update([u,v])
 K=nx.Graph();K.add_nodes_from(T);paths={}
 for u,v in itertools.combinations(sorted(T),2):
  dist,path=nx.single_source_dijkstra(G,u,v,weight='weight');K.add_edge(u,v,weight=dist);paths[u,v]=path
 matching=nx.min_weight_matching(K,weight='weight');assert len(matching)*2==len(T)
 X=set()
 for a,b in matching:
  p=paths[tuple(sorted((a,b)))];X.symmetric_difference_update(G[u][v]['i'] for u,v in zip(p,p[1:]))
 return sum(w[i] for i in X),[int(i in X) for i in range(len(offset))]
trials=0
for n in [6,12,24,48,96]:
 V=[sorted([(i-1)%n,i,(i+1)%n]) for i in range(n)];C=clauses(V);L,h=parity_chart(C,n);assert h==2;G=theta(L)
 assert G.number_of_edges()-G.number_of_nodes()+1==h
 for z in (1,2):
  assert all(sum((L[d['i']]&z).bit_count()%2 for _,_,d in G.edges(u,data=True))%2==0 for u in G)
 for j in range(21):
  offset=[1]*n if j==0 else [R.randrange(2) for _ in V];w=[1]*n if j==0 else [R.randrange(1,11) for _ in V]
  cost,x=tjoin(G,offset,w)
  words=[[o^((l&z).bit_count()%2) for o,l in zip(offset,L)] for z in range(4)]
  assert x in words and cost==min(sum(a*b for a,b in zip(w,y)) for y in words)
  if j==0:assert cost==n//3 and valid(C,x)
  trials+=1
print('theta matching comparisons',trials)
