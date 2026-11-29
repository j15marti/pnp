import json,hashlib,sys,itertools
from pathlib import Path
from check_compact57 import chart,project

def check(F,A):
 B={};deps=[];groups=[];j=0
 for f in F:
  G=[]
  for row in f:
   r=row>>1;p=1<<j;G.append(j);j+=1
   while r:
    k=r.bit_length()-1
    if k not in B:B[k]=(r,p);break
    a,b=B[k];r^=a;p^=b
   if not r:deps.append(p)
  groups.append(G)
 assert set(B)==A # no invisible nonzero direction
 cols=[0]*j
 for k,d in enumerate(deps):
  while d:
   b=d&-d;cols[b.bit_length()-1]|=1<<k;d^=b
 S={};L=[]
 for i,G in enumerate(groups):
  assert len(G)<=8
  for m in range(1,1<<len(G)):
   x=0
   for k,g in enumerate(G):
    if m>>k&1:x^=cols[g]
   assert x and x not in S;S[x]=i;L.append((i,x))
 pairs=set()
 for (i,x),(j,y) in itertools.combinations(L,2):
  if i==j:continue
  z=x^y;assert z not in S and z not in pairs;pairs.add(z)
 return len(B),len(deps),len(L),len(pairs)
if __name__=='__main__':
 cert=json.loads(Path(sys.argv[1]).read_text())
 for name,r in cert.items():
  raw=Path(sys.argv[2],name+'.eb.json').read_bytes();assert hashlib.sha256(raw).hexdigest()==r['sha256'] and len(raw)*8==r['N'];F,h,g=chart(raw);A=set(range(h))
  for j in r['steps']:F=project(F,j);A.remove(j)
  assert hashlib.sha256(json.dumps(F,separators=(',',':')).encode()).hexdigest()==r['final_sha256'];print(name,check(F,A))
