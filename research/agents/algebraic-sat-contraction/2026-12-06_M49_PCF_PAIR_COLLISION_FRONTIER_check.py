"""M49-PCF: exact finite checks for pair-collision affine-query frontiers.
Run with Python 3.10+. No external dependencies. Asymptotic proofs in report.
"""
from collections import Counter
from functools import lru_cache
from itertools import combinations
from math import comb, isqrt
from random import Random

POLYS={1:3,2:7,3:11,4:19,5:37,6:67,7:131}

def mul(a,b,m):
    c=0
    while b:
        if b&1:c^=a
        b>>=1;a<<=1
        if a>>m:a^=POLYS[m]
    return c

def all_spaces(n):
    # Generate all subspaces by adjoining a vector, deduplicate by sorted span.
    levels=[{(0,)}]
    for d in range(1,n+1):
        next_level=set()
        for W in levels[-1]:
            for v in range(1,1<<n):
                if v not in W:
                    next_level.add(tuple(sorted(W+tuple(w^v for w in W))))
        levels.append(next_level)
    return levels

def plane_spaces(n):
    return {tuple(sorted((0,a,b,a^b))) for a,b in combinations(range(1,1<<n),2)}

def field_independent(W,m):
    a,b=W[1:3];mask=(1<<m)-1
    return mul(a&mask,b>>m,m)!=mul(a>>m,b&mask,m)

def score(W,target):
    """Return exact best count, total pair collisions, collision-coset count."""
    N=len(target); unseen=set(range(N)); good=pairs=event=0
    while unseen:
        x=next(iter(unseen));C=[x^w for w in W];unseen.difference_update(C)
        counts=Counter(target[i] for i in C);best=max(counts.values())
        good+=best;event+=best>1;pairs+=sum(comb(v,2) for v in counts.values())
    return good,pairs,event

def run():
    cnt=Counter(); rng=Random(20261206); adaptive={}; nonadapt={}
    for m in range(1,8):
        F=1<<m;N=F*F;target=[mul(i&(F-1),i>>m,m) for i in range(N)]
        # Every nonzero direction has F points with zero product derivative.
        hs=range(1,N) if m<=4 else rng.sample(range(1,N),min(100,N-1))
        for h in hs:
            assert sum(target[x]==target[x^h] for x in range(N))==F
            cnt['derivative']+=1
        # Nonzero output fibers are Sidon; every unordered pair has unique xor.
        zs=range(1,F) if m<=5 else [1,2,3]
        for z in zs:
            pts=[i for i,v in enumerate(target) if v==z]
            diffs=[a^b for a,b in combinations(pts,2)]
            assert len(set(diffs))==len(diffs);cnt['sidon_pairs']+=len(diffs)
        # All subspaces through m=3, all planes through m=4.
        spaces=all_spaces(2*m) if m<=3 else None
        if spaces is not None:
            for d,level in enumerate(spaces):
                best=0
                for W in level:
                    good,pairs,event=score(W,target)
                    assert pairs==(len(W)-1)*(F//2)
                    assert good<=min(N,N//len(W)+pairs)
                    if d==1:assert good==N//2+F//2
                    if d==2:
                        want=N//4+(3*F//2-1 if field_independent(W,m) else 3*F//4)
                        assert good==want
                    best=max(best,good);cnt['subspace_scores']+=1
                nonadapt[m,d]=best
        if m==4:
            for W in plane_spaces(2*m):
                good,pairs,event=score(W,target)
                assert pairs==3*F//2
                assert good==N//4+(3*F//2-1 if field_independent(W,m) else 3*F//4)
                cnt['plane_scores']+=1
        # Frobenius graph W={(a,a^2):a in T}, T any coordinate span.
        for d in range(1,m+1):
            W=tuple(a|(mul(a,a,m)<<m) for a in range(1<<d));hlist=W[1:]
            good,pairs,event=score(W,target)
            assert pairs==(len(W)-1)*(F//2)
            overlap=comb(len(W)-1,2)*(1<<(d-2)) if d>=2 else 0
            assert good>=N//len(W)+max(0,pairs-overlap)
            cnt['frobenius_scores']+=1
            # exact event counts and pairwise intersections on cosets
            if m<=5:
                unseen=set(range(N));events={h:set() for h in hlist};c=0
                while unseen:
                    x=next(iter(unseen));C=[x^w for w in W];unseen.difference_update(C)
                    for h in hlist:
                        n=sum(target[v]==target[v^h] for v in C)
                        assert n in (0,2)
                        if n:events[h].add(c)
                        cnt['frobenius_coset_direction']+=1
                    c+=1
                for h in hlist:assert len(events[h])==F//2
                for h,k in combinations(hlist,2):
                    assert len(events[h]&events[k])==1<<(d-2)
                    cnt['frobenius_intersections']+=1
        # Shift collision count and three-query decoder.
        for x in range(N):
            y=x>>m;a=x&(F-1);p=target[x]
            assert p^target[x^1]==y and p^target[x^F]==a
            cnt['three_query_decoder']+=1
        pairs=combinations(range(N),2) if m<=3 else ((rng.randrange(N),rng.randrange(N)) for _ in range(32)) if m<=5 else []
        for a,b in pairs:
            if a==b:continue
            assert sum(target[a^u]==target[b^u] for u in range(N))==F
            cnt['shift_collisions']+=1
        # Exhaustive affine-query DP, through six bits.
        if m<=3:
            labels=[sum((z==j)<<i for i,z in enumerate(target)) for j in range(F)]
            masks=[sum(((a&i).bit_count()&1)<<i for i in range(N)) for a in range(1,N)]
            @lru_cache(None)
            def dp(A,q):
                best=max((A&b).bit_count() for b in labels)
                if q and best<A.bit_count():
                    seen=set()
                    for b in masks:
                        L=A&b;R=A^L
                        if not L or not R or min(L,R) in seen:continue
                        seen.add(min(L,R));best=max(best,dp(L,q-1)+dp(R,q-1))
                        if best==A.bit_count():break
                return best
            adaptive[m]=[dp((1<<N)-1,q) for q in range(2*m+1)]
            assert adaptive[m][1]==2*F-1
            assert adaptive[m][-2]==N-F//2
            for q,best in enumerate(adaptive[m]):
                d=2*m-q;K=(1+isqrt(1+8*((1<<d)-1)))//2
                assert best<=min(N,(N//(1<<d))*K+2*F-1)
            cnt['adaptive_dp_states']+=dp.cache_info().currsize
    for m in range(1,101):
        for d in range(1,(m+1)//2+1):
            assert (1<<d)*((1<<d)-1)<1<<(m+1)
            cnt['exact_selector_frontier']+=1
        for q in range(m):
            assert 2*(1<<q)-1<1<<m
            cnt['shifted_low_query_frontier']+=1
    print(dict(cnt));print('total category checks/states:',sum(cnt.values()))
    print('adaptive best counts by q:',adaptive)
    print('nonadaptive best counts by q:',{m:[nonadapt[m,2*m-q] for q in range(2*m+1)] for m in range(1,4)})

if __name__=='__main__':run()
