"""ERT08: native tagged support reduction; Python 3 + NetworkX.
Replays DGC07 seed, explicit gluing, sparse tags and both witness directions.
All tags are extra inputs, not original native constraints.
"""
import itertools, collections, hashlib, json
import networkx as nx
S=[11,10,21,15,7,6,5,4,87,37,1,0,101,100,99,3,20,96,47,46,16,2,43,42,71,51,38,104,103,66,41,40,39,62,44,36,35,9,26,32,31,30,23,22,34,68,19,18,77,76,63,25,73,72,65,64,75,69,61,60,59,58,33,50,55,54,29,82,45,57,74,24,53,52,70,56,49,48,107,106,93,97,67,102,95,94,105,8,91,90,89,88,98,80,85,84,17,81,92,14,13,12,83,28,27,86,79,78]
R=[11,10,21,15,7,6,5,4,81,31,1,0,95,94,93,3,20,90,41,40,16,2,37,36,65,45,32,98,97,60,124,9,26,121,120,125,23,22,136,62,19,18,71,70,57,25,67,66,59,58,69,63,157,54,53,154,164,44,49,48,29,76,39,51,68,24,47,46,64,50,43,42,101,100,87,91,61,96,89,88,99,8,85,84,83,82,92,74,79,78,17,75,86,14,13,12,77,28,27,80,73,72,113,112,123,117,109,108,107,106,183,139,103,102,197,196,195,105,122,192,34,33,118,104,30,35,167,147,140,200,199,162,143,142,141,158,38,138,137,111,128,134,133,132,173,172,159,127,169,168,161,160,171,165,55,156,155,52,135,146,151,150,131,178,56,153,170,126,149,148,166,152,145,144,203,202,189,193,163,198,191,190,201,110,187,186,185,184,194,176,181,180,119,177,188,116,115,114,179,130,129,182,175,174]
def rot(d,i):return d//6*6+(d+i)%6
def chart(p):
 h=len(p)//6;assert all(p[p[d]]==d and p[d]//6!=d//6 for d in range(len(p)))
 f=[-1]*len(p);m=0
 for d in range(len(p)):
  if f[d]>=0:continue
  a=d
  while f[a]<0:f[a]=m;a=rot(p[a],1)
  assert a==d;m+=1
 assert m==2*h+2
 D=nx.Graph();D.add_nodes_from(range(m));D.add_edges_from((f[d],f[p[d]]) for d in range(len(p)));col=nx.bipartite.color(D)
 J=nx.Graph();J.add_nodes_from(range(m));J.add_edges_from((f[d],f[rot(d,3)]) for d in range(len(p)))
 q=[None]*m
 for i,cc in enumerate(sorted(map(sorted,nx.connected_components(J)))):
  for v in cc:q[v]=i
 w=collections.Counter(tuple(sorted((q[f[d]],q[f[p[d]]]))) for d in range(len(p)) if d<p[d]);Q=nx.Graph();Q.add_nodes_from(set(q));Q.add_weighted_edges_from((a,b,c) for (a,b),c in w.items() if a!=b)
 vs=[d for d in range(len(p)) if col[f[d]]==0];cs=[d for d in range(len(p)) if col[f[d]]==1];vi={d:i for i,d in enumerate(vs)}
 cl=[sorted([vi[rot(d,-1)],vi[rot(d,1)],vi[p[d]]]) for d in cs];n=len(cl);G=nx.Graph();G.add_nodes_from(range(2*n));G.add_edges_from((x,n+c) for c,row in enumerate(cl) for x in row)
 assert n==len(vs)==3*h and all(len(set(row))==3 for row in cl) and all(d==3 for _,d in G.degree()) and nx.is_connected(G) and nx.check_planarity(G)[0]
 corners=[[q[f[6*v+i]] for i in range(3)] for v in range(h)]
 return cl,vs,corners,Q,w,f,col,q,G
def glue(p,q,u,v,s):
 off=len(p);r=p+[x+off for x in q];dead=set(range(6*u,6*u+6))|set(range(off+6*v,off+6*v+6))
 for i in range(6):
  a=p[6*u+i];b=off+q[6*v+(s-i)%6];r[a]=b;r[b]=a
 keep=[i for i in range(len(r)) if i not in dead];idx={x:i for i,x in enumerate(keep)}
 return [idx[r[i]] for i in keep]
