#!/usr/bin/env python3
"""Finite tests of compressed lex-interval projection and adaptive output guards."""
from itertools import product
from random import Random
from bisect import bisect_right
from fractions import Fraction

# A run mask is represented by sorted, disjoint half-open intervals of ones.
def runs(bits):
    out=[]
    for i,b in enumerate(bits):
        if b:
            if out and out[-1][1]==i: out[-1]=(out[-1][0],i+1)
            else: out.append((i,i+1))
    return tuple(out)

def bit(mask,i):
    # Binary search directly over interval endpoints; no decompression.
    j=bisect_right(mask,(i,float('inf')))-1
    return int(j>=0 and mask[j][0]<=i<mask[j][1])

def first_diff(a,b,start,stop):
    endpoints={start}
    for s,e in a+b:
        if start<s<stop: endpoints.add(s)
        if start<e<stop: endpoints.add(e)
    for i in sorted(endpoints):
        if i<stop and bit(a,i)!=bit(b,i): return i
    return None

def compare(a,b,start,stop):
    i=first_diff(a,b,start,stop)
    return 0 if i is None else bit(a,i)-bit(b,i)

def completions(fixed,R,default):
    """Encode the extremal full completion of a sparse partial assignment."""
    if default==0:
        out=[]
        for i in sorted(i for i,v in fixed.items() if v==1):
            if out and out[-1][1]==i: out[-1]=(out[-1][0],i+1)
            else: out.append((i,i+1))
        return tuple(out)
    out=[]; a=0
    for i in sorted(i for i,v in fixed.items() if v==0):
        if a<i: out.append((a,i))
        a=i+1
    if a<R: out.append((a,R))
    return tuple(out)

def extends_interval(lo,hi,R,observations):
    fixed={}
    for i,b in observations:
        if not (0<=i<R and b in (0,1)): return False
        if i in fixed and fixed[i]!=b: return False
        fixed[i]=b
    p=first_diff(lo,hi,0,R)
    if p is None: return all(bit(lo,i)==b for i,b in fixed.items())
    if bit(lo,p)!=0 or bit(hi,p)!=1: return False
    if any(i<p and bit(lo,i)!=b for i,b in fixed.items()): return False
    # With prefix equal to the common prefix, choose branch 0 or 1 at p.
    if fixed.get(p,0)==0:
        mx=completions(fixed,R,1)
        if compare(mx,lo,p+1,R)>=0: return True
    if fixed.get(p,1)==1:
        mn=completions(fixed,R,0)
        if compare(mn,hi,p+1,R)<=0: return True
    return False

def tree(rng,R,depth):
    if depth==0 or rng.random()<.17: return rng.randrange(2)
    return (rng.randrange(R),tree(rng,R,depth-1),tree(rng,R,depth-1))

def evaluate(t,bits):
    while isinstance(t,tuple):
        i,l,r=t;t=(l,r)[bits[i]]
    return t

def leaves(t,observations=()):
    if not isinstance(t,tuple):
        yield (t,observations);return
    i,l,r=t
    yield from leaves(l,observations+((i,0),))
    yield from leaves(r,observations+((i,1),))

def allowed_prefix(actual,prefix,lower):
    # Fresh-query tree: only the actual common prefix needs its certified bits
    # matched; off-path facts can be chosen freely. Here test the stronger
    # direct condition that a deviation on the common prefix cannot lie.
    for a,b in zip(actual,prefix):
        if a!=b:
            return (b==0 and lower) or (b==1 and not lower)
    return True

def main():
    rng=Random(20261204);projections=guards=prefix_tests=huge=0
    for R in range(1,6):
        words=list(product((0,1),repeat=R));masks=[runs(w) for w in words]
        for a in range(len(words)):
            for z in range(a,len(words)):
                for part in product((-1,0,1),repeat=R):
                    obs=tuple((i,b) for i,b in enumerate(part) if b!=-1)
                    expect=any(all(w[i]==b for i,b in obs) for w in words[a:z+1])
                    assert extends_interval(masks[a],masks[z],R,obs)==expect
                    projections+=1
        for actual in words:
            for d in range(R+1):
                for prefix in product((0,1),repeat=d):
                    if allowed_prefix(actual,prefix,True):
                        assert prefix+(0,)*(R-d)<=actual;prefix_tests+=1
                    if allowed_prefix(actual,prefix,False):
                        assert prefix+(1,)*(R-d)>=actual;prefix_tests+=1
    for _ in range(4000):
        R=rng.randint(1,10);a=rng.randrange(1<<R);z=rng.randrange(a,1<<R)
        bits=lambda x: tuple((x>>i)&1 for i in reversed(range(R)))
        lo,hi=runs(bits(a)),runs(bits(z));t=tree(rng,R,rng.randint(0,6))
        possible={v for v,obs in leaves(t) if extends_interval(lo,hi,R,obs)}
        expect={evaluate(t,bits(x)) for x in range(a,z+1)}
        assert possible==expect;guards+=1
    # Binary clocks with >100-bit addresses, no expanded strings.
    R=2**120
    lo=((R-4,R-3),);hi=((R-4,R),)
    for _ in range(1000):
        j=rng.randrange(R-4)
        assert extends_interval(lo,hi,R,[(j,0),(R-4,1)])
        assert not extends_interval(lo,hi,R,[(j,1)])
        assert not extends_interval(lo,hi,R,[(R-4,0)])
        assert not extends_interval(lo,hi,R,[(j,0),(j,1)])
        huge+=4
    c=Fraction(6,5);d=Fraction(1,2)
    assert ((c+2)/(c*c)-c)/2-d==Fraction(1,90)
    print(f'projection comparisons={projections:,}; adaptive guards={guards:,}; prefix inequalities={prefix_tests:,}; 120-bit clock checks={huge:,}; failures=0')

if __name__=='__main__':main()
