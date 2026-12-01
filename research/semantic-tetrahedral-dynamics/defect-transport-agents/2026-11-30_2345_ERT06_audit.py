import hashlib,itertools as I,json,random,networkx as nx
A=[[3,5,17],[7,10,14],[3,5,13],[3,11,13],[0,19,20],[4,18,21],[6,7,9],[4,18,20],[4,9,21],[0,1,2],[1,2,15],[11,12,17],[0,1,6],[12,14,17],[2,5,8],[6,15,16],[8,9,13],[7,10,16],[11,12,14],[18,19,20],[8,19,21],[10,15,16]]
B0=[[0,1,3],[0,1,2],[1,2,3],[0,2,3]]
B1=[[7,8,9],[0,1,3],[0,1,2],[1,3,4],[0,3,5],[4,5,6],[2,5,6],[2,7,8],[6,7,9],[4,8,9]]

def graph(V):
 n=len(V);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((i,n+j) for i,cs in enumerate(V) for j in cs);return G

def native(V):
 G=graph(V);assert all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0] and nx.is_bipartite(G);return nx.edge_connectivity(G)

def sha(V):
 s=json.dumps(V,separators=(',',':')).encode();return len(s)*8,hashlib.sha256(s).hexdigest()

def covers(V,removed_var=-1,removed_clause=-1,incoming=()):
 # Independent exact-cover branching, no parity chart.
 n=len(V);full=((1<<n)-1)&~(1<<removed_clause) if removed_clause>=0 else (1<<n)-1
 masks={i:sum(1<<j for j in t if j!=removed_clause) for i,t in enumerate(V) if i!=removed_var}; nodes=0;result=[]
 def rec(used,w):
  nonlocal nodes;nodes+=1
  if used==full:result.append(w);return
  opts=min(([i for i,m in masks.items() if m>>j&1 and not m&used] for j in range(n) if full>>j&1 and not used>>j&1),key=len)
  for i in opts:rec(used|masks[i],w|1<<i)
 rec(sum(1<<j for j in incoming),0)
 return sorted(result),nodes

def region(V,a,c):
 out=sorted(i for i,t in enumerate(V) if i!=a and c in t);inc=sorted(set(V[a])-{c});assert len(out)==len(inc)==2
 F={};nodes=0
 for u in range(4):
  W,k=covers(V,a,c,[j for i,j in enumerate(inc) if u>>i&1]);nodes+=k
  for w in W:
   for j in range(len(V)):
    if j!=c:assert sum(w>>i&1 for i,t in enumerate(V) if j in t)+sum(int(u>>l&1) for l,z in enumerate(inc) if j==z)==1
   b=4*u+sum((1-(w>>v&1))<<i for i,v in enumerate(out));assert b.bit_count()==2
   F.setdefault(b,[]).append(w)
 return out,inc,{b:sorted(w) for b,w in F.items()},nodes

def glue(A,a,c,B,b,d,s1,s2):
 av=[i for i in range(len(A)) if i!=a];ac=[i for i in range(len(A)) if i!=c];bv=[i for i in range(len(B)) if i!=b];bc=[i for i in range(len(B)) if i!=d]
 ia={j:i for i,j in enumerate(ac)};ib={j:i+len(ac) for i,j in enumerate(bc)}
 ao,ai,_,_=region(A,a,c);bo,bi,_,_=region(B,b,d); ai0=ai[:];bi0=bi[:]
 if s1:bi.reverse()
 if s2:ai.reverse()
 am=dict(zip(ao,bi));bm=dict(zip(bo,ai))
 V=[[ia[j] for j in A[i] if j!=c]+([ib[am[i]]] if i in am else []) for i in av]+[[ib[j] for j in B[i] if j!=d]+([ia[bm[i]]] if i in bm else []) for i in bv]
 idx=[2+bi0.index(am[v]) for v in ao]+[bo.index(next(v for v,j in bm.items() if j==q)) for q in ai0]
 return [sorted(t) for t in V],idx,av,bv

def packing(V,P):
 occ=[sum(c in V[i] for i in P) for c in range(len(V))];assert max(occ)<=1;return occ.count(0)

