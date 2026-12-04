from itertools import combinations
from random import Random

m=4
spaces={frozenset([0])}
for _ in range(m):
    spaces |= {frozenset(C|{c^v for c in C}) for C in list(spaces) for v in range(1<<m)}
cnt=closed=majcount=0
for C in spaces:
    if len(C)==16: continue
    nz=list(C-{0})
    r=max(len(S) for j in range(len(nz)+1) for S in combinations(nz,j)
          if all(not (a&b) for a,b in combinations(S,2)))
    arr=sorted(C)
    for mask in range(1,1<<len(arr)):
        S=[x for i,x in enumerate(arr) if mask>>i&1]
        for p in range(1<<m):
            A={x^p for x in S}
            if all((x&y) in A for x in A for y in A):
                assert len(A)<=2**r
                closed+=1
            cnt+=1
        A=set(S)
        if all(((a&b)|(b&c)|(a&c)) in A for a,b,c in combinations(A,3)):
            assert len(A)<=2**r
            majcount+=1
rng=Random(20261204)
G=[rng.getrandbits(64) for _ in range(8)]
words=[0]
for g in G: words += [x^g for x in words]
assert len(set(words))==256
assert all(a&b for a,b in combinations(words[1:],2))
B={x for x in range(16) if (x&3)!=3 and (x>>2)!=3}
ac=0
for C in spaces:
    for p in range(16):
        A={x^p for x in C}
        if A<=B:
            assert len(A)<=4
            ac+=1
print('subspaces',len(spaces)-1,'signed subset tests',cnt,'meet closed',closed,
      'majority closed',majcount,'intersecting pairs',255*254//2,'NAND affine subsets',ac)
