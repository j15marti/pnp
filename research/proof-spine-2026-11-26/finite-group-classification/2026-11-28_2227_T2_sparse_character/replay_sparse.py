import sys,json,hashlib,itertools,collections
EXPECTED={
'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209':5363624,
'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb':5027816}
class GE:
 def __init__(self):self.b={}
 def red(self,w):
  for p in sorted(self.b,reverse=True):
   if w>>p&1:w^=self.b[p]
  return w
 def add(self,w):
  w=self.red(w)
  if w<2:return -1 if w else 0
  self.b[w.bit_length()-1]=w;return 1
 def clone(self):
  g=GE();g.b=self.b.copy();return g

def read(path):
 raw=open(path,'rb').read();h=hashlib.sha256(raw).hexdigest();assert EXPECTED.get(h)==len(raw)*8
 d=json.loads(raw);n=4*len(d['types']);adj=[[] for _ in range(n)];ports=set();edges=set()
 for a,b,s in d['edges']:
  e=tuple(sorted([a//4,b//4]));assert a//4!=b//4 and e not in edges and a not in ports and b not in ports and s in (0,1)
  ports.update([a,b]);edges.add(e);adj[a].append((b,s));adj[b].append((a,s))
 assert ports==set(range(n))
 for i,t in enumerate(d['types']):
  assert t in ('E','B')
  if t=='E':
   for j in range(1,4):adj[4*i].append((4*i+j,0));adj[4*i+j].append((4*i,0))
 mp={};roots=[]
 for i in range(n):
  if i in mp:continue
  roots.append(i);mp[i]=(1<<len(roots));q=[i]
  for a in q:
   for b,s in adj[a]:
    w=mp[a]^s
    if b in mp:assert mp[b]==w
    else:mp[b]=w;q.append(b)
 rows=[[mp[4*i+j] for j in range(4)] for i,t in enumerate(d['types']) if t=='B'];g=GE()
 for a,b,c,d in rows:assert g.add(a^b^c^d)!=-1
 return h,roots,rows,g

def forms(g,row):
 a,b,c,d=row;return [g.red(a^b),g.red(a^c),g.red(a^d)]

def closure(rows,g):
 while True:
  adj=collections.defaultdict(set);vs=set();facts=[]
  for row in rows:
   f=forms(g,row);m=[w>>1 for w in f];s=[w&1 for w in f];good=[]
   for p,q in itertools.product(range(2),repeat=2):
    z=[p,q,p^q]
    if not (p^s[0] or q^s[1]):continue
    if any(not m[i] and z[i] for i in range(3)):continue
    if any(m[i]==m[j] and z[i]!=z[j] for i in range(3) for j in range(i)):continue
    good.append(z)
   if not good:return None
   for i,a in enumerate(m):
    if not a:continue
    vs.add(a);v={z[i] for z in good}
    if len(v)==1:facts.append((a<<1)|next(iter(v)))
    for j,b in enumerate(m[:i]):
     if not b or a==b:continue
     allow={(z[i],z[j]) for z in good}
     for u,v in itertools.product(range(2),repeat=2):
      if (u,v) not in allow:adj[(a<<1)|u].add((b<<1)|(1-v));adj[(b<<1)|v].add((a<<1)|(1-u))
  reach={}
  for a in sorted(vs):
   for b in (0,1):
    u=(a<<1)|b;seen={u};q=[u]
    for x in q:
     for y in adj[x]:
      if y not in seen:seen.add(y);q.append(y)
    reach[u]=seen
    if u^1 in seen:facts.append(u^1)
  assigned=set()
  for u in sorted(reach):
   if u in assigned:continue
   comp=sorted(v for v in reach[u] if u in reach[v]);assigned.update(comp)
   for v in comp[1:]:facts.append(u^v)
  old=len(g.b)
  for w in facts:
   if g.add(w)==-1:return None
  if len(g.b)==old:return g

def common(a,b):
 p={};out=[]
 for side,g in [(0,b),(1,a)]:
  for w in g.b.values():
   o=w if side else 0
   while w:
    k=w.bit_length()-1
    if k not in p:p[k]=(w,o);break
    v,z=p[k];w^=v;o^=z
   if not w and o:out.append(o)
 return out

def solve(path):
 h,roots,rows,g=read(path);counts=collections.Counter()
 for row in rows:
  for w in forms(g,row):
   if w>>1:counts[w>>1]+=1
 rank=GE();guards=[]
 for m in sorted(counts,key=lambda x:(-counts[x],x)):
  if rank.add(m<<1):guards.append(m<<1)
  if len(guards)==24:break
 print(h,'initial rank',len(g.b))
 for u in guards:
  if g.red(u)<2:continue
  arms=[]
  for w in (u,u^1):
   a=g.clone();arms.append(None if a.add(w)==-1 else closure(rows,a))
  print('guard', [roots[i] for i in range(len(roots)) if u>>(i+1)&1], 'arms', [a is None for a in arms],end=' ')
  if all(a is None for a in arms):print('UNSAT');return 'UNSAT'
  new=list(next(a for a in arms if a is not None).b.values()) if any(a is None for a in arms) else common(*arms)
  before=len(g.b)
  for w in new:assert g.add(w)!=-1
  print('rank increase',len(g.b)-before)
 return 'UNKNOWN'
if __name__=='__main__':
 for p in sys.argv[1:]:print(p,solve(p))
