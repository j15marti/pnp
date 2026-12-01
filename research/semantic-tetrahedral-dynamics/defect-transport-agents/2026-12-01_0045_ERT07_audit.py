"""ERT07: exact native source and face-quotient checks. Python 3 + networkx."""
import collections, hashlib, itertools, json
import networkx as nx
P=[35,34,15,25,31,30,17,16,33,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,5,4,22,8,1,0]
CAP=[9,8,15,14,45,55,17,16,1,0,43,42,47,46,3,2,7,6,29,28,27,26,25,54,33,22,21,20,19,18,41,40,39,24,37,36,35,34,52,32,31,30,11,10,51,4,13,12,58,57,56,44,38,59,23,5,50,49,48,53]
PACK=[48,38,26,3,32,34,21,54,18,46,8,43,61,11,17,65,57,51,14,0,29]
def rot(d,i):return d//6*6+(d+i)%6
def glue(p,q,u,v,s):
 off=len(p);r=p+[x+off for x in q];dead=set(range(6*u,6*u+6))|set(range(off+6*v,off+6*v+6))
 for i in range(6):
  a=p[6*u+i];b=off+q[6*v+(s-i)%6];r[a]=b;r[b]=a
 keep=[i for i in range(len(r)) if i not in dead];idx={x:i for i,x in enumerate(keep)}
 return [idx[r[i]] for i in keep]
def chart(p):
 h=len(p)//6;assert all(p[p[d]]==d and p[d]//6!=d//6 for d in range(len(p)))
 f=[-1]*len(p);m=0
 for d in range(len(p)):
  if f[d]>=0:continue
  a=d
  while f[a]<0:f[a]=m;a=rot(p[a],1)
  assert a==d;m+=1
 assert m==2*h+2
 D=nx.Graph();D.add_nodes_from(range(m));D.add_edges_from((f[d],f[p[d]]) for d in range(len(p)) if d<p[d]);col=nx.bipartite.color(D)
 J=nx.Graph();J.add_nodes_from(range(m));J.add_edges_from((f[d],f[rot(d,3)]) for d in range(len(p)))
 par=list(range(m))
 def root(x):
  while par[x]!=x:x=par[x]
  return x
 for v in range(h):
  for i in range(3):par[root(f[6*v+i])]=root(f[6*v+i+3])
 roots=sorted({root(i) for i in range(m)});ids={a:i for i,a in enumerate(roots)};q=[ids[root(i)] for i in range(m)]
 assert len(roots)==nx.number_connected_components(J)
 w=collections.Counter(tuple(sorted((q[f[d]],q[f[p[d]]]))) for d in range(len(p)) if d<p[d])
 Q=nx.Graph();Q.add_nodes_from(range(len(roots)));Q.add_weighted_edges_from((a,b,c) for (a,b),c in w.items() if a!=b)
 vs=[d for d in range(len(p)) if col[f[d]]==0];cs=[d for d in range(len(p)) if col[f[d]]==1];vi={d:i for i,d in enumerate(vs)}
 cl=[sorted([vi[rot(d,-1)],vi[rot(d,1)],vi[p[d]]]) for d in cs];n=len(cl)
 G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+c) for c,row in enumerate(cl) for x in row)
 assert n==len(vs)==3*h and all(len(set(row))==3 for row in cl) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
 corners=[[q[f[6*v+i]] for i in range(3)] for v in range(h)]
 return cl,vs,corners,Q,w,f,col,q,G
def reference(cl):
 n=len(cl);covers=[0]*n;full=(1<<n)-1;models=[];nodes=0
 for c,row in enumerate(cl):
  for x in row:covers[x]|=1<<c
 def rec(mask,chosen):
  nonlocal nodes;nodes+=1
  if mask==full:models.append(chosen);return
  cand=min(([x for x in cl[c] if not covers[x]&mask] for c in range(n) if not mask>>c&1),key=len)
  for x in cand:rec(mask|covers[x],chosen|1<<x)
 rec(0,0);return set(models),nodes
