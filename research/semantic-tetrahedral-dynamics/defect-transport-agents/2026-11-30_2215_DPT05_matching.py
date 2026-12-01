# DPT05 matching terminal and independently checked witness reconstruction.
# Requires Python 3 and NetworkX; keep companion independent.py in same folder.
import contextlib,io,importlib.util,itertools,random,networkx as nx
from pathlib import Path
spec=importlib.util.spec_from_file_location('inputs',Path(__file__).with_name('2026-11-30_2215_DPT05_independent.py'));I=importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):spec.loader.exec_module(I)

def compile_source(C):
 n=len(C);V=[set() for _ in C];J=nx.Graph();J.add_nodes_from(range(n))
 for j,c in enumerate(C):
  for x in c:V[x].add(j)
 for c in C:
  for a,b in itertools.combinations(c,2):
   if len(V[a]&V[b])==2:J.add_edge(a,b)
 eq=[];f=[];pins=[];used=set();cycle_bad=False;records=[]
 for s in nx.connected_components(J):
  for a in s:
   if J.degree(a)==3:pins.extend([(a,1)]+[(b,0) for b in J[a]])
  if len(s)==1 or any(J.degree(a)>2 for a in s):continue
  ends=[a for a in s if J.degree(a)==1]
  if not ends:
   if len(s)==3:
    central=set.intersection(*(V[a] for a in s));assert len(central)==1
    cs=[next(iter((V[a]&V[b])-central)) for a,b in itertools.combinations(s,2)];u=[next(x for x in C[c] if x not in s) for c in cs]
    used.update(central);used.update(cs);f.append((1,u));records.append(("triangle",list(s),cs,u))
   else:
    used.update(set.union(*(V[a] for a in s)));cycle_bad|=len(s)%3!=0;records.append(("cycle",list(s)))
   continue
  p=nx.shortest_path(J,*ends);t=len(p);assert t==len(s)
  inner=[next(c for c in V[p[i]] if p[i-1] in C[c] and p[i+1] in C[c]) for i in range(1,t-1)]
  if t==2:l,r=sorted(V[p[0]]&V[p[1]])
  else:l=next(iter((V[p[0]]&V[p[1]])-{inner[0]}));r=next(iter((V[p[-2]]&V[p[-1]])-{inner[-1]}))
  a,b=p[0],p[-1];u=next(x for x in C[l] if x not in p[:2]);v=next(x for x in C[r] if x not in p[-2:]);used.update([l,r,*inner]);records.append(("path",p,u,v))
  if t%3==0:eq.extend([(a,v),(b,u)]);f.append((0,[a,b]))
  elif t%3==1:eq.append((a,b));f.append((1,[a,u,v]))
  else:eq.append((u,v));f.append((1,[a,b,u]))
 for j,c in enumerate(C):
  if j not in used:f.append((1,c[:]))
 uf=nx.utils.UnionFind(range(n))
 for a,b in eq:uf.union(a,b)
 return cycle_bad,[(req,[uf[x] for x in c]) for req,c in f],[(uf[x],b) for x,b in pins],uf,records,J

def simplify(f,pins,with_assignment=False):
 d={}
 def pin(x,b):
  if x in d and d[x]!=b:return False
  d[x]=b;return True
 for x,b in pins:
  if not pin(x,b):return None
 while True:
  old=len(d);r=[]
  for req,c in f:
   for x in set(c):
    if c.count(x)>1 and not pin(x,0):return None
   count=sum(d.get(x,0) for x in c)
   if count>1:return None
   u=[x for x in c if x not in d]
   if count==1:
    if any(not pin(x,0) for x in u):return None
   elif req and not u:return None
   elif req and len(u)==1:
    if not pin(u[0],1):return None
   elif u:r.append((req,u))
  if len(d)==old:return (r,d) if with_assignment else r

def match(f,with_assignment=False):
 occ={}
 for i,(req,c) in enumerate(f):
  for x in c:occ.setdefault(x,[]).append(i)
 assert all(len(v)<=2 for v in occ.values())
 G=nx.Graph();G.add_nodes_from(range(len(f)))
 for x,v in occ.items():
  a=v[0];b=v[1] if len(v)==2 else ('dummy',x);G.add_edge(a,b,weight=f[a][0]+(f[b][0] if len(v)==2 else 0),variable=x)
 m=nx.max_weight_matching(G,weight='weight');ok=sum(G[a][b]['weight'] for a,b in m)==sum(req for req,c in f)
 if not with_assignment:return ok
 if not ok:return None
 d={x:0 for x in occ};d.update({G[a][b]['variable']:1 for a,b in m});return d

