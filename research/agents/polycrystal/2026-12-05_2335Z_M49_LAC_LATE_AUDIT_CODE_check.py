"""Finite controls for late-audit code (LAC), not an asymptotic proof."""
from itertools import combinations
from collections import Counter
from fractions import Fraction as F
import random
rng=random.Random(49)
D=6; r=2; masks=(0b000111,0b111000); Y=range(1<<D); qs=range(1<<r)
def parity(x): return x.bit_count()&1
def V(y): return sum(parity(y&m)<<i for i,m in enumerate(masks))
def sign(q,y): return 1-2*parity(q&V(y))
checks=Counter()
for n in range(3):
 for S in combinations(range(D),n):
  fibers={}
  for y in Y:
   key=tuple((y>>i)&1 for i in S)
   fibers.setdefault(key,Counter())[V(y)]+=1
  for c in fibers.values():
   assert len(c)==4 and len(set(c.values()))==1
   checks['uniform code fibers']+=1
# t=1, v=1, t'=1. Exact orthogonal audit masks; finite replay controls.
for _ in range(100):
 tag=[rng.randrange(2) for y in Y]; early=[rng.randrange(D) for a in range(2)]
 addr={(a,z,q):rng.randrange(D) for a in range(2) for z in range(2) for q in qs}
 out={(a,z,q,b):rng.choice([-1,1]) for a,z,q in addr for b in range(2)}
 full=0; covered=0; hs=F(0); ms=F(0)
 for y in Y:
  a=tag[y];z=(y>>early[a])&1
  for q in qs:
   j=addr[a,z,q]; b=(y>>j)&1
   full+=out[a,z,q,b]*sign(q,y)
  for S in range(D):
   h=0;m=0
   for q in qs:
    j=addr[a,z,q]
    if j==S:
     h+=1;m+=out[a,z,q,(y>>j)&1]*sign(q,y);covered+=1
   hs+=F(h,4);ms+=F(m,4)
   # fixed tag, early transcript and sampled bit predict g(q); verify list inequality
   for aa in range(2):
    zz=(y>>early[aa])&1
    pred=[out[aa,zz,q,(y>>S)&1] if addr[aa,zz,q]==S else 0 for q in qs]
    H=sum(x*x for x in pred)
    cor=[sum(pred[q]*(1-2*parity(q&v)) for q in qs) for v in qs]
    assert sum(c*c for c in cor)==4*H
    checks['orthogonal list controls']+=1
 assert hs==F(len(Y),1) and ms==F(full,4)
 assert covered==len(Y)*4
 checks['sample replay identities']+=1
print(dict(checks))
