# HQC07: reproducible pinned witness and finite tests. Python 3 + NetworkX.
def rot(d,k=1): return d//6*6+(d%6+k)%6
import networkx as nx,itertools,json,hashlib,collections
P=[23,22,47,13,19,18,43,42,21,88,33,37,84,3,46,105,93,85,5,4,89,8,1,0,35,106,45,55,31,30,29,28,38,10,79,24,68,11,32,54,59,58,7,6,50,26,14,2,77,76,44,67,73,72,39,27,75,63,41,40,71,70,69,57,74,66,65,51,36,62,61,60,53,52,64,56,49,48,107,34,87,97,103,102,12,17,98,80,9,20,101,100,99,16,104,96,95,81,86,92,91,90,83,82,94,15,25,78]
D=len(P);h=D//6
assert all(P[P[i]]==i and P[i]//6!=i//6 for i in range(D))
G=nx.Graph();G.add_nodes_from(range(D));G.add_edges_from((i,rot(i)) for i in range(D));G.add_edges_from((i,P[i]) for i in range(D));assert nx.is_connected(G) and nx.check_planarity(G)[0] and all(d==3 for i,d in G.degree())
col=nx.bipartite.color(G); V=sorted(i for i in G if col[i]==col[0]); C=sorted(set(G)-set(V));ix={v:i for i,v in enumerate(V)}; clauses=[sorted(ix[v] for v in G[c]) for c in C];n=len(V)
source=json.dumps(clauses,separators=(',',':')).encode(); print('N',8*len(source),'sha',hashlib.sha256(source).hexdigest(),'n',n,'h',h)
face=[-1]*D;f=0
for d in range(D):
 if face[d]>=0:continue
 j=d
 while face[j]<0:face[j]=f;j=rot(P[j])
 f+=1
assert f==2*h+2
par=list(range(f))
def root(i):
 while i!=par[i]:par[i]=par[par[i]];i=par[i]
 return i
for d in range(D):par[root(face[d])]=root(face[rot(d,3)])
roots=sorted({root(i) for i in range(f)});idx={r:i for i,r in enumerate(roots)};cls=[idx[root(face[d])] for d in range(D)]
weights=collections.Counter(tuple(sorted((cls[d],cls[P[d]]))) for d in range(D) if d<P[d]);print('weights',sorted(weights.items()));print('junction triples',[tuple(cls[d:d+3]) for d in range(0,D,6)])
assert all((i,j) in weights for i,j in itertools.combinations(range(1,6),2)); print('K5 direct verified')
hist=collections.Counter();lifts=set();minU=10**9
for z in itertools.product((0,1),repeat=len(roots)):
 U=sum(w for (a,b),w in weights.items() if z[a]==z[b]); b=sum(len({z[cls[d+i]] for i in range(3)})==1 for d in range(0,D,6));assert U==h+2*b;hist[U]+=1;minU=min(minU,U)
 x=tuple(int(z[cls[d]]==z[cls[P[d]]]) for d in V);sat=all(sum(x[v] for v in c)==1 for c in clauses);assert sat==(U==h)
 if sat:lifts.add(sum(bit<<i for i,bit in enumerate(x)))
cover=[0]*n
for c,vs in enumerate(clauses):
 for v in vs:cover[v]|=1<<c
ALL=(1<<n)-1;solutions=set();nodes=0
def rec(left,sol):
 global nodes
 nodes+=1
 if not left:solutions.add(sol);return
 choices=min(([v for v in clauses[c] if cover[v]&left==cover[v]] for c in range(n) if (left>>c)&1),key=len)
 for v in choices:rec(left^cover[v],sol|(1<<v))
rec(ALL,0)
assert solutions==lifts
print('minU',minU,'hist',dict(sorted(hist.items())),'solutions',len(solutions),'nodes',nodes,'lifts',sorted(lifts));print('clauses',source.decode());print('repeat triples',sum(len(set(cls[d:d+3]))<3 for d in range(0,D,6)))

# Verify lift of a tree decomposition; heuristic construction, not asymptotic guarantee.
L=nx.Graph(); L.add_nodes_from(range(f+h))
L.add_edges_from((face[d],face[P[d]]) for d in range(D) if face[d]!=face[P[d]])
L.add_edges_from((f+d//6,face[d]) for d in range(D))
assert nx.check_planarity(L)[0]
w,td=nx.algorithms.approximation.treewidth_min_fill_in(L)
qb={}
for B in td:
 expanded=set()
 for i in B:
  if i<f: expanded.add(i)
  else: expanded.update(L[i])
 qb[B]={idx[root(i)] for i in expanded}
assert all(any(i in B for B in qb.values()) for i in range(len(roots)))
assert all(any(a in B and b in B for B in qb.values()) for a,b in weights)
assert all(nx.is_connected(td.subgraph([B for B in td if i in qb[B]])) for i in range(len(roots)))
qw=max(map(len,qb.values()))-1
assert qw<=6*(w+1)-1
print('lift vertices',len(L),'decomposition width',w,'quotient decomposition width',qw)

# Virtual-input chain: square-root logical contraction does not shrink root reads.
import random
rng=random.Random(20261201)
for exponent in [2,4,8,16]:
 N=1<<exponent; sizes=[N]
 while sizes[-1]>2: sizes.append(1<<(sizes[-1].bit_length()-1)//2)
 bits=[rng.randrange(2) for _ in range(N)]
 def evaluate():
  reads=0
  def get(level,index):
   nonlocal reads
   if level==0:
    reads+=1; return bits[index]
   width=sizes[level-1]//sizes[level]; z=0
   for j in range(index*width,(index+1)*width): z^=get(level-1,j)
   return z
  result=get(len(sizes)-1,0)
  assert reads==N//2 and result==sum(bits[:N//2])%2
  return result,reads
 result,reads=evaluate()
 if N<=256:
  for i in range(N):
   bits[i]^=1; assert evaluate()[0]==(result^(i<N//2)); bits[i]^=1
 print('parity N',N,'depth',len(sizes)-1,'source probes',reads)
