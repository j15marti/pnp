"""Usage: python check_certificate.py native.eb.json certificate.json"""
import sys,json,hashlib,itertools
from collections import Counter
from pathlib import Path
raw=Path(sys.argv[1]).read_bytes();cert=json.loads(Path(sys.argv[2]).read_bytes());net=json.loads(raw)
assert hashlib.sha256(raw).hexdigest()==cert['sha256'] and len(raw)*8==cert['N']
assert net['format']==cert['model']=='STRICT-EB4-v1'
assert set(net['types'])<= {'E','B'}
assert sorted(p for a,b,s in net['edges'] for p in (a,b))==list(range(4*len(net['types'])))
assert all(a//4!=b//4 and s in (0,1) for a,b,s in net['edges'])
assert len({tuple(sorted((a//4,b//4))) for a,b,s in net['edges']})==len(net['edges'])
n=4*len(net['types']);adj=[[] for _ in range(n)]
def edge(a,b,s):adj[a].append((b,s));adj[b].append((a,s))
for i,t in enumerate(net['types']):
 if t=='E':
  for j in range(1,4):edge(4*i,4*i+j,0)
for a,b,s in net['edges']:edge(a,b,s)
tag=[None]*n
for p in range(n):
 if tag[p] is not None:continue
 tag[p]=(p,0);q=[p]
 while q:
  a=q.pop();r,z=tag[a]
  for b,s in adj[a]:
   if tag[b] is None:tag[b]=(r,z^s);q.append(b)
   else:assert tag[b]==(r,z^s)
f={}
for i,t in enumerate(net['types']):
 if t!='B':continue
 a=tag[4*i:4*i+4];v=tuple(sorted({r for r,s in a}));w=set()
 for pair in itertools.combinations(range(4),2):
  d={};ok=True
  for j,(r,s) in enumerate(a):
   x=int(j in pair)^s
   if r in d and d[r]!=x:ok=False;break
   d[r]=x
  if ok:w.add(sum(d[r]<<j for j,r in enumerate(v)))
 f.setdefault((v,tuple(sorted(w))),[]).append(i)
f=[(v,w,o) for (v,w),o in f.items()]
while True:
 cnt=Counter(x for v,w,o in f for x in v);g=[];changed=False
 for v,w,o in f:
  j=next((i for i,x in enumerate(v) if cnt[x]==1),None)
  if j is None:g.append((v,w,o));continue
  u=v[:j]+v[j+1:];g.append((u,tuple(sorted({sum(((r>>v.index(x))&1)<<i for i,x in enumerate(u)) for r in w})),o));changed=True
 f=g
 if not changed:break
vs=sorted({x for v,w,o in f for x in v});ix={v:i for i,v in enumerate(vs)}
chart={'v':vs,'f':[(tuple(ix[x] for x in v),w,o) for v,w,o in f]}
assert hashlib.sha256(json.dumps(chart,separators=(',',':')).encode()).hexdigest()==cert['chart_sha256']
# Independent integer-row construction using explicit allowed and excluded patterns.
from fractions import Fraction
from collections import defaultdict
E=sorted({e for v,w,o in f for e in itertools.combinations(v,2)});idx={e:i for i,e in enumerate(E)}
rows=[]
for v,w,o in f:
 assert len(v)==3 and len(w)==6
 forbidden=set(range(8))-set(w);z=min(forbidden);assert forbidden=={z,z^7}
 coeff={idx[a,b]:1-2*(((z>>v.index(a))^(z>>v.index(b)))&1) for a,b in itertools.combinations(v,2)}
 rhs=2-sum(c<0 for c in coeff.values())
 for x in range(8):
  value=sum(c*(((x>>v.index(a))^(x>>v.index(b)))&1) for (a,b),i in idx.items() if i in coeff for c in [coeff[i]])
  assert (value==rhs)==(x in w)
 rows.append((coeff,rhs))
adj=defaultdict(set)
for a,b in E:adj[a].add(b);adj[b].add(a)
tri=[(idx[a,b],idx[a,c],idx[b,c]) for a,b in E for c in sorted(adj[a]&adj[b]) if c>b]
ineq=[]
for t in tri:
 ineq.append(({i:1 for i in t},2))
 for k in t:ineq.append(({i:1 if i==k else -1 for i in t},0))
for i in range(len(E)):ineq.append(({i:1},1))
for i in range(len(E)):ineq.append(({i:-1},0))
assert E[cert['index']]==tuple(cert['edge'])
for bit,arm in enumerate(cert['arms']):
 a=defaultdict(Fraction);b=Fraction(0);r=rows+[({cert['index']:1},bit)]+ineq
 assert len({i for i,s in arm})==len(arm)
 for i,s in arm:
  v=Fraction(s);assert 0<=i<len(r) and (i<=len(rows) or v>=0)
  c,t=r[i];b+=v*t
  for j,k in c.items():a[j]+=v*k
 assert not any(a.values()) and b==-1
 print('PASS guard',bit,'terms',len(arm),'scalar products',sum(len(r[i][0]) for i,s in arm))
print('PASS native refutation',cert['sha256'],cert['N'])
