"""Replay on exact X01-57 source; run with x57/check_compact57.py importable."""
import hashlib,json,sys,itertools
from pathlib import Path
sys.path.insert(0,str(Path(__file__).parent/'x57'))
from check_compact57 import chart,project,canon,clean,replay
CERT={
'joint':([0,93,24,57,4,41,21],'a4f701b726822f3363603272779f7bb0e105c72279fefb1377ac815f440fadfc',[9,[7,[63,0,0],0],0]),
'random':([0,61,35,7,12,39,17,5,51,103],'8fcf55e36c32dc209d066595d9f87dd9b9a4fb530df4a00503b2fb8b797f286a',[1,[41,[4,[9,0,[42,[49,0,0],[24,0,0]]],[11,0,0]],[11,0,[4,[49,0,0],0]]],[11,[42,[41,[56,[66,0,[83,0,0]],0],[56,[66,0,0],0]],[56,0,[41,0,0]]],[42,[4,0,0],[15,[66,0,[24,[83,[18,0,0],0],0]],[4,0,0]]]]])}

def digest(F):return hashlib.sha256(json.dumps(F,separators=(',',':')).encode()).hexdigest()
def single(F,j):
 q=1<<(j+1);a=[];out=[]
 for f in F:
  p=next((r for r in reversed(f) if r&q),None)
  if p is None:out.append(f);continue
  a.append((p&~q,tuple(r^p if r&q else r for r in f if r!=p)))
 for (p,g),(r,h) in itertools.combinations(a,2):out.append((*g,*h,p^r^1))
 return clean(out)
def anchored(F,A):
 for i in sorted(A):
  q=1<<(i+1);eq=[q];piv=[]
  for f in F:
   p=next((r for r in f if r&q),None)
   if p is None:continue
   piv.append(p&~1);eq.extend((r^(p if r&q else 0))&~1 for r in f if r!=p)
  R=canon(eq);assert R is not None and piv
  S=canon(eq+[p^piv[0] for p in piv]);assert len(R)==len(S)
 return len(A)
if __name__=='__main__':
 base=Path(sys.argv[1] if len(sys.argv)>1 else 'x57');parent=json.loads((base/'compact57.json').read_text())
 for n,(steps,sha,tree) in CERT.items():
  raw=(base/(n+'.eb.json')).read_bytes();p=parent[n];assert hashlib.sha256(raw).hexdigest()==p['sha256'] and len(raw)*8==p['N'];F,h,g=chart(raw);assert h==p['h0'] and g==p['gauge_original_port'];A=set(range(h))
  for j in p['steps']:F=project(F,j);A.remove(j)
  assert digest(F)==p['final_sha256'];a=anchored(F,A)
  for j in steps:assert j in A;F=single(F,j);A.remove(j)
  assert digest(F)==sha and replay(F,A,tree);print(n,'anchors checked',a,'remaining',len(A),'UNSAT')
