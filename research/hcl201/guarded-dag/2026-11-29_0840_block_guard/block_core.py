import experiment as E, networkx as nx, itertools as it, collections as C, json, hashlib, time, random
from pathlib import Path
P=Path(__file__).parent

def solve(F,budget=2_000_000):
 G=nx.Graph();dom={};m=C.Counter()
 for i,(vs,ws) in enumerate(F):
  f=('f',i);dom[f]=tuple(ws);G.add_node(f)
  for j,v in enumerate(vs):
   a=('v',v);dom[a]=(0,1);G.add_edge(a,f,pos=j);m['incidence']+=1
 def ok(a,x,b,y):
  m['compatibility']+=1
  if a[0]=='f':a,b,x,y=b,a,y,x
  return x==(y>>G.edges[a,b]['pos'])&1
 if any(not d for d in dom.values()):return 'UNSAT',{},dict(m),{}
 blocks=sorted(sorted(tuple(sorted(e)) for e in B) for B in nx.biconnected_component_edges(G));T=nx.Graph();T.add_nodes_from(G);data=[];reserve=0
 for i,edges in enumerate(blocks):
  H=nx.Graph();H.add_edges_from(edges);b=('b',i);T.add_node(b)
  for a in sorted(H):T.add_edge(b,a)
  tree=nx.minimum_spanning_tree(H);cut=sorted({next(v for v in e if v[0]=='v') for e in H.edges if not tree.has_edge(*e)})
  forest=H.copy();forest.remove_nodes_from(cut);assert not len(forest) or nx.is_forest(forest)
  d=max(len(dom[a]) for a in H);unit=(1<<len(cut))*d*(1+len(H)+len(H.edges))*max(1,d*d);reserve+=unit;data.append((H,cut,forest))
 info={'blocks':len(blocks),'max_cut':max((len(c) for _,c,_ in data),default=0),'sum_cut_words':sum(1<<len(c) for _,c,_ in data),'reserve':reserve,'block_hist':dict(C.Counter(len(c) for _,c,_ in data))}
 if reserve>budget:return 'UNKNOWN',{},dict(m),info
 assert not len(T) or nx.is_forest(T)
 vals={};rec={};roots=[]
 def orient(H,r):
  parent={r:None};order=[r]
  for a in order:
   for b in sorted(H[a]):
    if b!=parent[a]:parent[b]=a;order.append(b)
  return parent,order
 for comp in sorted(nx.connected_components(T),key=min):
  root=min(a for a in comp if a[0]!='b');roots.append(root);parent,order=orient(T,root)
  for a in reversed(order):
   if a[0]!='b':
    vals[a]=set(dom[a]);rec[a]=[b for b in sorted(T[a]) if b!=parent[a]]
    for b in rec[a]:m['message_intersections']+=len(vals[a]);vals[a]&=vals[b]
    continue
   H,cut,forest=data[a[1]];p=parent[a];vals[a]=set();rec[a]={}
   for pv in dom[p]:
    allowed={v:({pv} if v==p else vals[v].copy()) for v in H}
    for bits in it.product((0,1),repeat=len(cut)):
     m['guard_words']+=1;fixed=dict(zip(cut,bits))
     if any(x not in allowed[v] for v,x in fixed.items()):continue
     A={v:allowed[v].copy() for v in forest}
     for v,x in fixed.items():
      for u in H[v]:A[u]={y for y in A[u] if ok(v,x,u,y)}
     witness=dict(fixed);good=True
     for c2 in sorted(nx.connected_components(forest),key=min):
      rr=min(c2);pa,oo=orient(forest,rr);choices={}
      for v in reversed(oo[1:]):
       u=pa[v];choice={}
       for x in sorted(A[u]):
        for y in sorted(A[v]):
         if ok(u,x,v,y):choice[x]=y;break
       A[u]&=choice.keys();choices[v]=choice
      if not A[rr]:good=False;break
      witness[rr]=min(A[rr])
      for v in oo[1:]:witness[v]=choices[v][witness[pa[v]]]
     if good:vals[a].add(pv);rec[a][pv]=witness;break
   m['completed_block_messages']+=1
  if not vals[root]:return 'UNSAT',{},dict(m),info
 sol={};stack=[(r,min(vals[r])) for r in roots]
 while stack:
  a,x=stack.pop();assert a not in sol or sol[a]==x;sol[a]=x
  for b in rec[a]:stack.extend((v,y) for v,y in rec[b][x].items() if v!=a)
 witness={a[1]:x for a,x in sol.items() if a[0]=='v'}
 assert all(sum(witness[v]<<j for j,v in enumerate(vs)) in ws for vs,ws in F)
 return 'SAT',witness,dict(m),info
