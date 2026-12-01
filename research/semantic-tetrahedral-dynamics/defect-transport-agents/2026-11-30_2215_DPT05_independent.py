# Independent checker executed with Python 3 and NetworkX.
# ERT04 stores variable-indexed triples; first two controls intentionally use
# those same lists as clause-indexed triples (dual incidence instances).
import itertools,json,hashlib,networkx as nx
B=[[0,1,11],[0,1,7],[3,4,10],[2,3,4],[2,3,10],[7,8,9],[5,6,7],[2,6,8],[4,6,10],[5,8,9],[1,9,11],[0,5,11]]
H=[[5,6,14],[0,1,2],[1,2,9],[3,4,8],[3,5,12],[4,7,11],[0,10,15],[6,7,13],[2,8,9],[3,8,9],[7,10,17],[0,11,16],[4,12,13],[5,12,13],[1,14,15],[6,14,15],[10,16,17],[11,16,17]]
def transpose(C):return [[i for i,a in enumerate(C) if j in a] for j in range(len(C))]
def prism(n):return [[(i-1)%n,i,(i+1)%n] for i in range(n)]
def splice(A,B,i,j,pa,pb):
 n=len(A);C=[x[:] for x in A]+[[v+n for v in x] for x in B];C[i][pa],C[n+j][pb]=C[n+j][pb],C[i][pa];return C
def inflate(C,k):
 n=len(C);D=[x[:] for x in C];a,b,c=D[k];D[k]=[n,n+1,n+2];return D+[[n,n+1,a],[n+1,n+2,b],[n+2,n,c]]
def certify(C):
 n=len(C);G=nx.Graph();G.add_edges_from((x,n+c) for c,a in enumerate(C) for x in a);assert len(G)==2*n and nx.is_connected(G) and all(d==3 for _,d in G.degree) and nx.check_planarity(G)[0];b=json.dumps(C,separators=(',',':')).encode();return G,len(b)*8,hashlib.sha256(b).hexdigest()
def brute(C):
 n=len(C); masks=[sum(1<<i for i in c) for c in C];w=[];tests=0
 if n%3:return tests,w
 for q in itertools.combinations(range(n),n//3):
  tests+=1;m=sum(1<<i for i in q)
  if all((m&c).bit_count()==1 for c in masks):w.append(q)
 return tests,w
sources=[('B_transposed_convention',B),('H_transposed_convention',H),('cube',prism(4))]+[(f'prism{n}',prism(n)) for n in range(6,23,2)]
for i in range(12):
 a,b=6+2*(i%3),6+2*((i+1)%3);sources.append((f'splice{i}',splice(prism(a),prism(b),i%a,2*i%b,i%3,(i+1)%3)))
for i in range(6):sources.append((f'triangle{i}',inflate(prism(6+2*i),i)))
sources += [('ERT04_actual_B',transpose(B)),('ERT04_actual_H',transpose(H))]
small=[]
for name,C in sources:
 G,N,h=certify(C);tests,w=brute(C);small.append(dict(name=name,n=len(C),N=N,sha256=h,combinations=tests,count=len(w),witnesses=w))
large=[]
for k in [2,4,8,16,32]:
 C=prism(24)
 for i in range(1,k):C=splice(C,prism(24),24*(i-1)+12,0,0,0)
 G,N,h=certify(C);n=len(C);J=nx.Graph();J.add_nodes_from(range(n));V=[set(G[x]) for x in range(n)]
 for c in C:
  for a,b in itertools.combinations(c,2):
   if len(V[a]&V[b])==2:J.add_edge(a,b)
 x=[0]*n;paths=[]
 for s in nx.connected_components(J):
  e=[a for a in s if J.degree(a)==1];assert len(e)==2 and all(J.degree(a)<=2 for a in s);p=nx.shortest_path(J,e[0],e[1]);assert len(p)==len(s) and len(p)%3==0;paths.append(p)
  for i,a in enumerate(p):x[a]=int(i%3==1)
 assert all(sum(x[i] for i in c)==1 for c in C)
 large.append(dict(k=k,n=n,N=N,sha256=h,path_count=len(paths),witness_selected=[i for i,b in enumerate(x) if b]))
print(json.dumps(dict(small=small,large=large),indent=2))
