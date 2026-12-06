from itertools import product, combinations
from math import comb, log2

# Difference syndrome of the g block parities (last block reference).
def syndrome(x,g,L):
    p=[((x>>(i*L))&((1<<L)-1)).bit_count()%2 for i in range(g)]
    return sum((p[i]^p[-1])<<i for i in range(g-1))

def expansion(g,L,t):
    h=L//2
    a=[1<<(L-1)]+[comb(L,h+j) for j in range(1,min(t,L-h)+1)]
    coeff=[1]+[0]*t
    for _ in range(g-1):
        coeff=[sum(coeff[j-i]*a[i] for i in range(min(j,len(a)-1)+1)) for j in range(t+1)]
    return (1<<L)*sum(coeff)

def test_expansion():
    cases=0
    for g,L in [(2,1),(3,1),(4,1),(2,3),(3,3),(4,3),(2,5)]:
        N=g*L; mask=(1<<L)-1
        A=[x for x in range(1<<N) if all(((x>>(i*L))&mask).bit_count()<=L//2 for i in range(g-1))]
        D=[sum(mask<<(i*L) for i in range(g) if (v>>i)&1) for v in range(1<<g) if v.bit_count()%2==0]
        counts={}
        for a in A:
            for d in D:
                counts[a^d]=counts.get(a^d,0)+1
        assert len(counts)==1<<N and set(counts.values())=={1}
        for t in range(N+1):
            observed=sum(sum(max(0,((x>>(i*L))&mask).bit_count()-L//2) for i in range(g-1))<=t for x in range(1<<N))
            assert expansion(g,L,t)==observed
            cases+=1
    return cases

# For >=3 active syndromes, a valid one-probe fiber must lie within
# disjoint one-hot literal patterns. Enumerate all chosen coordinates,
# signs and selected syndromes for small g,L. For k=2 use one literal.
def test_one_probe():
    cases=0
    for g,L in [(2,1),(2,3),(3,2),(3,3),(4,2)]:
        N=g*L; Q=1<<(g-1); cap=1<<(N-g+1)
        # A literal-pattern and syndrome determine the entire maximal fiber component.
        for k in range(2,min(Q,N)+1):
            if k>4: break # finite checker only; proof handles all k
            width=1 if k==2 else k
            for coords in combinations(range(N),width):
                for signs in range(1<<width):
                    # All k syndrome groups have different patterns; max over
                    # distinct syndromes via exhaustive assignments for Q<=8.
                    hist=[[0]*Q for _ in range(k)]
                    for x in range(1<<N):
                        z=sum(((x>>j)&1)<<i for i,j in enumerate(coords))^signs
                        if k==2: idx=z
                        elif z.bit_count()==1: idx=z.bit_length()-1
                        else: continue
                        hist[idx][syndrome(x,g,L)]+=1
                    # All syndrome choices yield no more than the sum of per-pattern maxima.
                    # This is a stronger bound than enforcing distinct syndrome choices.
                    assert sum(max(row) for row in hist)<=cap
                    cases+=1
    return cases

# Product unit-vector tiling, with one read per group for complement-pair membership.
def cache(p, sizes):
    out=[]; offset=0
    for g in sizes:
        a=(p>>offset)&((1<<g)-1); offset+=g
        k=1<<(g.bit_length()-1)
        sig=0
        for i in range(k):
            if (a>>i)&1: sig^=i
        out.append(a^(1<<sig))
    return tuple(out)

def is_candidate(y,c,sizes):
    offset=0; indices=[]
    for v,g in zip(c,sizes):
        z=((y>>offset)&((1<<g)-1))^v
        if z.bit_count()!=1 or z.bit_length()>(1<<(g.bit_length()-1)): return None
        indices.append(offset+z.bit_length()-1); offset+=g
    return indices

def test_product():
    checks=0
    for sizes in [(3,), (4,), (3,3),(3,4),(4,4),(3,3,3)]:
        g=sum(sizes); mask=(1<<g)-1
        caches={p:cache(p,sizes) for p in range(1<<g)}
        assert len(set(caches.values()))==1<<(g-sum(a.bit_length()-1 for a in sizes))
        for p,c in caches.items():
            for y in range(1<<g):
                opts=[(a,idx) for a in (y,y^mask) if (idx:=is_candidate(a,c,sizes)) is not None]
                assert len(opts)<=1
                ok=False
                if opts:
                    a,idx=opts[0];ok=all(((p^a)>>i)&1==0 for i in idx)
                assert ok==(p==y or p==(y^mask))
                checks+=1
    return checks

if __name__=='__main__':
    print('transversal/expansion parameter checks:',test_expansion())
    print('one-probe maximal-pattern checks:',test_one_probe())
    print('product tiling decision checks:',test_product())
    print('exact no-saving thresholds (largest t with expansion<2|A|):')
    for g,L in [(4,31),(8,127),(8,511),(8,2047),(16,8191),(32,8191)]:
        # Avoid huge integer convolutions in this illustrative range.
        base=1<<(g*L-g+1); t=0
        while t<64 and expansion(g,L,t+1)<2*base:t+=1
        print(g,L,t)
