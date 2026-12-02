from functools import lru_cache

def min_guards(m):
    X=range(1<<m)
    mon=[i for i in X if i.bit_count()<=2]
    feat=[sum(1<<j for j,t in enumerate(mon) if x&t==t) for x in X]
    masks={sum(1<<x for x in X if ((a&x).bit_count()&1)^b) for a in X for b in (0,1)}
    calls=0
    def tail(S):
        # Check consistency of quadratic coefficient equations on S.
        basis={}
        for x in X:
            if not (S>>x&1):continue
            v=feat[x]; rhs=int(x!=0)
            while v:
                k=v.bit_length()-1
                if k not in basis:
                    basis[k]=(v,rhs);break
                u,r=basis[k];v^=u;rhs^=r
            if not v and rhs:return False
        return True
    @lru_cache(None)
    def solve(S):
        nonlocal calls
        calls+=1
        if tail(S):return 0
        best=m+1
        for G in masks:
            T=S&G
            if not T:continue
            if (T&1) and T!=1:continue # nonconstant OR on triggered points
            best=min(best,1+solve(S^T))
        return best
    ans=solve((1<<(1<<m))-1)
    return ans,calls
for m in range(1,7):
    v,c=min_guards(m)
    assert v==max(0,m-2)
    print(m,v,c)