def family(k):
 p=S[:];u=1
 for i in range(1,k):
  old=len(p)//6;p=glue(p,S,u,0,2);u=old-1
 return p
def valid(z,co):return all(len({z[i] for i in c})>1 for c in co)
def evalbit(mask,z):return (mask&z).bit_count()%2
def compile_tag(cl_in):
 k=len(cl_in);p=family(k);cl,vs,co,Q,w,f,col,q,G=chart(p)
 for A in itertools.combinations(Q,3):
  if not all(Q.has_edge(i,j) for i,j in itertools.combinations(A,2)):continue
  H=Q.copy();H.remove_nodes_from(A);cc=sorted(map(sorted,nx.connected_components(H)))
  if len(cc)!=k or any(len(c)!=3 for c in cc):continue
  if not any(set(c)==set(A) for c in co):continue
  for root in A:
   fixed={i:int(i!=root) for i in A};local=[]
   for C in cc:
    constraints=[c for c in co if set(c)&set(C)];assert all(set(c)<=set(A)|set(C) for c in constraints)
    dom=[t for t in range(8) if valid({**fixed,**{v:t>>j&1 for j,v in enumerate(C)}},constraints)]
    if len(dom)!=4 or dom[0]^dom[1]^dom[2]^dom[3]==0:break
    local.append(dom)
   if len(local)==k:break
  else:continue
  break
 else:raise AssertionError('no center')
 adj=nx.Graph();adj.add_nodes_from(Q)
 for j,d in enumerate(vs):
  a,b=q[f[d]],q[f[p[d]]]
  if a!=b:adj.add_edge(a,b,idx=j)
 expr={root:(0,0)}
 for a,b in nx.bfs_edges(adj,root): 
  m,c=expr[a];expr[b]=(m^(1<<adj[a][b]['idx']),c^1)
 assert len(expr)==len(Q)
 def xor(a,b):return a[0]^b[0],a[1]^b[1]
 rows=[];flags=[]
 for v in A:
  if v!=root:rows.append((expr[v][0],expr[v][1]^1))
 for C,dom in zip(cc,local):
  ff=[]
  for j in range(3):
   truth=[int(i==j+1) for i in range(4)]
   a,b=next((a,b) for a in range(8) for b in range(2) if [evalbit(a,t)^b for t in dom]==truth)
   term=(0,b)
   for l,v in enumerate(C):
    if a>>l&1:term=xor(term,expr[v])
   ff.append(term)
  flags.append(ff);term=xor(xor(ff[0],ff[1]),ff[2]);rows.append((term[0],term[1]^1))
 occ={}
 for i,row in enumerate(cl_in):
  for j,v in enumerate(row):
   if v in occ:
    a,b=xor(flags[i][j],occ[v]);rows.append((a,b))
   else:occ[v]=flags[i][j]
 def lift(assign):
  z=dict(fixed)
  for row,C,dom in zip(cl_in,cc,local):
   fbits=[assign[v] for v in row];assert sum(fbits)==1
   t=dom[1+fbits.index(1)];z.update({v:t>>j&1 for j,v in enumerate(C)})
  assert valid(z,co)
  x=sum((1^z[q[f[d]]]^z[q[f[p[d]]]])<<i for i,d in enumerate(vs));assert all(sum(x>>i&1 for i in r)==1 for r in cl);assert all(evalbit(a,x)==b for a,b in rows)
  return x
 def decode(x):
  assert all(sum(x>>i&1 for i in r)==1 for r in cl) and all(evalbit(a,x)==b for a,b in rows)
  out={v:evalbit(a,x)^b for v,(a,b) in occ.items()};assert all(sum(out[v] for v in r)==1 for r in cl_in);return out
 def untagged_lift():
  z=dict(fixed)
  for C,dom in zip(cc,local):z.update({v:dom[0]>>j&1 for j,v in enumerate(C)})
  x=sum((1^z[q[f[d]]]^z[q[f[p[d]]]])<<i for i,d in enumerate(vs));assert all(sum(x>>i&1 for i in r)==1 for r in cl);return x
 z=dict(fixed)
 for C,dom in zip(cc,local):
  t=dom[1]^dom[2]^dom[3];z.update({v:t>>j&1 for j,v in enumerate(C)})
 x=sum((1^z[q[f[d]]]^z[q[f[p[d]]]])<<i for i,d in enumerate(vs));assert all(evalbit(a,x)==b for a,b in rows)
 for C,dom in zip(cc,local):assert len(dom)==4 and (dom[0]^dom[1]^dom[2]^dom[3])!=0
 return cl,rows,lift,decode,untagged_lift,local
