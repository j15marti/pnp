# Python 3, networkx. Reconstruct certified lifts and check original-row inverse.
import networkx as nx
import hashlib, itertools, math, json, random
from collections import Counter
from fractions import Fraction
def build(H):
 g=len(H); n=18*g
 assert set(H)==set(range(g)) and all(H.degree(v)==3 for v in H) and nx.is_connected(H)
 F=[(-(i+1),(i+1)%n+1,(i+2)%n+1) for i in range(n)]
 for v in H:
  for r in range(3): F.append(tuple(-(18*v+r+3*j+1) for j in range(3)))
 nbr={v:sorted(H[v]) for v in H}; Z=[1,3,5]; O=[0,2,4,6,7,8]
 for v in H:
  for j,w in enumerate(nbr[v]):
   k=nbr[w].index(v)
   F.append((-(18*v+9+Z[j]+1),-(18*v+9+O[j]+1),-(18*w+9+O[3+k]+1)))
 assert len(F)==4*n//3 and all(len(set(map(abs,c)))==3 for c in F)
 assert Counter(l for c in F for l in c)==Counter({s*i:2 for i in range(1,n+1) for s in [-1,1]})
 A=[sum(1<<(abs(l)-1) for l in c) for c in F]
 I=[]
 def delta(j): return (1<<(j%n))^(1<<((j+1)%n))
 for v in range(g):
  off=18*v; local=[]
  for i in range(9):
   a=off+i%3; p=1<<(n+3*v+i%3)
   q=p^delta(a+3) if i<3 else p^delta(a)^delta(a+3) if i<6 else p^delta(a)
   local.append(q)
  I.extend(local)
  I.extend(q^delta(off+i)^delta(off+i+3)^delta(off+i+6) for i,q in enumerate(local))
 load=[0]*len(A)
 for i,q in enumerate(I):
  y=0
  while q:
   b=q&-q; q^=b; j=b.bit_length()-1; y^=A[j]; load[j]+=1
  assert y==1<<i
 assert max(load)<=10
 def valid(x): return all(any(bool(x>>(abs(l)-1)&1)==(l>0) for l in c) for c in F)
 assert valid(0)
 patterns=[sum(1<<i for i in range(9) if i not in zs) for zs in (Z,[2,4,6])]
 def witness(mask): return sum((patterns[mask>>v&1]|(patterns[0]<<9))<<(18*v) for v in range(g))
 for p in patterns:
  assert p&1 and p>>8&1 and all((p>>i)&3 for i in range(8))
  assert all(any(not(p>>(r+3*j)&1) for j in range(3)) for r in range(3))
 tested=0
 for w in range(1<<g) if g<=12 else [0,(1<<g)-1,*[1<<v for v in range(g)]]:
  assert valid(witness(w)); tested+=1
 data=(f'p cnf {n} {len(F)}\n'+''.join(' '.join(map(str,c))+' 0\n' for c in F)).encode()
 h=None
 if g<=16:
  h=min(Fraction(sum((u in S)!=(v in S) for u,v in H.edges),len(S)) for k in range(1,g//2+1) for t in itertools.combinations(H,k) for S in [set(t)])
 return dict(n=n,N=8*len(data),sha256=hashlib.sha256(data).hexdigest(),max_load=max(load),quotient_h=str(h),nonzero_defect_floor=math.ceil(n/20),sat_floor=str(2**g+1),cube_checks=tested)
if __name__=='__main__':
 graphs=[nx.complete_graph(4),nx.complete_bipartite_graph(3,3),nx.cubical_graph(),nx.petersen_graph()]
 for g in [22,62,202,606]: graphs.append(nx.random_regular_graph(3,g,seed=100+g))
 print(json.dumps([build(H) for H in graphs],indent=2))
