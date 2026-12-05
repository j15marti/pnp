"""Finite checks for PQB-ADG49: unit-cost binary linear measurements."""
from collections import deque
from functools import lru_cache
from itertools import combinations
import random


def dot(x,y): return (x&y).bit_count()&1


def span(xs):
    s={0}
    for x in xs: s |= {y^x for y in s}
    return frozenset(s)


def distances(n,D):
    dist={0:()}; todo=deque([0])
    while todo:
        x=todo.popleft()
        for h in D:
            y=x^h
            if y not in dist:
                dist[y]=dist[x]+(h,);todo.append(y)
    assert len(dist)==1<<n
    return dist


def optimal_locator(n,D,t,blocks,claim):
    U=tuple(x for x in range(1<<n) if not dot(t,x))
    @lru_cache(None)
    def solve(A):
        if any(all(dot(g,x)!=b for x in A) for g,b in zip(blocks,claim)):
            return 0
        ans=n+1
        for h in D:
            a=tuple(x for x in A if not dot(h,x)); b=tuple(x for x in A if dot(h,x))
            if a and b: ans=min(ans,1+max(solve(a),solve(b)))
        return ans
    return solve(U)


def xor(xs):
    z=0
    for x in xs: z^=x
    return z


def main():
    rng=random.Random(4914)
    counts=dict(shortest_subsets=0,locator_games=0,affine_closure=0,nonlinear_control=0, packing_control=0, nonlinear_cache=0)
    for n in range(1,5):
        U=set(range(1<<n))
        subspaces={span(c) for k in range(n+1) for c in combinations(range(1,1<<n),k)}
        flats={frozenset(x^a for x in V) for V in subspaces for a in U}
        for rep in range(12):
            D=sorted(set(1<<j for j in range(n))|{x for x in range(1,1<<n) if rng.random()<0.22})
            ds=distances(n,D)
            for t in range(1,1<<n):
                path=ds[t];d=len(path)
                for j in range(1,d+1):
                    for c in combinations(path,j):
                        assert len(ds[xor(c)])==j
                        counts['shortest_subsets']+=1
                for r in range(1,d+1):
                    parts=[path[i:i+r] for i in range(0,d,r)]
                    blocks=[xor(p) for p in parts]
                    k=len(parts); expected=d-max(map(len,parts))
                    for claimmask in range(1<<k):
                        if claimmask.bit_count()%2==0:continue
                        claim=[(claimmask>>i)&1 for i in range(k)]
                        assert optimal_locator(n,D,t,blocks,claim)==expected,(n,D,t,parts,claim)
                        counts['locator_games']+=1
            for r in range(1,min(3,n)+1):
                measurements=list({tuple(c) for j in range(r+1) for c in combinations(D,j)})
                for A in flats:
                    base=min(A)
                    annih={h for h in U if all(dot(h,x^base)==0 for x in A)}
                    cheap=span(h for h in annih if len(ds[h])<=r)
                    predicted={x for x in U if all(dot(h,x^base)==0 for h in cheap)}
                    actual=set(U)
                    for c in measurements:
                        signatures={tuple(dot(h,x) for h in c) for x in A}
                        actual={x for x in actual if tuple(dot(h,x) for h in c) in signatures}
                    assert predicted==actual,(n,D,r,A)
                    counts['affine_closure']+=1
    U=set(range(16)); A={x for x in U if x.bit_count()==2}
    assert len(A)==6
    for x in U:
        cnf=all(1<=sum((x>>i)&1 for i in c)<=2 for c in combinations(range(4),3))
        assert cnf==(x in A)
        counts['nonlinear_control']+=1
    base=min(A); assert span(x^base for x in A)==frozenset(x for x in U if x.bit_count()%2==0)
    D=[1,2,4,7,8,13,14]; t=11
    V=[v for v in range(16) if dot(v,t)]; support=[1,2,5,6,8,11,12]
    assert len(distances(4,D)[t])==3
    assert all(sum(dot(g,v) for g in D)>=3 for v in V)
    assert all(sum(dot(g,v) for v in support)==3 for g in D)
    counts['packing_control']=len(V)+len(D)
    for n in range(1,5):
        U=list(range(1<<n))
        for _ in range(25):
            D=sorted(set(1<<i for i in range(n))|{x for x in U[1:] if rng.random()<.18})
            ds=distances(n,D)
            labels=[rng.randrange(1+rng.randrange(min(4,len(U)))) for x in U]
            cells=[tuple(x for x in U if labels[x]==a) for a in sorted(set(labels))]
            C=len(cells)
            for q in range(min(3,n)+1):
                Dq=sum(len(v)<=q for v in ds.values())
                total_exact=total_corr=0
                for t in U:
                    @lru_cache(None)
                    def solve(A,k):
                        if not A: return 0,0
                        ones=sum(dot(t,x) for x in A); z=len(A)-ones
                        exact=len(A) if not ones or not z else 0
                        corr=abs(z-ones)
                        if k:
                            for g in D:
                                a=tuple(x for x in A if not dot(g,x)); b=tuple(x for x in A if dot(g,x))
                                if a and b:
                                    ea,ca=solve(a,k-1); eb,cb=solve(b,k-1)
                                    exact=max(exact,ea+eb);corr=max(corr,ca+cb)
                        return exact,corr
                    for A in cells:
                        e,c=solve(A,q);total_exact+=e;total_corr+=c
                M=1<<n
                assert total_exact<=C*Dq*M
                assert total_corr**2<=C*Dq*M**3
                counts['nonlinear_cache']+=1
    print(counts)


if __name__=='__main__':main()