def modcut(Q,w,S):
 R=Q.copy();R.remove_nodes_from(S);a=nx.bipartite.color(R);best=None;calls=0
 for bits in itertools.product([0,1],repeat=len(S)):
  fixed=dict(zip(S,bits));D=nx.DiGraph();src=-1;snk=-2;D.add_nodes_from([src,snk,*R]);base=sum(c for (u,v),c in w.items() if u==v)
  for (u,v),c in w.items():
   if u==v:continue
   if u in fixed and v in fixed:base+=c*(fixed[u]==fixed[v])
   elif u in fixed or v in fixed:
    if v in fixed:u,v=v,u
    for bit in [0,1]:
     if fixed[u]==(a[v]^bit):
      x,y=(v,snk) if bit==0 else (src,v)
      D.add_edge(x,y,capacity=D.get_edge_data(x,y,{}).get('capacity',0)+c)
   else:
    assert a[u]!=a[v];D.add_edge(u,v,capacity=c);D.add_edge(v,u,capacity=c)
  value,(L,U)=nx.minimum_cut(D,src,snk);calls+=1
  spins={**fixed,**{v:a[v]^(v not in L) for v in R}}
  actual=sum(c for (u,v),c in w.items() if spins[u]==spins[v]);assert actual==base+value
  if best is None or actual<best[0]:best=(actual,spins)
 return *best,calls
def audit(p,packing=None):
 cl,vs,co,Q,w,f,c,q,G=chart(p);n=len(cl);ref,nodes=reference(cl);models=set();opt=10**9
 def lift(spins):
  y=[spins[q[i]]^c[i] for i in range(len(q))];x={d:y[f[d]]^y[f[p[d]]] for d in range(len(p))}
  return sum(x[d]<<i for i,d in enumerate(vs))
 for bits in itertools.product([0,1],repeat=len(Q)):
  cost=sum(v for (i,j),v in w.items() if bits[i]==bits[j]);opt=min(opt,cost)
  if cost==n//3:models.add(lift(bits))
 assert models==ref and all(all(sum(z>>i&1 for i in row)==1 for row in cl) for z in models)
 S=None;probes=0
 for k in range(4):
  for s in itertools.combinations(Q,k):
   probes+=1;R=Q.copy();R.remove_nodes_from(s)
   if nx.is_bipartite(R):S=s;break
  if S is not None:break
 assert S is not None
 cost,sp,calls=modcut(Q,w,S);assert cost==opt
 if cost==n//3:assert lift(sp) in ref
 if packing is not None:
  occ=[sum(i in packing for i in row) for row in cl];assert len(set(packing))==len(packing) and max(occ)<=1 and sum(occ)==n-3 and not ref
 blob=json.dumps(cl,separators=(',',':')).encode();print(json.dumps(dict(n=n,N=8*len(blob),sha=hashlib.sha256(blob).hexdigest(),q=len(Q),edges=Q.number_of_edges(),planar=nx.check_planarity(Q)[0],connectivity=nx.edge_connectivity(G),models=len(ref),reference_nodes=nodes,opt=opt,S=S,probes=probes,cuts=calls,witness=min(ref,default=None))))
 return co,Q
if __name__=='__main__':
 audit(P);a=glue(P,P,0,0,0);audit(a);z=glue(a,P,4,0,0);co,Q=audit(z)
 assert all(Q.has_edge(i,j) for i in [0,1,4] for j in [2,3,5])
 base=z
 for k in range(4,9):
  center=next(set(c) for c in co if len(set(c))==3 and all(Q.degree(v)==len(Q)-1 for v in c));u=next(i for i,c in enumerate(co) if set(c)==center);z=glue(z,P,u,0,0);co,Q=audit(z)
 audit(glue(base,CAP,8,3,0),PACK)
