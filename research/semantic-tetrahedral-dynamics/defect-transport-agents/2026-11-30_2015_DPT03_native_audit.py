import networkx as nx,itertools as it,random,collections,hashlib,json,time
R=random.Random(9137)
def prism(m):
 G=nx.circular_ladder_graph(m);color=nx.bipartite.color(G);return G,{v for v in G if color[v]==0}
def faces(E):
 seen=set();return [E.traverse_face(a,b,seen) for a,b in E.edges if (a,b) not in seen]
def embedding(G):
 ok,E=nx.check_planarity(G);assert ok;return E
def actual_order(G,E,edges):
 data=E.get_data();stub={};i=0
 for a,b in edges:
  for v,u in [(a,b),(b,a)]:
   s=max(G)+1+i;i+=1;data[v][data[v].index(u)]=s;data[s]=[v];stub[s]=v
 H=nx.PlanarEmbedding();H.set_data(data);H.check_structure()
 for f in faces(H):
  if all(s in f for s in stub):return [stub[s] for s in f if s in stub]
 return None
def graphsig(G,X,edges,order,brute=False):
 H=G.copy();H.remove_edges_from(edges); C=sorted(set(G)-X); X=sorted(X);idx={v:i for i,v in enumerate(X)}
 cb={v:sum(1<<idx[u] for u in H[v]) for v in C}; co={v:[] for v in C}
 for i,v in enumerate(order):
  if v in co:co[v].append(i)
 intact=[cb[v] for v in C if not co[v]];allm=list(cb.values());conf=[0]*len(X)
 for m in allm:
  for i in range(len(X)):
   if m>>i&1:conf[i]|=m
 def search(chosen,avail):
  rem=[m&avail for m in intact if not m&chosen]
  if not rem:
   # remaining available vars may occur only in cut clauses. Enumerate compatible optional selections.
   if not avail:yield chosen;return
   p=avail&-avail; i=p.bit_length()-1
   yield from search(chosen,avail^p);yield from search(chosen|p,avail&~conf[i]&~p);return
  opts=min(rem,key=int.bit_count)
  while opts:
   p=opts&-opts;opts^=p;i=p.bit_length()-1
   yield from search(chosen|p,avail&~conf[i]&~p)
 support={};nodes=0
 for b in (range(1<<len(X)) if brute else search(0,(1<<len(X))-1)):
  nodes+=1
  if any((b&m).bit_count()!=1 for m in intact):continue
  if any((b&cb[v]).bit_count()>1 for v in C if co[v]):continue
  base=sum((1-((b>>idx[v])&1))<<i for i,v in enumerate(order) if v in idx)
  opts=[tuple(z for z in range(1<<len(co[v])) if z.bit_count()==1-(b&cb[v]).bit_count()) for v in C if co[v]]
  for zs in it.product(*opts):
   w=base
   for v,z in zip([v for v in C if co[v]],zs):
    for j,i in enumerate(co[v]):w|=((z>>j)&1)<<i
   support[w]=b
 return support,nodes

def paritysig(G,X,edges,order):
 H=G.copy();H.remove_edges_from(edges);X=sorted(X);C=sorted(set(G)-set(X));idx={v:i for i,v in enumerate(X)};n=len(X)
 inc=[(i,v) for i,v in enumerate(order) if v not in idx];pidx={i:n+j for j,(i,v) in enumerate(inc)};d=n+len(inc)
 rows=[sum(1<<idx[u] for u in H[v])+sum(1<<pidx[i] for i,u in inc if u==v) for v in C]
 A=[m|(1<<d) for m in rows];pivot=[];r=0
 for j in range(d):
  k=next((k for k in range(r,len(A)) if A[k]>>j&1),None)
  if k is None:continue
  A[r],A[k]=A[k],A[r]
  for k in range(len(A)):
   if k!=r and A[k]>>j&1:A[k]^=A[r]
  pivot.append(j);r+=1
 if any(a==1<<d for a in A):return {},0
 free=[j for j in range(d) if j not in pivot];out={}
 for a in range(1<<len(free)):
  w=sum(((a>>k)&1)<<j for k,j in enumerate(free))
  for j,row in zip(pivot,A):w|=(((row>>d)^((row&w).bit_count()))&1)<<j
  assert all((w&m).bit_count()%2==1 for m in rows)
  if any((w&m).bit_count()!=1 for m in rows):continue
  mask=sum((1-((w>>idx[v])&1) if v in idx else (w>>pidx[i])&1)<<i for i,v in enumerate(order))
  out[mask]=w&((1<<n)-1)
 return out,1<<len(free)

bad=[{3,6,9,12},{3,5,6,9,12},{3,6,9,10,12}]
hist=collections.Counter();sizes=collections.Counter();cross=[];graphs=0;checks=0;work=0;refwork=0;paritywork=0;paritychecks=0;src=[];records=[]
for m in (6,12,18,24):
 G,X=prism(m)
 for trial in range(30):
  if trial:
   for _ in range(30):
    a,b=R.sample(sorted(G.edges),2);u,v=a if a[0] in X else a[::-1];s,t=b if b[0] in X else b[::-1]
    if len({u,v,s,t})!=4 or G.has_edge(u,t) or G.has_edge(s,v):continue
    H=G.copy();H.remove_edges_from([a,b]);H.add_edges_from([(u,t),(s,v)])
    if nx.is_connected(H) and nx.check_planarity(H)[0]:G=H;break
  graphs+=1; E=embedding(G);F=faces(E);cutsets=set();data={'X':sorted(X),'edges':sorted(map(sorted,G.edges))};raw=json.dumps(data,separators=(',',':')).encode();sid=hashlib.sha256(raw).hexdigest();src.append((m,sid,len(raw)*8));
  for f in F:
   ee=[tuple(sorted((a,b))) for a,b in zip(f,f[1:]+f[:1])]
   for a,b in it.combinations(ee,2):
    if len(set(a+b))==4:cutsets.add(tuple(sorted([a,b])))
  for edges in sorted(cutsets):
   H=G.copy();H.remove_edges_from(edges)
   if not nx.is_connected(H):continue
   order=actual_order(G,E,edges)
   if order is None:continue
   supp,nodes=graphsig(G,X,edges,order);work+=nodes;s=set(supp);assert all(w.bit_count()%3==(len(G)//2+2)%3 for w in s)
   ref,nn=paritysig(G,X,edges,order);paritywork+=nn;paritychecks+=1;assert set(ref)==s
   records.append([sid,[list(e) for e in edges],order,sorted(s),sorted(supp.items())])
   if m<=12:
    ref,nn=graphsig(G,X,edges,order,True);refwork+=nn;assert set(ref)==s;checks+=1
   hist[tuple(sorted(s))]+=1;sizes[m]+=1
   if s in bad:
    cross.append(dict(source=data,sha=sid,N=len(raw)*8,cut=edges,order=order,support=supp));print('CROSS',cross[-1],flush=True);break
  if cross:break
 if cross:break
print('graphs',graphs,'cuts',sum(sizes.values()),'sizes',sizes,'masks',len(hist),'cross',len(cross),'checked',checks,'work',work,refwork,'parity',paritychecks,paritywork);print(hist)
open('/tmp/dpt03_native.json','w').write(json.dumps(dict(graphs=graphs,cuts=sum(sizes.values()),sizes=sizes,masks=[(list(k),v) for k,v in hist.items()],cross=cross,checks=checks,work=work,refwork=refwork,source_ids=src,paritychecks=paritychecks,paritywork=paritywork,records=records),indent=2))
