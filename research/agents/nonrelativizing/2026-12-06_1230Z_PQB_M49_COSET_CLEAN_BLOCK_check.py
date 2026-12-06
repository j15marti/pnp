from itertools import permutations, product
from collections import deque, Counter
from math import comb

E=tuple(range(5))
def mul(a,b): return tuple(b[a[i]] for i in range(5))
def inv(a): return tuple(a.index(i) for i in range(5))
def parity(a): return sum(a[i]>a[j] for i in range(5) for j in range(i+1,5))%2
G=[a for a in permutations(range(5)) if parity(a)==0]
A=(1,2,3,4,0)
assert A in G and all(A[i]!=i for i in range(5))
def conj(c,u):return mul(mul(c,u),inv(c))
counts=Counter()
for u in G:
 if u==E:continue
 # Find a fixed gadget using conjugates of u; no unknown word is inspected.
 q=deque([E]); paths={E:()}
 while q and A not in paths:
  z=q.popleft()
  for c in G:
   v=mul(z,conj(c,u))
   if v not in paths: paths[v]=paths[z]+(c,);q.append(v)
 assert A in paths
 for v in G:
  z=E
  for c in paths[A]:z=mul(z,conj(c,v))
  if v==u: assert z==A
  if v==E: assert z==E
  counts['gadget_evaluations']+=1
# two repeated blocks, exhaustive candidates, test every clean block and threshold
for word in product([E,A,inv(A)],repeat=2):
 L=len(word);g=mul(*word);rep=word*2
 for h in product(range(5),repeat=5):
  bad=[h[i+1]!=rep[i][h[i]] for i in range(4)]
  clean=[b for b in range(2) if not any(bad[b*L:(b+1)*L])]
  if sum(bad)<2: assert clean
  for b in clean:
   assert h[(b+1)*L]==g[h[b*L]]
   if g==E:assert h[(b+1)*L]==h[b*L]
   if all(g[x]!=x for x in range(5)):assert h[(b+1)*L]!=h[b*L]
  counts['candidate_paths']+=1
# Exact volume of word sources compatible with fixed coset path.
for h in product(range(5),repeat=3):
 hist=Counter(sum(h[i+1]!=w[i][h[i]] for i in range(2)) for w in product(G,repeat=2))
 for k in range(3):
  assert hist[k]==comb(2,k)*12**(2-k)*48**k
  counts['fiber_counts']+=1
# Uniform conditional marginal: for each desired total and each missing coordinate,
# exactly one missing group element completes any assigned other two.
for target in [E,A]:
 for missing in range(3):
  for x,y in product(G,repeat=2):
   v=[None]*3;it=iter([x,y])
   for i in range(3):
    if i!=missing:v[i]=next(it)
   left=E;right=E
   for i in range(missing):left=mul(left,v[i])
   for i in range(missing+1,3):right=mul(right,v[i])
   v[missing]=mul(mul(inv(left),target),inv(right))
   assert mul(mul(v[0],v[1]),v[2])==target
   counts['missing_coordinate_controls']+=1
# One error per long block spoofs equality despite arbitrarily small defect density.
for L in range(1,129):
 w=[E]*(L-1)+[A];h=[0]*(2*L+1)
 assert sum(h[i+1]!=g[h[i]] for i,g in enumerate(w*2))==2
 assert h[0]==h[L]==h[2*L]
 counts['density_counterexamples']+=1
print(dict(counts)); print('Total cases:',sum(counts.values()))
