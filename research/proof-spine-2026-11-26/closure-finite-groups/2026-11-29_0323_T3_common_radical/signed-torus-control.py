import networkx as nx, random, time
for m in [4,6,8,10,12]:
 for case in ['unsigned','planted_signed','odd_signed']:
  G=nx.Graph();G.add_nodes_from(range(m*m));edges=[]
  for i in range(m):
   for j in range(m):
    u=i*m+j
    edges.extend([(u,i*m+(j+1)%m),(u,((i+1)%m)*m+j)])
  rng=random.Random(20261129+m);ports={v:[] for v in G}
  for e,(u,v) in enumerate(edges):ports[u].append(e);ports[v].append(e)
  ones={v:set(rng.sample(ports[v],2)) for v in G}
  signs=[0 if case=='unsigned' else int((e in ones[u])!=(e in ones[v])) for e,(u,v) in enumerate(edges)]
  if case=='odd_signed':signs[0]^=1
  f={v:2 for v in G}; link=[]
  for e,((u,v),s) in enumerate(zip(edges,signs)):
   if s:
    w=m*m+e;G.add_edge(u,w);G.add_edge(w,v);f[w]=1;link.append(((u,w),(v,w)))
   else:G.add_edge(u,v);link.append(((u,v),(u,v)))
  H=nx.Graph(); h={v:[] for v in G}; pairs={}
  for i,(u,v) in enumerate(G.edges):
   a=(0,i,0);b=(0,i,1);H.add_edge(a,b);h[u].append(a);h[v].append(b);pairs[frozenset((u,v))]=(a,b)
  for v in G:
   for k in range(len(h[v])-f[v]):
    z=(1,v,k);H.add_node(z);H.add_edges_from((z,a) for a in h[v])
  t=time.monotonic();M=nx.max_weight_matching(H,maxcardinality=True);dt=time.monotonic()-t
  sat=2*len(M)==len(H);S={frozenset((u,v)) for u,v in M};selected={k for k,(a,b) in pairs.items() if frozenset((a,b)) in S}
  if sat:
   counts=[0]*(m*m)
   for (u,v),s,(a,b) in zip(edges,signs,link):
    x=int(frozenset(a) in selected);y=int(frozenset(b) in selected);assert x^y==s;counts[u]+=x;counts[v]+=y
   assert all(c==2 for c in counts)
  assert sat==(case!='odd_signed')
  print(m,case,sum(signs),len(H),H.number_of_edges(),sat,round(dt,4))
