"""Replay stored graph certificates without running blossom; stdlib only. Native strict graph and chart rebuilt independently."""
import collections as co, itertools as it, hashlib, json, sys, time
from pathlib import Path
P=Path(__file__).parent

def source(raw,expected,N):
 assert hashlib.sha256(raw).hexdigest()==expected and len(raw)*8==N
 net=json.loads(raw);t=net['types'];n=4*len(t);assert net['format']=='STRICT-EB4-v1' and set(t)<={'E','B'}
 a=[[] for _ in range(n)];used=set();pairs=set()
 def edge(x,y,s):a[x].append((y,s));a[y].append((x,s))
 for x,y,s in net['edges']:
  pair=tuple(sorted((x//4,y//4)));assert 0<=x<n and 0<=y<n and x//4!=y//4 and x not in used and y not in used and pair not in pairs and s in (0,1);used.update((x,y));pairs.add(pair);edge(x,y,s)
 assert len(used)==n
 for i,z in enumerate(t):
  if z=='E':
   for j in range(1,4):edge(4*i+j,4*i,0)
 root=[-1]*n;sign=[-1]*n
 for i in range(n):
  if root[i]>=0:continue
  q=co.deque([i]);root[i]=i;sign[i]=0
  while q:
   u=q.popleft()
   for v,s in a[u]:
    if root[v]<0:root[v]=i;sign[v]=sign[u]^s;q.append(v)
    else:assert root[v]==i and sign[v]==sign[u]^s
 rows={};ports={}
 for i,z in enumerate(t):
  if z!='B':continue
  p=tuple((root[4*i+j],sign[4*i+j]) for j in range(4));s=tuple(sorted({v for v,b in p}));valid=tuple(w for w in range(1<<len(s)) if sum((w>>s.index(v)&1)^b for v,b in p)==2);rows.setdefault((s,valid),[]).append(i);ports[i]=p
 return net,root,sign,rows,ports

def graph(Ps,pins):
 V=set();E=set();occ=co.defaultdict(list);ds=[]
 def edge(a,b):V.update((a,b));E.add(frozenset((a,b)))
 for i,p in enumerate(Ps):
  quota=2-sum(pins[v]^s for v,s in p if v in pins);nfree=sum(v not in pins for v,s in p)
  if quota<0 or quota>nfree:return None
  for j,(v,s) in enumerate(p):
   if v in pins:continue
   a=('p',i,j);V.add(a);occ[v].append((a,s))
   for k in range(quota):edge(a,('c',i,k))
 for v,L in occ.items():
  assert len(L)<=2
  if len(L)==1:
   d=('d',v,0);ds.append(d);edge(L[0][0],d)
  elif L[0][1]==L[1][1]:edge(L[0][0],L[1][0])
  else:
   for a,s in L:edge(a,('o',v,0))
 if len(V)%2:ds.append(('d',-1,0));V.add(ds[-1])
 for a,b in it.combinations(ds,2):edge(a,b)
 return V,E,occ

def check(Ps,pins,C,stats):
 stats['queries']+=1;g=graph(Ps,pins)
 if g is None:assert C=={'quota':True};return None
 V,E,occ=g;stats['vertices']+=len(V);stats['edges']+=len(E)
 if 'matching' in C:
  M={}
  for a,b in C['matching']:
   a,b=tuple(a),tuple(b);assert a not in M and b not in M and frozenset((a,b)) in E;M[a]=b;M[b]=a
  assert set(M)==V
  w=dict(pins)
  for v,L in occ.items():
   for a,s in L:
    b=int(M[a][0]=='c')^s;assert v not in w or w[v]==b;w[v]=b
  assert all(sum(w[v]^s for v,s in p)==2 for p in Ps);stats['yes']+=1;return w
 assert 'barrier' in C;A={tuple(a) for a in C['barrier']};assert A<=V
 nbr={v:set() for v in V-A}
 for e in E:
  a,b=tuple(e)
  if a in nbr and b in nbr:nbr[a].add(b);nbr[b].add(a)
 U=set(nbr);odd=0
 while U:
  q=[U.pop()];k=0
  while q:
   a=q.pop();k+=1
   for b in nbr[a]&U:U.remove(b);q.append(b)
  odd+=k%2
 assert odd>len(A);stats['barriers']+=1;return None

def tree(F,T,stats,D=None):
 D={} if D is None else dict(D);stats['nodes']+=1
 while True:
  poss={}
  for S,R in F:
   allow=[]
   for w in R:
    stats['row_checks']+=1
    if all(D.get(v,w>>j&1)==(w>>j&1) for j,v in enumerate(S)):allow.append(w)
   if not allow:return
   for j,v in enumerate(S):
    if v not in D:poss.setdefault(v,{0,1}).intersection_update(w>>j&1 for w in allow)
  if any(not p for p in poss.values()):return
  change={v:next(iter(p)) for v,p in poss.items() if len(p)==1}
  if not change:break
  D.update(change)
 assert T[0]=='split';v=T[1];assert v in {v for S,R in F for v in S}
 if v in D:tree(F,T[2+D[v]],stats,D)
 else:
  for b in (0,1):tree(F,T[2+b],stats,{**D,v:b})

def verify(name):
 start=time.perf_counter();C=json.loads((P/(name+'.matching-certificate.json')).read_text());info=C['summary'];net,root,sg,rows,ports=source((P/(name+'.eb.json')).read_bytes(),info['sha256'],info['N_bits']);anchor,aval=info['anchor'];assert root[10]==anchor and sg[10]==aval
 # The unguarded global-complement symmetry justifies fixing original port 10 to 0.
 own={tuple(v):k for k,v in rows.items()};seen=set();occ=co.Counter(v for G in own for v,s in ports[G[0]]);high={v for v,c in occ.items() if c>2}|{anchor};stats=co.Counter();F=[];all_low=set()
 for R in C['regions']:
  groups=[tuple(G) for G in R['owner_groups']];assert all(G in own and G not in seen for G in groups) and len(set(groups))==len(groups);seen.update(groups)
  ps=[ports[G[0]] for G in groups];V={v for p in ps for v,s in p};low=V-high;assert not low&all_low;all_low|=low;B=tuple(R['scope']);assert B==tuple(sorted(V&high-{anchor}));assert len(R['certificates'])==1<<len(B)
  rs=[]
  for w,c in enumerate(R['certificates']):
   if check(ps,{anchor:aval,**{v:w>>j&1 for j,v in enumerate(B)}},c,stats) is not None:rs.append(w)
  F.append((B,tuple(rs)))
 assert seen==set(own);assert F==[(tuple(s),tuple(r)) for s,r in C['chart']]
 T=C['proof']
 if T[0]=='YES':
  x=C['original_port_bits'];assert len(x)==4*len(net['types']) and set(x)<={0,1};assert all(x[a]^x[b]==s for a,b,s in net['edges']);assert all(len(set(x[4*i:4*i+4]))==1 if t=='E' else sum(x[4*i:4*i+4])==2 for i,t in enumerate(net['types']));stats['verified_ports']=len(x);status='SAT'
 else:tree(F,T,stats);status='UNSAT'
 stats['seconds']=time.perf_counter()-start
 return {'status':status,'stats':dict(stats),'sha256':hashlib.sha256((P/(name+'.matching-certificate.json')).read_bytes()).hexdigest()}
if __name__=='__main__':
 res={name:verify(name) for name in ('JOINT-24','RANDOM-3CNF-40','SAT-CONTROL')};print(json.dumps(res));(P/'matching_replay.json').write_text(json.dumps(res,separators=(',',':'))+'\n')
