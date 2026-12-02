from functools import lru_cache
from itertools import combinations, permutations

def rectangles(n):
    return [sum(1 << (i*n+j) for i in range(n) for j in range(n)
                if a>>i&1 and b>>j&1)
            for a in range(1,1<<n) for b in range(1,1<<n)]

def rows(M,n):
    return [(M>>(i*n))&((1<<n)-1) for i in range(n)]

def ladder(M,n):
    R=rows(M,n)
    @lru_cache(None)
    def go(B):
        return max([0]+[1+go(B|1<<j) for r in R if not r&B
                        for j in range(n) if r>>j&1])
    return go(0)

def dual(M,n):
    return sum((1-((M>>(i*n+j))&1))<<(j*n+i)
               for i in range(n) for j in range(n))

def survivors(R,B):
    return tuple(i for i,r in enumerate(R) if not r&B)

def trim(R,B):
    for j in range(len(R)):
        if B>>j&1 and survivors(R,B)==survivors(R,B^(1<<j)):
            B^=1<<j
    return B

def identity_dim(M,n):
    R=rows(M,n)
    best=0
    for b in range(1,1<<n):
        if all(any(r&b==1<<j for r in R) for j in range(n) if b>>j&1):
            best=max(best,b.bit_count())
    return best

def lex(M,n,compress=True):
    R=rows(M,n); B=t=peak=0
    while True:
        i=next((i for i in range(n-1,-1,-1) if not R[i]&B),None)
        if i is None: return False,t,peak
        if R[i]==0: return True,t,peak
        j=R[i].bit_length()-1
        B|=1<<j; t+=1
        if compress: B=trim(R,B)
        peak=max(peak,B.bit_count())

def main():
    counts=dict(cover=0,rectangle_addition=0,promised_games=0,
                bank=0,online=0,identity=0,threshold=0)
    for n in (1,2,3):
        R=rectangles(n)
        def exact_cover(M):
            legal=[r for r in R if r&M==r]
            @lru_cache(None)
            def f(left):
                if not left:return 0
                low=left&-left
                return 1+min(f(left&~r) for r in legal if r&low)
            return f(M)
        L=[ladder(M,n) for M in range(1<<(n*n))]
        for M,v in enumerate(L):
            D=dual(M,n); rr=rows(M,n); b=identity_dim(M,n)
            assert b<=v<=exact_cover(M)
            assert L[D]<=exact_cover(D)
            counts['cover']+=2
            max_irred=0
            for bank in range(1<<n):
                reduced=trim(rr,bank)
                assert survivors(rr,bank)==survivors(rr,reduced)
                assert all(survivors(rr,reduced)!=survivors(rr,reduced^(1<<j))
                           for j in range(n) if reduced>>j&1)
                assert reduced.bit_count()<=b
                max_irred=max(max_irred,reduced.bit_count())
                counts['bank']+=1
                for j in range(n):
                    nxt=trim(rr,reduced|1<<j)
                    assert survivors(rr,nxt)==survivors(rr,bank|1<<j)
                    counts['online']+=1
            assert max_irred==b
            counts['identity']+=1
            for r in R:
                assert L[M|r]<=v+1
                counts['rectangle_addition']+=1
            a,t,w=lex(M,n); z,u,x=lex(D,n)
            assert (a,t)==lex(M,n,False)[:2]
            assert (z,u)==lex(D,n,False)[:2]
            assert t<=v and u<=L[D] and w<=b and x<=identity_dim(D,n)
            assert not(a and z)
            if a or z:
                counts['promised_games']+=1
    for m in range(1,8):
        n=1<<m
        M=sum(1<<(i*n+j) for i in range(n) for j in range(i))
        D=dual(M,n)
        for X in (M,D):
            rr=rows(X,n)
            cols=[sum((r>>j&1)<<i for i,r in enumerate(rr)) for j in range(n)]
            assert all((a&b) in (a,b) for a,b in zip(cols,cols[1:]))
            assert cols==sorted(cols,key=int.bit_count) or cols==sorted(cols,key=int.bit_count,reverse=True)
        assert lex(M,n,False)[:2]==(True,n-1)
        assert lex(D,n,False)[:2]==(False,n)
        if m<=4:
            assert lex(M,n)==(True,n-1,1)
            assert lex(D,n)==(False,n,1)
        counts['threshold']+=1
    print(counts)
if __name__=='__main__':main()
