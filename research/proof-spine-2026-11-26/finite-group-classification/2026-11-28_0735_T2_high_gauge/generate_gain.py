#!/usr/bin/env python3
import collections as co,itertools as it,json,sys,hashlib
from pathlib import Path

def compile_rows(rows):
 types=[];used=[];edges=[];groups=co.defaultdict(list)
 def V(t):types.append(t);used.append(0);return len(types)-1
 def port(v):p=4*v+used[v];used[v]+=1;assert used[v]<=4;return p
 def E(a,b,s=0):edges.append([a,b,s])
 def wire(a,b,s):
  v=[V('E') for _ in range(5)]
  for i,j in it.combinations(range(5),2):
   if (i,j)!=(0,1):E(port(v[i]),port(v[j]))
  E(a,port(v[0]),s);E(b,port(v[1]))
 for row in rows:
  for _ in range(2):
   v=V('B')
   for l in row:groups[abs(l)].append((port(v),int(l<0)))
 for _,O in groups.items():
  if len(O)==2:wire(O[0][0],O[1][0],O[0][1]^O[1][1]);continue
  a=[V('E') for _ in range((len(O)-2)//2)]
  for i in range(1,len(a)):wire(port(a[i-1]),port(a[i]),0)
  k=0
  for v in a:
   while used[v]<4:
    p,s=O[k];k+=1;wire(port(v),p,s)
  assert k==len(O)
 assert all(x==4 for x in used) and len({p for a,b,s in edges for p in (a,b)})==4*len(types)
 assert len({tuple(sorted((a//4,b//4))) for a,b,s in edges})==len(edges) and all(a//4!=b//4 for a,b,s in edges)
 return {'format':'STRICT-EB4-v1','types':types,'edges':edges}

def family(m,no=False):
 rows=[];p=m+1
 for a in range(1,m+1):
  b=a%m+1
  for _ in range(2):rows.append([a,b,p,p+1]);p+=2
 if no:rows.extend([[1,1,2,2],[1,1,-2,-2]])
 return rows

if __name__=='__main__':
 m=int(sys.argv[1]);assert m>=3;no=sys.argv[2]=='no';assert sys.argv[2] in ('yes','no')
 raw=(json.dumps(compile_rows(family(m,no)),separators=(',',':'))+'\n').encode('ascii')
 Path(sys.argv[3]).write_bytes(raw)
 print(hashlib.sha256(raw).hexdigest(),len(raw)*8)
