from itertools import product
from math import ceil, log, log2
from fractions import Fraction

def check(d):
    L=1<<d; mask=(1<<L)-1
    inputs=[sum(((j>>i)&1)<<j for j in range(L)) for i in range(d)]
    wires=[0,mask]+inputs
    easy=set(wires)
    for a,b,g in product(wires,wires,range(16)):
        y=0
        for j in range(L): y|=((g>>(((a>>j)&1)*2+((b>>j)&1)))&1)<<j
        easy.add(y)
    far=-1; canonical=None
    for y in range(1<<L):
        r=min((y^z).bit_count() for z in easy)
        if r>far: far,canonical=r,y
    positives=[z for z in easy if z & (mask^canonical)==0]
    negatives=[z for z in easy if z & canonical==0]
    pairs=0; covermax=0
    for a,b in product(positives,negatives):
        assert a&b==0
        coverage=(a|b).bit_count()
        assert coverage<=L-2*far
        covermax=max(covermax,coverage);pairs+=1
    return d,L,len(easy),canonical,far,pairs,covermax

for d in (2,3,4): print('finite',check(d))
count=0
for n in range(16,201):
    ell=(n+1).bit_length() # ceil(log2(n+2))
    for h in range(1,13):
        s=n**h; l=(s+1).bit_length()
        L0=64*s*l*ell**2; d=(L0-1).bit_length(); L=1<<d
        if d>n: continue
        w=(s+d+1).bit_length() # ceil(log2(s+d+2))
        K=s*(4+2*w)+w
        assert 8*ell**2*K<=L
        assert K*log(2)<2*L/ell**2
        count+=1
print('parameter checks', count)
print('FLMV margin', ( (Fraction(6,5)+2)/Fraction(6,5)**2-Fraction(6,5))/2-Fraction(1,2))
# Exact selectivity union bound: each length contributes <= 1/(8*(l+1)^2).
from random import Random
rng=Random(20261204)
threshold=lambda l:l+2*l.bit_length()+3 # ceil(log2(l+1)) == l.bit_length()
# integer probability numerator for a particular length, before summing.
for l in range(10001):
    assert 8*(l+1)**2 <= 1<<(threshold(l)-l)
# Sum_{k>=1}1/k^2 < 2 (integral bound), total bad mass < 1/4.
checks=0; targets=0
for trial in range(30):
    M=16; mask=(1<<M)-1
    descriptors=[]
    for l in range(5):
        for j in range(1<<l):
            support=rng.randrange(1<<M); pred=rng.randrange(1<<M)&support
            descriptors.append((l,support,pred))
    for y in range(1<<M):
        if all(support.bit_count()<threshold(l) or ((y^pred)&support)!=0 for l,support,pred in descriptors):
            targets+=1
            for l,support,pred in descriptors:
                if ((y^pred)&support)==0: assert support.bit_count()<=threshold(l)-1
                checks+=1
            break
    else: raise AssertionError('no target')
print('selective families',targets,'descriptor checks',checks,'threshold checks',10001)