def reference(cl):
 n=max(max(r) for r in cl)+1;out=[];nodes=0
 def rec(a):
  nonlocal nodes;nodes+=1
  for r in cl:
   v=[a.get(i) for i in r];s=v.count(1);u=v.count(None)
   if s>1 or (s==0 and u==0):return
  if len(a)==n:out.append(a.copy());return
  j=next(i for i in range(n) if i not in a)
  for b in (0,1):a[j]=b;rec(a)
  del a[j]
 rec({});return out,nodes
def exactcover(cl):
 n=len(cl);cov=[0]*n;full=(1<<n)-1;out=[];nodes=0
 for c,r in enumerate(cl):
  for v in r:cov[v]|=1<<c
 def rec(m,x):
  nonlocal nodes;nodes+=1
  if m==full:out.append(x);return
  cand=min(([v for v in cl[c] if not cov[v]&m] for c in range(n) if not m>>c&1),key=len)
  for v in cand:rec(m|cov[v],x|1<<v)
 rec(0,0);return out,nodes
def test():
 P=[35,34,15,25,31,30,17,16,33,21,13,12,11,10,26,2,7,6,29,28,27,9,32,24,23,3,14,20,19,18,5,4,22,8,1,0]
 U=[28,27,31,15,8,30,17,16,4,14,13,12,11,10,9,3,7,6,29,35,34,33,25,24,23,22,32,1,0,18,5,2,26,21,20,19]
 for p in [S,R]:
  cl,vs,co,Q,w,f,col,q,G=chart(p);ref,nodes=exactcover(cl);out=set()
  for z in itertools.product([0,1],repeat=len(Q)):
   if valid(z,co):out.add(sum((1^z[q[f[d]]]^z[q[f[p[d]]]])<<i for i,d in enumerate(vs)))
  assert out==set(ref)
  print('verified native',len(cl),len(ref),nodes,hashlib.sha256(json.dumps(cl,separators=(',',':')).encode()).hexdigest())
 cl,vs,co,Q,w,f,col,q,G=chart(S)
 for v in [0,1]:
  J=nx.Graph();J.add_nodes_from(set(f));J.add_edges_from((f[6*u+i],f[6*u+i+3]) for u in range(18) if u!=v for i in range(3))
  print('socket',v,[nx.shortest_path(J,f[6*v+i],f[6*v+i+3]) for i in range(3)])
 for tag,clauses in [('smallSAT',[[0,1,2]]),('smallUNSAT',[[0,1,2],[0,1,3],[0,2,3],[1,2,3]]),('nativeSAT',chart(P)[0]),('nativeUNSAT',chart(U)[0])]:
  cl,rows,lift,decode,untagged,dom=compile_tag(clauses);untagged()
  if tag.startswith('native'):
   masks,nodes=exactcover(clauses);models=[{v:x>>v&1 for v in range(len(clauses))} for x in masks]
  else:models,nodes=reference(clauses)
  for a in models:assert decode(lift(a))==a
  if len(clauses)<=4:
   check=set()
   for t in itertools.product(range(3),repeat=len(clauses)):
    a={};ok=True
    for r,c in zip(clauses,t):
     for j,v in enumerate(r):
      b=int(j==c)
      if v in a and a[v]!=b:ok=False
      a[v]=b
    if ok:check.add(tuple(sorted(a.items())))
   assert check=={tuple(sorted(a.items())) for a in models}
  obj={'clauses':cl,'tags':[[a,b] for a,b in rows]};data=json.dumps(obj,separators=(',',':')).encode()
  print(tag,'n',len(cl),'tagrows',len(rows),'maxrow',max(a.bit_count() for a,b in rows),'models',len(models),'refnodes',nodes,'N',8*len(data),'sha',hashlib.sha256(data).hexdigest(),'localdomain',dom[0])
if __name__=='__main__':test()
