import itertools as it, collections as co, hashlib, json, random
import networkx as nx

# Active signature: empty, or one input and one output. A rectangle is a
# single matching-safe alternative. Test switching independently of cover DP.
I=range(3); J=range(3,6)
rects=[]
for a in range(1,8):
 for b in range(1,8):
  rects.append(sum(1<<(3*i+j) for i in I for j in I if a>>i&1 and b>>j&1))

def cover_rank(mask, allowed=rects):
 dp={0:0}
 for s in range(1,512):
  if s&~mask: continue
  dp[s]=min((1+dp[s&~r] for r in allowed if r&s and not r&~mask), default=99)
 return dp[mask]

def pairs(mask): return [(i,j) for i in I for j in J if mask>>(3*i+j-3)&1]

def rectangular(mask):
 p=pairs(mask); return len(p)==len({i for i,j in p})*len({j for i,j in p})

def planar_groups(mask, order):
 p=pairs(mask); a={i for i,j in p}; b={j for i,j in p}; z=[int(x in b) for x in order if x in a|b]
 return not z or sum(x!=y for x,y in zip(z,z[1:]+z[:1]))<=2

def noncrossing(pairing,order):
 a,b=sorted(order.index(x) for x in pairing[0]); c,d=sorted(order.index(x) for x in pairing[1]); return not (a<c<b<d or c<a<d<b)

def switching(mask,order=None):
 fam={frozenset()}|{frozenset(p) for p in pairs(mask)}
 for s,t in it.combinations(fam,2):
  d=sorted(s^t)
  if len(d)!=4: continue
  a,b,c,e=d
  pp=[((a,b),(c,e)),((a,c),(b,e)),((a,e),(b,c))]
  if not any((order is None or noncrossing(q,order)) and all(s^frozenset(p) in fam and t^frozenset(p) in fam for p in q) for q in pp):return False
 return True

def gadget(mask):
 p=pairs(mask); a={i for i,j in p}; b={j for i,j in p}; g=nx.Graph(); g.add_edge(12,13)
 for t in range(6):
  g.add_edge(t,t+6)
  if t in a:g.add_edge(t+6,12)
  if t in b:g.add_edge(t+6,13)
 return g

def signature(g):
 out=set()
 for s in range(64):
  h=g.copy();h.remove_nodes_from(t for t in range(6) if s>>t&1)
  m=nx.max_weight_matching(h,maxcardinality=True)
  if len(m)*2==len(h): out.add(s)
 return out

rank=co.Counter(); planar_rank=co.Counter(); one=0; checks=0; gadget_checks=0
orders=[(0,1,2,3,4,5),(0,3,1,4,2,5)]
for m in range(1,512):
 rank[cover_rank(m)]+=1
 assert switching(m)==rectangular(m)
 for order in orders:
  assert switching(m,order)==(rectangular(m) and planar_groups(m,order));checks+=1
 if rectangular(m):
  one+=1; assert signature(gadget(m))=={0}|{(1<<i)|(1<<j) for i,j in pairs(m)};gadget_checks+=64
 a=[r for r in rects if planar_groups(r,orders[1])];planar_rank[cover_rank(m,a)]+=1

# Source variables and clauses are explicit original graph IDs. Canonical bytes:
# compact JSON array of [variable ID, sorted clause IDs], lexicographically sorted.
def source(g):
 assert nx.is_connected(g) and nx.is_bipartite(g) and nx.check_planarity(g)[0] and all(d==3 for _,d in g.degree())
 x=sorted(v for v in g if v[2]==0);c=sorted(v for v in g if v[2]==1)
 assert len(x)==len(c) and all(u[2]!=v[2] for u,v in g.edges())
 adj={v:frozenset(g[v]) for v in x}
 raw=json.dumps([[v,sorted(adj[v])] for v in x],separators=(',',':')).encode()
 return x,c,adj,dict(n=len(x),N=8*len(raw),sha256=hashlib.sha256(raw).hexdigest())

def prism(n,t=0):
 # IDs (tile, column, bipartition); row = bipartition xor column parity
 g=nx.Graph()
 for i in range(n):
  for k in range(2):
   g.add_edge((t,i,k),(t,(i+1)%n,1-k));g.add_edge((t,i,k),(t,i,1-k))
 return g

