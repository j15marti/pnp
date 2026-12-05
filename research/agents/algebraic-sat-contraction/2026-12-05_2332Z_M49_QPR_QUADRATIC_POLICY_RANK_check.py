"""Exhaustive small affine-query controls for the QPR frontier (Python 3.10+)."""
from functools import lru_cache
from fractions import Fraction

def expected_two(m,k,l):
    if not l: return Fraction(1,1<<max(0,m-k//2))
    d=min(k,2*m-k); h=(2*m-k-d)//2
    a=Fraction(1,1<<max(0,h-l//2))
    b=Fraction(1,1<<max(0,h-(l-1)//2))
    w=Fraction(1,1<<d)
    return w*a+(1-w)*b

def test(m):
    n=2*m; N=1<<n; full=(1<<N)-1
    parity=lambda z:z.bit_count()&1
    positive=sum(1<<x for x in range(N)
                 if not parity((x&((1<<m)-1)) & (x>>m)))
    masks=[sum(1<<x for x in range(N) if parity(a&x)) for a in range(1,N)]
    def bias(S): return abs(2*(S&positive).bit_count()-S.bit_count())
    @lru_cache(None)
    def opt(S,q):
        if not q or not S: return bias(S)
        ans=bias(S)
        for M in masks:
            A=S&M; B=S^A
            if A and B: ans=max(ans,opt(A,q-1)+opt(B,q-1))
        return ans
    spaces={frozenset([0]):()}; batches=[]
    for k in range(n+1):
        partitions=[]
        for U,basis in spaces.items():
            cells=[full]
            for a in basis:
                M=masks[a-1]; cells=[T for S in cells for T in (S&M,S&~M) if T]
            partitions.append(tuple(cells))
        batches.append(partitions)
        mx=max(sum(bias(S) for S in cells) for cells in partitions)
        assert mx==N>>(m-k//2),(m,k,mx)
        best2=max(sum(opt(S,1) for S in cells) for cells in partitions)
        assert Fraction(best2,N)==expected_two(m,k,1),(m,k,best2)
        if k==n: break
        nxt={}
        for U,basis in spaces.items():
            for a in range(1,N):
                if a not in U:
                    V=U|frozenset(u^a for u in U)
                    if V not in nxt:nxt[V]=basis+(a,)
        spaces=nxt
    for q in range(m+2):
        expected=N>>max(0,m-max(0,q-1))
        assert opt(full,q)==expected,(m,q,opt(full,q),expected)
    two_checks=0
    if m<=2:
        @lru_cache(None)
        def batch_opt(S,l):
            return max(sum(bias(S&T) for T in P) for P in batches[l])
        for k,first in enumerate(batches):
            for l in range(n+1):
                actual=max(sum(batch_opt(S,l) for S in P) for P in first)
                assert Fraction(actual,N)==expected_two(m,k,l),(m,k,l,actual)
                two_checks+=1
    print('m',m,'rowspaces',sum(map(len,batches)),'adaptive DP entries',opt.cache_info().currsize,
          'full two-batch frontier comparisons',two_checks,'all checks pass')
if __name__=='__main__':
    for m in (1,2,3): test(m)
