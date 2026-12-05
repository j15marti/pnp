"""Finite controls for M49-ABR. No asymptotic or unrestricted SAT claims."""
from itertools import product, combinations
from collections import defaultdict
from fractions import Fraction
from math import log2, ceil, isclose
import random


def d2(p,q):
    return (p*log2(p/q) if p else 0) + ((1-p)*log2((1-p)/(1-q)) if p<1 else 0)

def choose_list(fiber, known, m, L, k, rng):
    unknown=[j for j in range(m) if j not in known]
    candidates=[(j,v) for j in unknown for v in range(L)]
    # Tests include arbitrary and optimized posterior lists; this acquisition is exponential
    # in m and is only a finite-control oracle, not the constructive runtime claim.
    if not fiber or rng.randrange(3)==0:
        return tuple(sorted(rng.sample(candidates,k)))
    opts=list(combinations(candidates,k))
    scores=[sum(any(x[j]==v for j,v in a) for x in fiber) for a in opts]
    best=max(scores)
    return opts[rng.choice([i for i,s in enumerate(scores) if s==best])]

def exposure_checks(m,L,k,fiber,seed):
    universe=list(product(range(L),repeat=m)); rounds=ceil(m/k)
    # Each transcript is a partition of both actual fiber and reference product.
    frontier=[({},fiber,universe)]; P_hits=[]; KL=0.0; count=0
    rng=random.Random(seed)
    for step in range(rounds):
        nxt=[]; hitmass=0.0
        for known,A,U in frontier:
            if not A: continue
            assert len(U)==L**(m-len(known))
            S=choose_list(A,known,m,L,k,rng)
            new=sorted({j for j,v in S})
            for j in range(m):
                if len(new)>=min(k,m-len(known)): break
                if j not in known and j not in new:new.append(j)
            new=sorted(new)
            hit=lambda x:any(x[j]==v for j,v in S)
            p=Fraction(sum(map(hit,A)),len(A));q=Fraction(sum(map(hit,U)),len(U))
            assert q<=Fraction(k,L)
            assert len(new)==min(k,m-len(known))
            hitmass+=len(A)/len(fiber)*float(p)
            a_bins=defaultdict(list); u_bins=defaultdict(list)
            for x in A:a_bins[tuple(x[j] for j in new)].append(x)
            for x in U:u_bins[tuple(x[j] for j in new)].append(x)
            local=sum(len(a)/len(A)*log2((len(a)/len(A))/(len(u_bins[z])/len(U))) for z,a in a_bins.items())
            assert local+1e-10>=d2(float(p),float(q))
            KL+=len(A)/len(fiber)*local
            for z,a in a_bins.items():nxt.append((dict(known,**{})|dict(zip(new,z)),a,u_bins[z]))
            count+=1
        P_hits.append(hitmass); frontier=nxt
    assert len(frontier)==len(fiber) and all(len(a)==len(u)==1 for _,a,u in frontier)
    deficit=m*log2(L)-log2(len(fiber)); assert isclose(KL,deficit,abs_tol=1e-9)
    avg=sum(P_hits)/rounds
    if avg>k/L:assert deficit+1e-9>=rounds*d2(avg,k/L)
    return count

def dyadic(lo,hi):
    # Entire half-open dyadic interval must lie in [lo,hi).
    b=0
    while True:
        M=2**b; j=(lo.numerator*M+lo.denominator-1)//lo.denominator
        if Fraction(j+1,M)<=hi:return format(j,f'0{b}b') if b else ''
        b+=1

def coding_test(m,L,k,lam):
    # A fixed policy on the all-erasure input: query first k candidate symbols of
    # first unknown block, pad disclosure to k blocks. This policy is deliberately
    # simple; code operates for any deterministic/shared-tape policy.
    codewords={}; intervals=[]
    for x in product(range(L),repeat=m):
        lo,hi=Fraction(0),Fraction(1); hits=0
        for start in range(0,m,k):
            group=x[start:min(start+k,m)]; opts=list(product(range(L),repeat=len(group)))
            weights=[lam if a[0]<k else 1 for a in opts]; Z=sum(weights)
            idx=opts.index(group); p0,p1=Fraction(sum(weights[:idx]),Z),Fraction(sum(weights[:idx+1]),Z)
            old=lo; width=hi-lo; lo,hi=old+width*p0,old+width*p1
            hits+=group[0]<k
        code=dyadic(lo,hi)
        assert len(code)<=ceil(-log2(float(hi-lo)))+2
        # Exact round-trip decode with midpoint in dyadic interval.
        v=Fraction(2*int(code or '0',2)+1,2**(len(code)+1)); decoded=[]
        for start in range(0,m,k):
            opts=list(product(range(L),repeat=min(k,m-start)))
            weights=[lam if a[0]<k else 1 for a in opts]; Z=sum(weights); cum=0
            for a,w in zip(opts,weights):
                if v<Fraction(cum+w,Z):
                    decoded.extend(a); v=(v*Z-cum)/w; break
                cum+=w
        assert tuple(decoded)==x
        codewords[code]=x
    assert len(codewords)==L**m
    codes=sorted(codewords)
    assert all(not b.startswith(a) for a,b in zip(codes,codes[1:]))
    return len(codes)

if __name__=='__main__':
    rng=random.Random(20261205); fibers=nodes=0
    # Exhaustive single-block subsets; random multi-block fibers, cross-block lists.
    for m,L,k,rep in [(1,4,3,15),(2,4,3,140),(3,4,3,120),(4,4,3,35),(3,5,2,50),(4,3,1,30)]:
        universe=list(product(range(L),repeat=m))
        for i in range(rep):
            A=[x for j,x in enumerate(universe) if ((i+1)>>j)&1] if m==1 else rng.sample(universe,rng.randrange(1,len(universe)+1))
            nodes+=exposure_checks(m,L,k,A,rng.randrange(2**31));fibers+=1
    code_count=sum(coding_test(m,L,k,lam) for m,L,k in [(1,4,3),(2,4,3),(4,4,3),(3,5,2),(4,3,1)] for lam in (1,2,5))
    # Exact star sampling law: every even word has L odd neighbors.
    star_checks=0
    for L in range(2,9):
        even=[x for x in range(1<<L) if x.bit_count()%2==0]
        odd=[x for x in range(1<<L) if x.bit_count()%2]
        counts=defaultdict(int)
        for j in odd:
            for i in range(L):counts[j^(1<<i)]+=1
        assert set(counts)==set(even) and all(v==L for v in counts.values())
        star_checks+=len(even)
    # Zero-summary upper bound: random list, all odd mismatch patterns.
    threshold_checks=0
    for L in range(2,9):
        for k in range(1,L):
            lists=list(combinations(range(L),k))
            probs=[]
            for bits in range(1<<L):
                if bits.bit_count()%2==0:continue
                p=Fraction(sum(any(bits>>i&1 for i in a) for a in lists),len(lists)); assert p>=Fraction(k,L);probs.append(p);threshold_checks+=1
            assert min(probs)==Fraction(k,L)
    print(f'fibers={fibers}; adaptive exposure nodes={nodes}; exact prefix code roundtrips={code_count}; star sampling checks={star_checks}; zero-summary threshold checks={threshold_checks}; failures=0')
    for gamma in [.76,.8,.9,.99,1]:print(f'gamma={gamma:.2f}, lower bits/block={d2(gamma,.75)/3:.9f}')