def exchanges(V,a,c,b,d,w,v):
 n=len(V);out,inc,_,_=region(V,a,c);G=nx.Graph()
 for i in range(n):
  if i!=a and ((w^v)>>i&1):
   G.add_node(('x',i))
   for j in V[i]:
    if j!=c:G.add_edge(('x',i),('c',j))
    else:G.add_edge(('x',i),('port',out.index(i)))
 for j,k in enumerate(inc):
  if (b^d)>>(j+2)&1:G.add_edge(('c',k),('port',j+2))
 return sorted(sorted(i for t,i in C if t=='port') for C in nx.connected_components(G))

def sampler_audit():
 R=random.Random(202612012342);tot=[0,0,0]
 for _ in range(360):
  h=R.randrange(3,12);k=R.randrange(1,4);edges=[(i,j) for i,j in I.permutations(range(h),2) if R.random()<.09];conf=[(i,j) for i,j in I.combinations(range(h),2) if R.random()<.12];units=[i for i in range(h) if R.random()<.06]
  def ok(x):return all(not(x>>i&1) or x>>j&1 for i,j in edges) and all(not(x>>i&1 and x>>j&1) for i,j in conf) and all(not(x>>i&1) for i in units)
  cl=[1<<i for i in range(h)]
  for _ in range(h):
   for i,j in edges:cl[i]|=cl[j]
  for i in range(h):assert all(not(cl[i]>>a&1) or cl[i]>>b&1 for a,b in edges)
  coeff=[(R.randrange(1<<k),m) for m in [0]+[1<<i for i in range(h)]+[(1<<i)|(1<<j) for i,j in I.combinations(range(h),2)]]
  def tag(x):
   t=0
   for a,m in coeff:
    if x&m==m:t^=a
   return t
  ref={tag(x) for x in range(1<<h) if ok(x)};sample={0}
  for r in range(1,min(h,2*k)+1):
   for ids in I.combinations(range(h),r):
    x=0
    for i in ids:x|=cl[i]
    sample.add(x)
  got={tag(x) for x in sample if ok(x)};assert got==ref
  tot[0]+=1;tot[1]+=1<<h;tot[2]+=len(sample)
 return tot

if __name__=='__main__':
 assert native(A)==3
 ao,ai,F,nodes=region(A,6,9);assert F=={5:[459825],3:[1084038],12:[2949889],10:[2650376]};print('A',sha(A),'mask',F,'nodes',nodes,'out/inc',ao,ai)
 assert F[5][0]^F[10][0]!=F[3][0]^F[12][0]
 print('pair XOR',F[5][0]^F[10][0],F[3][0]^F[12][0],'one-bit obstruction tag x1',[(b,(w[0]>>1)&1) for b,w in sorted(F.items())])
 for b in [3,5]:print('exchange components',b,b^15,exchanges(A,6,9,b,b^15,F[b][0],F[b^15][0]))
 for label,B,b,d,s1,s2,P in [('SAT',B0,0,0,0,0,[4,9,21,5,15,0,17,16]),('UNSAT',B1,4,5,0,1,[4,9,26,15,0,17,16,5,29])]:
  _,_,F2,n2=region(B,b,d);V,idx,av,bv=glue(A,6,9,B,b,d,s1,s2);conn=native(V);D=packing(V,P);ref,nref=covers(V);joins=[(x,y) for x in F for y in F2 if all(((x>>i)^(y>>j))&1 for i,j in enumerate(idx))]
  lifted=sorted(sum((w>>v&1)<<i for i,v in enumerate(av))+sum((z>>v&1)<<(i+len(av)) for i,v in enumerate(bv)) for x,y in joins for w in F[x] for z in F2[y]);assert lifted==ref;assert bool(ref)==(label=='SAT');assert D==(0 if ref else 3)
  print(label,'n',len(V),'N/hash',sha(V),'edgeconn',conn,'D',D,'partner mask',F2,'joins',joins,'exact covers',ref,'nodes',nref,'partner nodes',n2)
 print('degree2 sampler [cases, reference words, distinct candidate closure sets]',sampler_audit())