def grid(r):
 g=nx.compose_all([prism(24,t) for t in range(r*r)])
 for i in range(r):
  for j in range(r):
   t=i*r+j
   for u,a,b in ((t+1,8,20), (t+r,14,2)):
    if (a==8 and j==r-1) or (a==14 and i==r-1):continue
    x,c=(t,a,0),(t,a+1,1);y,d=(u,b,0),(u,b+1,1)
    g.remove_edges_from([(x,c),(y,d)]);g.add_edges_from([(x,d),(y,c)])
 return g

def greedy(x,adj,rng):
 p=[];used=set(); x=list(x);rng.shuffle(x)
 for v in x:
  if not used&adj[v]:p.append(v);used|=adj[v]
 return p

def native_masks(x,adj,p):
 out=[]
 for v in p:
  rel=set()
  for u in x:
   if len(adj[u]&adj[v])==2:rel.add((next(iter(adj[v]-adj[u])),next(iter(adj[u]-adj[v]))))
  # Native missing-port function. No R may have two destinations per row.
  assert len({a for a,b in rel})==len(rel)
  out.append((v,rel))
 return out

def exact_cover(x,c,adj):
 # Independent finite exact tree. At each uncovered clause branch on every
 # candidate triple disjoint from prior choices. Return first witness or refutation.
 nodes=0; neigh={a:[v for v in x if a in adj[v]] for a in c}
 def rec(left):
  nonlocal nodes;nodes+=1
  if not left:return []
  a=min(left,key=lambda a:(sum(adj[v]<=left for v in neigh[a]),a))
  for v in neigh[a]:
   if adj[v]<=left:
    z=rec(left-adj[v])
    if z is not None:return [v]+z
  return None
 w=rec(frozenset(c));return w,nodes

def check(w,c,adj):return co.Counter(a for v in w for a in adj[v])==co.Counter(c)

def brute(x,c,adj):
 if len(x)%3:return None,0
 trials=0
 for w in it.combinations(x,len(x)//3):
  trials+=1
  if check(w,c,adj):return list(w),trials
 return None,trials

rng=random.Random(41130); records=[]; first=None
for g in [prism(n) for n in (6,12,18,24,48,96)]+[grid(r) for r in (2,3,4,5)]:
 x,c,adj,rec=source(g);w=[v for v in x if v[1]%3==(v[0]%2)];assert check(w,c,adj)
 hist=co.Counter();owners=0
 for _ in range(10):
  p=greedy(x,adj,rng)
  for v,R in native_masks(x,adj,p):
   owners+=1;hist[len({b for a,b in R})]+=1
   if first is None and len({b for a,b in R})>1:
    first={'source':rec,'packing':p,'owner':v,'owner_clauses':sorted(adj[v]),'R':sorted(R),'replacements':[(u,sorted(adj[u])) for u in x if len(adj[u]&adj[v])==2],'witness':w}
 rec.update(verified_sat=True,owners=owners,minimum_matching_alternatives=dict(sorted(hist.items())));records.append(rec)
# Search for genuine divisible-by-three UNSAT sources and verify independently.
unsat=[];attempts=0
for n in (12,18):
 g=prism(n);seen=set()
 for k in range(500):
  attempts+=1
  es=[(u,v) if u[2]==0 else (v,u) for u,v in g.edges()]
  (a,b),(c,d)=rng.sample(es,2)
  if len({a,b,c,d})<4 or g.has_edge(a,d) or g.has_edge(c,b):continue
  h=g.copy();h.remove_edges_from([(a,b),(c,d)]);h.add_edges_from([(a,d),(c,b)])
  if not nx.is_connected(h) or not nx.check_planarity(h)[0]:continue
  g=h;x,c,adj,rec=source(g)
  if rec['sha256'] in seen:continue
  seen.add(rec['sha256']);w,nn=exact_cover(x,c,adj)
  if w is not None:assert check(w,c,adj);continue
  w2,bt=brute(x,c,adj);assert w2 is None
  rec.update(tree_nodes=nn,brute_trials=bt,source=[[v,sorted(adj[v])] for v in x]);unsat.append(rec);break
print(json.dumps(dict(mask_rank=dict(rank),alternating_planar_rank=dict(planar_rank),rectangle_count=one,switching_checks=checks+511,gadget_boundary_checks=gadget_checks,native=records,example=first,unsat_search_attempts=attempts,unsat=unsat),sort_keys=True,indent=2))
