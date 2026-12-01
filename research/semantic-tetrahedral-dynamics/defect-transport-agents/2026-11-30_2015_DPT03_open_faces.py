import networkx as nx,itertools as it,random,collections,hashlib,json
from pathlib import Path
R=random.Random(9137)
manifest=json.loads(Path('/tmp/dpt03_native.json').read_text())
def faces(E):
 seen=set();return [E.traverse_face(a,b,seen) for a,b in E.edges if (a,b) not in seen]
sources={}
for m in (6,12,18,24):
 G=nx.circular_ladder_graph(m);X={v for v,c in nx.bipartite.color(G).items() if c==0}
 for trial in range(30):
  if trial:
   for _ in range(30):
    a,b=R.sample(sorted(G.edges),2);u,v=a if a[0] in X else a[::-1];s,t=b if b[0] in X else b[::-1]
    if len({u,v,s,t})!=4 or G.has_edge(u,t) or G.has_edge(s,v):continue
    H=G.copy();H.remove_edges_from([a,b]);H.add_edges_from([(u,t),(s,v)])
    if nx.is_connected(H) and nx.check_planarity(H)[0]:G=H;break
  data={'X':sorted(X),'edges':sorted(map(sorted,G.edges))};raw=json.dumps(data,separators=(',',':')).encode();sid=hashlib.sha256(raw).hexdigest();sources.setdefault(sid,(G.copy(),X.copy()))
assert len(sources)==len(set(x[1] for x in manifest['source_ids']))

def chart(G,X,cut,order):
 C=sorted(set(G)-X); V=set(X); E=nx.check_planarity(G)[1];data=E.get_data();dummy={}
 for a,b in cut:
  x,c=(a,b) if a in X else (b,a)
  d=max(G)+1+order.index(c);dummy[c]=d;V.add(d);data[x].remove(c);data[c][data[c].index(x)]=d;data[d]=[c]
 P=nx.PlanarEmbedding();P.set_data(data);P.check_structure()
 B=[tuple(data[c]) for c in C];W=[];edges=[];Cidx={c:i for i,c in enumerate(C)}
 for f in faces(P):
  W.append(tuple(v for v in f if v in V));j=len(B)+len(W)-1
  for k,c in enumerate(f):
   if c in Cidx:edges.append((Cidx[c],j,f[k-1],f[(k+1)%len(f)]))
 assert len(W)==len(C)
 assert all(len(b)==3 and len(set(b))==3 for b in B)
 assert all(len(w)>=2 and all(a!=b for a,b in zip(w,w[1:]+w[:1])) for w in W)
 Ecurv=sum(len(w)//2-1 for w in W);L=sum(len(w) for w in W if len(w)>3);assert L<=5*Ecurv
 return B,W,edges,dummy,Ecurv

def replay_face(B,W,edges,order,dummy,E):
 F=B+W;k=len(B);A=[set() for _ in F]
 for i,j,u,v in edges:A[i].add(j);A[j].add(i)
 bfs=[0];seen={0}
 for i in bfs:
  for j in sorted(A[i]):
   if j not in seen:seen.add(j);bfs.append(j)
 assert len(bfs)==len(F)
 longvars=sorted(set(v for w in W if len(w)>3 for v in w));out={};visits=0;trials=0
 def walk(pos,a,budget):
  nonlocal visits
  visits+=1
  if budget<0:return
  if pos==len(bfs):
   if budget:return
   assert all(sum(a[v] for v in c)==1 for c in B)
   mask=sum((a[dummy[v]] if v in dummy else 1-a[v])<<i for i,v in enumerate(order));out[mask]=dict(a);return
  i=bfs[pos];f=F[i];unknown=list(dict.fromkeys(v for v in f if v not in a));base=sum(a[v] for v in f if v in a)
  if pos>0:assert len(unknown)<=1
  if i>=k and len(f)>3:
   assert not unknown
   if any(a[u] and a[v] for u,v in zip(f,f[1:]+f[:1])):return
   walk(pos+1,a,budget-(len(f)//2-base));return
  occupancies=(1,) if i<k else (0,1)
  for occupancy in occupancies:
   if occupancy-base<0 or occupancy-base>len(unknown):continue
   for selected in it.combinations(unknown,occupancy-base):
    s=set(selected);new=dict(a);new.update((v,int(v in s)) for v in unknown)
    if sum(new[v] for v in f)!=occupancy:continue
    walk(pos+1,new,budget-(1-occupancy if i>=k else 0))
 for bits in it.product((0,1),repeat=len(longvars)):
  trials+=1;walk(0,dict(zip(longvars,bits)),E)
 return out,visits,trials
hist=collections.Counter();checks=0;witnesses=0;solved=0;solved_empty=0;visits=0;trials=0;decline=0;solvedhist=collections.Counter()
for sid,cut,order,support,lifts in manifest['records']:
 G,X=sources[sid];B,W,edges,dummy,E=chart(G,X,cut,order);hist[E]+=1;X=sorted(X)
 for mask,b in lifts:
  a={v:b>>i&1 for i,v in enumerate(X)};a.update((d,mask>>order.index(c)&1) for c,d in dummy.items())
  assert all(sum(a[v] for v in f)==1 for f in B)
  assert all((1-a[v])==(mask>>i&1) for i,v in enumerate(order) if v not in dummy)
  assert sum(sum(a[v] for v in w) for w in W)==len(B)
  assert sum(len(w)//2-sum(a[v] for v in w) for w in W)==E
  witnesses+=1
 checks+=1
 if E>2:decline+=1;continue
 s,n,t=replay_face(B,W,edges,order,dummy,E);visits+=n;trials+=t;assert set(s)==set(support);solved+=1;solved_empty+=not s;solvedhist[E]+=1
print(dict(checks=checks,witnesses=witnesses,hist=dict(hist),solved=solved,solved_empty=solved_empty,solvedhist=dict(solvedhist),decline=decline,visits=visits,long_trials=trials))
