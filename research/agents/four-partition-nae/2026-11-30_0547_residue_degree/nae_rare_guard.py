#!/usr/bin/env python3
"""Exact rare E=1 guard construction on independently regenerated BAL-NEAR roots."""
from nae_residue import *

def setbits(v):
 while v:
  b=v&-v;v^=b;yield b.bit_length()-1

def guard_case(F,n,near):
 b=syndrome(F,near);forms,f,xors=solve_affine(n,syndrome_eq(F,b));free={}
 for i,a in enumerate(forms):
  if a>1 and a.bit_count()==1:free.setdefault(a.bit_length()-2,i)
 assert len(free)==f
 u=sum(near[i]<<j for j,i in free.items());assert evalforms(forms,u)==near
 # For even rows only, one forbidden pair is exact. Odd rows never violate.
 # Every non-singleton-support clause has all its support pinned at near values.
 locked=set()
 local=[]
 for c,s in zip(F,b):
  if s:continue
  a,d=[forms[abs(l)-1]^(l<0) for l in c[:2]]
  support=list(setbits((a|d)>>1));local.append((a,d,support))
  if len(support)>1:locked.update(support)
 # Remaining rows are constants or unary energies. Compute at near and after flip.
 def cost(a,d,v):return int(not ((a&((v<<1)|1)).bit_count()%2 or (d&((v<<1)|1)).bit_count()%2))
 C=0;unary={j:[0,0] for j in range(f) if j not in locked}
 for a,d,s in local:
  open_=[j for j in s if j not in locked];assert len(open_)<=1
  if not open_:C+=cost(a,d,u)
  else:
   j=open_[0];unary[j][0]+=cost(a,d,u);unary[j][1]+=cost(a,d,u^(1<<j))
 assert C+sum(x[0] for x in unary.values())==1
 assert all(x[1]>=x[0] for x in unary.values())
 ties={j for j,x in unary.items() if x[0]==x[1]};locked.update(ties)
 for j in ties:C+=unary.pop(j)[0]
 # Paired guards have identical index set; toggle a strictly penalized coordinate.
 assert unary and all(x[1]>x[0] for x in unary.values())
 pivot=next(j for j,x in unary.items() if (x[1]-x[0])%2)
 a,d=unary.pop(pivot);locked.add(pivot)
 rem=len(unary);assert rem==f-len(locked)
 minE=[C+a+sum(x[0] for x in unary.values()),C+d+sum(x[0] for x in unary.values())];assert minE[0]==1 and minE[1]>1
 # Exact counts for E=1 and capped residue cells by original assignment preserving DP.
 K=n*n;hist=Counter(x[1]-x[0] for x in unary.values());caps=[]
 for E in minE:
  dp=[0]*8;dp[E%8]=1
  for x in unary.values():
   delta=x[1]-x[0];dp=[min(K,dp[j]+dp[(j-delta)%8]) for j in range(8)]
  caps.append(dp)
 assert caps==[[K]*8,[K]*8]
 pins=sorted((free[j]+1,near[free[j]]) for j in locked)
 no=[(i,bit^(i==free[pivot]+1)) for i,bit in pins]
 # Verify original-coordinate guard independence and no hidden multiplicity; GE independently after adding pins.
 for guard,E in [(pins,minE[0]),(no,minE[1])]:
  ff,fr,_=solve_affine(n,syndrome_eq(F,b)+[(1<<(i-1),bit) for i,bit in guard]);assert fr==rem
  w=near if guard==pins else evalforms(forms,u^(1<<pivot));assert all(w[i-1]==bit for i,bit in guard) and syndrome(F,w)==b and energy(F,w)==E
 return dict(syndromeHash=H(''.join(map(str,b))),original_f=f,pin_count=len(pins),guard_yes=pins,guard_no=no,residual_f=rem,minimums=minE,E1_counts=[1,0],residue8_caps=caps,penalty_histogram=hist,unary_factors=len(unary),locked_nontrivial=len(locked)-len(ties)-1,ties=len(ties),gaussian_xors=xors)

def main():
 start=time.monotonic();out=[]
 for extra in [0,4,16,64,256]:
  for sat in [False,True]:
   _,_,F,n,near,_=common(extra,sat);r=guard_case(F,n,near);r.update(id=f'BAL-NEAR-{extra}-'+('SAT' if sat else 'UNSAT'),n=n,N=len(dimacs(F,n))*8,sha256=H(dimacs(F,n)))
   print({k:v for k,v in r.items() if k not in ('guard_yes','guard_no','residue8_caps','sha256','syndromeHash')});out.append(r)
 result=dict(rows=out,wall_seconds=time.monotonic()-start,peak_rss_kib=resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
 with open('/mnt/data/nae_rare_guard_results.json','w') as f:json.dump(result,f,indent=2)
 print('runtime',result['wall_seconds'],'peak RSS',result['peak_rss_kib'])
if __name__=='__main__':main()
