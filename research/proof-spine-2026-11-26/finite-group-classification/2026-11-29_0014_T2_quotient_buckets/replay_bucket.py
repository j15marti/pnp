"""Source-only physical bucket replay. No producer proof or CNF advice required.
Usage: python replay_bucket.py joint.eb.json
"""
import sys,json,hashlib,collections
EXPECTED={'e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209':5363624,'8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb':5027816}
def tag(V,x):return sum(((x>>v)&1)<<j for j,v in enumerate(V))
def words(V):
 x=0;yield x
 for i in range(1,1<<len(V)):
  x^=1<<V[(i&-i).bit_length()-1];yield x

def source(path):
 raw=open(path,'rb').read();h=hashlib.sha256(raw).hexdigest();assert EXPECTED[h]==8*len(raw);d=json.loads(raw);n=4*len(d['types']);adj=[[] for _ in range(n)];used=set();edges=set()
 for a,b,s in d['edges']:
  pair=tuple(sorted([a//4,b//4]));assert 0<=a<n and 0<=b<n and a//4!=b//4 and pair not in edges and a not in used and b not in used and s in (0,1);edges.add(pair);used.update([a,b]);adj[a].append((b,s));adj[b].append((a,s))
 assert used==set(range(n))
 for i,k in enumerate(d['types']):
  assert k in ('E','B')
  if k=='E':
   for j in range(1,4):a,b=4*i,4*i+j;adj[a].append((b,0));adj[b].append((a,0))
 mp={};roots=[]
 for i in range(n):
  if i in mp:continue
  mp[i]=(len(roots),0);roots.append(i);Q=[i]
  for a in Q:
   c,s=mp[a]
   for b,z in adj[a]:
    if b in mp:assert mp[b]==(c,s^z)
    else:mp[b]=(c,s^z);Q.append(b)
 F=set()
 for i,k in enumerate(d['types']):
  if k!='B':continue
  rr=[mp[4*i+j] for j in range(4)];V=tuple(sorted({a for a,b in rr}));S=frozenset(tag(V,w) for w in words(V) if sum(((w>>a)&1)^b for a,b in rr)==2);F.add((V,S))
 return h,F

def trim(V,S):
 if not S:return (),frozenset()
 keep=[j for j in range(len(V)) if any((w^(1<<j)) not in S for w in S)]
 return tuple(V[j] for j in keep),frozenset(tag(keep,w) for w in S)

def run(path,cap=15):
 h,F=source(path);F=[trim(V,S) for V,S in sorted(F,key=lambda x:(x[0],sorted(x[1])))];counts=collections.Counter();steps=0
 while True:
  if any(not S for V,S in F):return h,'UNSAT',steps,dict(counts)
  F=[(V,S) for V,S in F if V]
  if not F:return h,'SAT_EXISTENTIAL',steps,dict(counts)
  inc=collections.defaultdict(list)
  for i,(V,S) in enumerate(F):
   for v in V:inc[v].append(i)
  scopes={v:set().union(*(set(F[i][0]) for i in I)) for v,I in inc.items()}
  v=min(inc,key=lambda v:(len(scopes[v]),len(inc[v]),v));V=tuple(sorted(scopes[v]-{v}));I=set(inc[v]);local=[F[i] for i in sorted(I)]
  if len(V)+1>cap:return h,'UNKNOWN',steps,dict(counts)
  S=set()
  for w in words(V):
   counts['projected_words']+=1
   for z in (w,w|(1<<v)):
    counts['physical_lifts']+=1
    if all(tag(U,z) in T for U,T in local):S.add(tag(V,w));break
  F=[f for i,f in enumerate(F) if i not in I];F.append(trim(V,S));steps+=1
if __name__=='__main__':print(json.dumps(run(sys.argv[1])))