def solve(f,pins,cap=12):
 f=simplify(f,pins)
 if f is None:return False,0,0
 occ={}
 for req,c in f:
  for x in c:occ[x]=occ.get(x,0)+1
 high=[x for x,k in occ.items() if k>=3];g=len(high)
 if g>cap:return None,g,0
 tries=0
 for bits in itertools.product([0,1],repeat=g):
  tries+=1;sub=simplify(f,list(zip(high,bits)))
  if sub is not None and match(sub):return True,g,tries
 return False,g,tries

def reconstruct(C,cap=12):
 bad,f,pins,uf,records,J=compile_source(C)
 if bad:return None
 sr=simplify(f,pins,True)
 if sr is None:return None
 residual,d=sr;occ={}
 for req,c in residual:
  for x in c:occ[x]=occ.get(x,0)+1
 high=[x for x,k in occ.items() if k>=3]
 if len(high)>cap:return None
 for bits in itertools.product([0,1],repeat=len(high)):
  t=simplify(residual,list(zip(high,bits)),True)
  if t is None:continue
  rem,d2=t;d3=match(rem,True)
  if d3 is None:continue
  z={**d,**d2,**d3};x=[z.get(uf[i],0) for i in range(len(C))]
  for rec in records:
   if rec[0]=='triangle':
    _,s,cs,u=rec;chosen=[i for i in range(3) if x[u[i]]];assert len(chosen)==1
    for a in s:x[a]=int(a not in C[cs[chosen[0]]])
   elif rec[0]=='path':
    _,p,u,v=rec;L=len(p);phase=lambda i,j:int(i%3==j)
    choices=[j for j in range(3) if (phase(0,j),phase(L-1,j),phase(-1,j),phase(L,j))==(x[p[0]],x[p[-1]],x[u],x[v])];assert len(choices)==1
    for i,a in enumerate(p):x[a]=phase(i,choices[0])
   else:
    _,s=rec;p=[s[0]]
    while len(p)<len(s):p.append(next(v for v in J[p[-1]] if len(p)<2 or v!=p[-2]))
    for i,a in enumerate(p):x[a]=int(i%3==0)
  assert all(sum(x[i] for i in c)==1 for c in C)
  return [i for i,b in enumerate(x) if b]
 return None

def brute(f,n):return any(all((sum(x[i] for i in c)==1) if req else (sum(x[i] for i in c)<=1) for req,c in f) for x in itertools.product([0,1],repeat=n))
if __name__=='__main__':
 rng=random.Random(5215);count=0;declines=0
 for n in range(1,9):
  for _ in range(100):
   f=[(rng.randrange(2),[rng.randrange(n) for _ in range(rng.randrange(1,4))]) for __ in range(rng.randrange(1,12))];a,g,t=solve(f,[]);assert a==brute(f,n);count+=1
 print('random',count)
 native=[]
 for name,C in I.sources:
  bad,f,pins,uf,records,J=compile_source(C);res,g,t=(False,0,0) if bad else solve(f,pins);ref=bool(I.brute(C)[1]);assert res==ref,(name,res,ref);assert (reconstruct(C) is not None)==ref;native.append((name,len(C),len(f),g,t,res))
 print('native',native)
 for lengths in [[8,10]*2,[8,10]*8,[8,10]*16,[24]*32,[6,12]*16]:
  C=I.prism(lengths[0]);off=0
  for i in range(1,len(lengths)):
   C=I.splice(C,I.prism(lengths[i]),off+lengths[i-1]//2,0,0,0);off+=lengths[i-1]
  I.certify(C);bad,f,pins,uf,records,J=compile_source(C);r,g,t=(False,0,0) if bad else solve(f,pins,8);w=reconstruct(C,8);assert (w is not None)==r;print('mixed stress',len(C),len(f),g,t,r,'witness length',len(w) if w is not None else None,'hash',I.certify(C)[2])
