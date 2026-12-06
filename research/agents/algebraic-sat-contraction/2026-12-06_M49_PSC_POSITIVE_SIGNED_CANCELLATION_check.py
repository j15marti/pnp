"""ASC-M49-PSC finite controls. Exact arithmetic; no assumed SAT solver."""
from fractions import Fraction as F
from itertools import product
from math import prod

def bits(n): return list(product((0,1),repeat=n))
def mle(fn,z):
    return sum((prod(p if b else 1-p for b,p in zip(a,z)) for a in bits(len(z)) if fn(a)),F(0))
def check():
    counts={k:0 for k in ('positive_weight','signed_slice','relative_decode','rectangles','prefix_communication','cnf_parity')}
    # Exact positive weighted-count reduction; includes zero probabilities.
    for n in range(1,4):
      B=bits(n)
      for table in range(1<<len(B)):
       for z in product((F(0),F(1,3),F(1,2),F(1)),repeat=n):
        D=prod(p.denominator for p in z)
        A=sum(prod(p.numerator if a_i else p.denominator-p.numerator for a_i,p in zip(a,z)) for j,a in enumerate(B) if table>>j&1)
        assert mle(lambda a:table>>B.index(a)&1,z)==F(A,D)
        counts['positive_weight']+=1
    # Test actual branch truth-table counts, then formula for signed slice.
    for m in range(1,4):
      for c in range(2**m+1):
       for K in range(2**m+1):
        for k in range(0,5):
         delta=F(1,2**k); n=m+k+1
         A=B=0
         for a in range(2**m):
          for d in range(2**(k+1)):
           A+=(a<c and d<2**k+1)
           B+=(a<K and d==0)
         val=((1+delta)*B-delta*A)/2**n
         assert val==(1+delta)*F(K-c,2**n)
         assert (val==0)==(c==K) and (val>0)==(K>c)
         counts['signed_slice']+=1
    for m in range(1,7):
      for x in bits(m):
       for u in bits(m):
        z=[F(2,3) if a else F(1,2) for a in u]
        v=prod(p if b else 1-p for p,b in zip(z,x)); norm=prod(1-p for p in z)
        k=sum(a*b for a,b in zip(x,u)); assert v/norm==2**k
        for rel in (F(3,4),F(1),F(5,4)):
         candidates=[j for j in range(m+1) if F(3,4)*2**j<=rel*v/norm<=F(5,4)*2**j]
         assert candidates==[k]
         counts['relative_decode']+=1
    # Exhaust all rectangles and Bob-local output signs, using the squared Hadamard bound.
    for m in range(1,4):
      N=2**m
      for A in range(1,1<<N):
       for g in product((-1,0,1),repeat=N):
        b=sum(t!=0 for t in g)
        if not b: continue
        total=sum(g[y]*(-1 if (x&y).bit_count()%2 else 1) for x in range(N) if A>>x&1 for y in range(N))
        assert total**2<=N*A.bit_count()*b
        counts['rectangles']+=1
    # Enumerate all one-bit state maps for 3 source bits and optimal Bob signs.
    m=3; N=1<<m
    for state in range(1<<N):
     adv=sum(abs(sum((-1 if (x&u).bit_count()%2 else 1) for x in range(N) if (state>>x&1)==s)) for s in (0,1) for u in range(N))
     assert adv**2<=2*N**3
     counts['prefix_communication']+=1
    # Check AND and XOR clause encodings directly, plus exact parity for all assignments.
    for a,b,c in bits(3):
     AND=((not c) or a) and ((not c) or b) and ((not a) or (not b) or c)
     XOR=(a or b or not c) and (a or not b or c) and (not a or b or c) and (not a or not b or not c)
     assert bool(AND)==(c==(a&b)); assert bool(XOR)==(c==(a^b)); counts['cnf_parity']+=2
    for m in range(1,7):
     for x in bits(m):
      for u in bits(m):
       p=0
       for a,b in zip(x,u): p^=a&b
       assert p==sum(a*b for a,b in zip(x,u))%2
       counts['cnf_parity']+=1
    print(counts); print('total',sum(counts.values()),'all passed')
if __name__=='__main__': check()
