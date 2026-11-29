"""Deterministic source-only mini-bucket certificate regeneration (Python + numpy)."""
import json, hashlib, itertools as it, collections as co, sys
from pathlib import Path
import numpy as np
I=10**8
PINS={'JOINT-24':('e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209',5363624,16,{0:0}), 'RANDOM-3CNF-40':('8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb',5027816,18,{0:0,10:0,16:0,361:0})}
def H(x):return hashlib.sha256(x).hexdigest()
def tables(raw):
 G=json.loads(raw);T=G['types'];assert G['format']=='STRICT-EB4-v1';A=[[] for _ in range(4*len(T))];used=set();edges=set()
 def add(a,b,s):A[a].append((b,s));A[b].append((a,s))
 for a,b,s in G['edges']:
  e=tuple(sorted((a//4,b//4)));assert 0<=a<len(A) and 0<=b<len(A) and a//4!=b//4 and a not in used and b not in used and e not in edges and s in (0,1);used.update((a,b));edges.add(e);add(a,b,s)
 assert len(used)==len(A)
 for v,t in enumerate(T):
  assert t in ('E','B')
  if t=='E':
   for j in (1,2,3):add(4*v,4*v+j,0)
 rt=[-1]*len(A);sg=[0]*len(A)
 for r in range(len(A)):
  if rt[r]>=0:continue
  rt[r]=r;Q=[r]
  for x in Q:
   for y,s in A[x]:
    if rt[y]<0:rt[y]=r;sg[y]=sg[x]^s;Q.append(y)
    else:assert rt[y]==r and sg[y]==sg[x]^s
 D={}
 for v,t in enumerate(T):
  if t=='B':
   w=tuple(sorted((rt[p],sg[p]) for p in range(4*v,4*v+4)));w=min(w,tuple(sorted((r,1-s) for r,s in w)));D.setdefault(w,[]).append(v)
 F=[];O=co.Counter(r for w in D for r,s in w)
 for w,o in D.items():
  s=tuple(sorted({r for r,p in w}));a=[]
  for z in range(1<<len(s)):
   k=sum(((z>>s.index(r))&1)^p for r,p in w);a.append(I if k%2 else len(o)*int(k!=2))
  F.append((s,np.array(a,dtype=np.int64),tuple(o)))
 return F,{r for r,n in O.items() if n<=2}
def step(F,v,cap,trace):
 B=[f for f in F if v in f[0]];R=[f for f in F if v not in f[0]];groups=[]
 for f in sorted(B,key=lambda f:(-len(f[0]),f[0],f[2])):
  opts=[(len(U|set(f[0])),i) for i,(U,L) in enumerate(groups) if len(U|set(f[0]))<=cap]
  if opts:
   _,i=min(opts);groups[i][0].update(f[0]);groups[i][1].append(f)
  else:groups.append((set(f[0]),[f]))
 for U,L in groups:
  s=tuple(sorted(U));assert len(s)<=cap;a=np.zeros((2,)*len(s),dtype=np.int64)
  for t,b,o in L:a=np.minimum(I,a+b.reshape([2 if r in t else 1 for r in reversed(s)]))
  c=np.min(a,axis=len(s)-1-s.index(v)).ravel();o=tuple(sorted(i for f in L for i in f[2]));assert len(o)==len(set(o));R.append((tuple(r for r in s if r!=v),c,o));trace.append(dict(v=v,scope=s,parents=[list(f[2]) for f in L],owners=o,table_sha=H(c.astype('<i8').tobytes())))
 return R,max(0,len(groups)-1)
def order(F):
 S=[set(f[0]) for f in F];V=set().union(*S);out=[]
 while V:
  def sc(v):
   B=[s for s in S if v in s];U=set().union(*B)-{v};e={tuple(sorted((x,y))) for s in B for x,y in it.combinations(s,2) if x!=v and y!=v};return len(U)*(len(U)-1)//2-len(e),len(U),v
  v=min(V,key=sc);B=[s for s in S if v in s];S=[s for s in S if v not in s]+[set().union(*B)-{v}];V.remove(v);out.append(v)
 return out
def run(name):
 raw=Path(name+'.eb.json').read_bytes();h,n,cap,guard=PINS[name];assert (H(raw),len(raw)*8)==(h,n);F,low=tables(raw);owners=sorted(i for s,a,o in F for i in o);T=[]
 while low:
  v=min(low,key=lambda v:(len(set(r for s,a,o in F if v in s for r in s)),v));low.remove(v);F,k=step(F,v,12,T);assert k==0
 O=order(F);G=[]
 for s,a,o in F:
  ix=tuple(guard.get(r,slice(None)) for r in reversed(s));G.append((tuple(r for r in s if r not in guard),a.reshape((2,)*len(s))[ix].ravel(),o))
 U=[];splits=0
 for v in O:G,k=step(G,v,cap,U);splits+=k
 assert all(not s for s,a,o in G) and sorted(i for s,a,o in G for i in o)==owners
 b=min(I,sum(int(a[0]) for s,a,o in G));assert b==2
 result=dict(name=name,source_sha=h,N_bits=n,guard=guard,regional_trace=T,global_trace=U,bound=b,splits=splits);payload=(json.dumps(result,sort_keys=True,separators=(',',':'))+'\n').encode();Path(name+'-reproduced49.json').write_bytes(payload);print(name,b,splits,H(payload))
if __name__=='__main__':
 for name in (sys.argv[1:] or PINS):run(name)
