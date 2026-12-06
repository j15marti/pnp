"""Finite checks for M49-LNI: local monotone inversion. No external dependencies."""
from itertools import product, permutations
from math import log2
import random

def h2(p):
    return -sum(t*log2(t) for t in (p,1-p) if t)
def ent_counts(counts):
    n=sum(counts)
    return -sum(c/n*log2(c/n) for c in counts if c)
def le(x,y): return (x & y)==x

def run():
    counts={'pairwise_vs_dnf':0,'exact_block':0,'entropy':0,'chain':0,'monotone_estimator':0}
    # Pairwise order criterion vs explicit monotone DNF interpolator.
    rng=random.Random(4907)
    for n in range(1,5):
        X=list(range(1<<n))
        for _ in range(250):
            r=rng.randrange(1,5)
            Z=[rng.randrange(1<<r) for x in X]
            S=[rng.randrange(1<<n)|(1<<i) for i in range(n)]
            for i in range(n):
                positives=[((x&S[i]) | (Z[x]<<n)) for x in X if not(x>>i&1)]
                negatives=[((x&S[i]) | (Z[x]<<n)) for x in X if x>>i&1]
                criterion=not any(le(a,b) for a in positives for b in negatives)
                pred=lambda y:any(le(a,y) for a in positives)
                assert criterion==all(pred((x&S[i])|(Z[x]<<n))== (not(x>>i&1)) for x in X)
                counts['pairwise_vs_dnf']+=1
    # Binary deficit code and local threshold construction.
    for n in range(1,11):
        for b in range(1,n+1):
            for x in range(1<<n):
                for i in range(n):
                    start=(i//b)*b; stop=min(n,start+b); width=stop-start
                    vals=[(x>>j)&1 for j in range(start,stop)]
                    deficit=width-sum(vals)
                    val=(sum(vals)-(x>>i&1)+deficit >= width)
                    assert val==(not(x>>i&1))
                    counts['exact_block']+=1
    # Every source partition into one-bit summaries for n=3, all fixed raw support tuples.
    # For each state use optimal local monotone predictor via all monotone truth tables
    # on support sizes <=3. The error can be nonzero. Test conditional entropy bound.
    n=3; X=list(range(1<<n)); monos={}
    for b in range(1,n+1):
        monos[b]=[f for f in range(1<<(1<<b)) if all(not(le(a,c) and (f>>a&1) and not(f>>c&1)) for a in range(1<<b) for c in range(1<<b))]
    def pack(x,inds): return sum(((x>>j)&1)<<a for a,j in enumerate(inds))
    for code in range(1<<(1<<n)):
        states=[[x for x in X if (code>>x&1)==z] for z in range(2)]
        Hz=ent_counts([len(s) for s in states])
        # Choose state-dependent supports and monotone decoders, with optimal errors.
        for _ in range(12):
            rhs=0.; avg_b=0.; avg_e=0.
            for z,F in enumerate(states):
                if not F: continue
                wz=len(F)/len(X)
                for i in range(n):
                    inds=[j for j in range(n) if j==i or rng.randrange(2)]
                    b=len(inds); k=inds.index(i)
                    f=min(monos[b],key=lambda f:sum((f>>pack(x,inds)&1)==(x>>i&1) for x in F))
                    err=sum((f>>pack(x,inds)&1)==(x>>i&1) for x in F)/len(F)
                    err0=sum((f>>(pack(x,inds)&~(1<<k))&1)==(x>>i&1) for x in F)/len(F)
                    assert err0<=err
                    counts['monotone_estimator']+=1
                    rhs+=wz*(1-h2(err0))/b
                    avg_b+=wz*b/n; avg_e+=wz*err/n
            assert Hz+1e-9>=rhs
            assert Hz*avg_b+1e-9>=n*(1-h2(avg_e))**2 if avg_e<=.5 else True
            counts['entropy']+=1
    # Block chain packing: all different block weights yield a conflicting direction if same code.
    for widths in [(1,1,1),(2,2),(3,3),(1,2,3),(3,4,2)]:
        vectors=list(product(*(range(b+1) for b in widths)))
        for a in vectors:
            for b in vectors:
                if a==b: continue
                # A differing block has strictly comparable nested representatives.
                assert any(le((1<<u)-1,(1<<v)-1) and u<v or le((1<<v)-1,(1<<u)-1) and v<u for u,v in zip(a,b))
                counts['chain']+=1
    print(counts, 'total',sum(counts.values()),'assertion failures 0')

if __name__=='__main__': run()
