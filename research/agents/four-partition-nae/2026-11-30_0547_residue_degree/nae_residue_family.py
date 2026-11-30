#!/usr/bin/env python3
from nae_residue import *

def family(f):
 g=f+2;F=[]
 for i in range(g):
  a,b,c=3*i+1,3*i+2,3*i+3;an=3*((i+1)%g)+1
  F.extend([[an,b,c],[a,-b,-c],[-a,b,-c],[-a,-b,c]])
 n=3*g;check(F,n)
 # Explicit graph connectivity
 adj=[set() for _ in range(n)]
 for c in F:
  ids=[abs(l)-1 for l in c]
  for i in ids:adj[i].update(ids)
 todo=[0];seen={0}
 while todo:
  for i in adj[todo.pop()]-seen:seen.add(i);todo.append(i)
 assert len(seen)==n
 base=[0,0,1]*g;base[2]=0;no=base.copy();no[5]=0
 pins=[(i+1,x) for i,x in enumerate(base) if i%3!=2 or i<6]
 neg=[(i,x^(i==6)) for i,x in pins]
 return F,n,base,no,pins,neg

def main():
 start=time.monotonic();out=[];checks=0
 for f in (2,4,8,16,32,64,128,512,1024):
  F,n,yes,no,pins,neg=family(f)
  assert energy(F,[0,0,1]*(f+2))==0
  for y,E in [(yes,1),(no,2)]:
   assert energy(F,y)==E
   words=range(1<<f) if f<=8 else [0,(1<<f)-1]+[1<<i for i in range(f)]
   for u in words:
    x=y.copy()
    for j in range(f):x[3*(j+2)+2]=1^(u>>j&1)
    assert energy(F,x)==E+u.bit_count();checks+=1
  K=n*n;qs=list(sorted({q for q in (2,4,8,16,f//2) if 1<=q<=f//2}));satq=[]
  for q in qs:
   p=[0]*q
   for h in range(f+1):p[h%q]+=math.comb(f,h)
   if min(p)>=K:satq.append(q)
   if math.comb(f,f//4)>=K:assert min(p)>=K
  out.append(dict(f=f,n=n,N=len(dimacs(F,n))*8,sha256=H(dimacs(F,n)),pins=pins,neg=neg,saturated_q=satq,tested_q=qs,K=K,central_binomial=str(math.comb(f,f//4))))
 with open('/mnt/data/nae_residue_family_results.json','w') as h:json.dump(dict(rows=out,word_checks=checks,seconds=time.monotonic()-start),h,indent=2)
 print('checks',checks,'largest',[(k,v) for k,v in out[-1].items() if k not in ('pins','neg','central_binomial')])
if __name__=='__main__':main()
