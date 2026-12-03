#!/usr/bin/env python3
"""Exact finite tests for support-preserving tensor projection; standard library only."""
from itertools import product, combinations
from random import Random


def bits(n):
    return product((0, 1), repeat=n)


def matmul(A, B, p):
    return [[sum(a*b for a,b in zip(row,col)) % p for col in zip(*B)] for row in A]


def evaluate(cores, x, p):
    a = [[1]]
    for c, b in zip(cores, x):
        a = matmul(a,c[b],p)
    return a[0][0]


def contract(cores, W, t, p):
    """Absorb each eliminated constant into adjacent core, retaining order."""
    out = []
    left = [[1]]
    for i, (A,B) in enumerate(cores):
        A,B = matmul(left,A,p),matmul(left,B,p)
        if i in W:
            left = [[(a+t[i]*b)%p for a,b in zip(ar,br)] for ar,br in zip(A,B)]
        else:
            out.append((A,B))
            left = [[int(j==k) for k in range(len(A[0]))] for j in range(len(A[0]))]
    if not out:
        return [],left[0][0]
    A,B = out.pop()
    out.append((matmul(A,left,p),matmul(B,left,p)))
    return out,None


def rank(A,p):
    A=[list(r) for r in A]
    if not A: return 0
    r=0
    for j in range(len(A[0])):
        k=next((k for k in range(r,len(A)) if A[k][j]%p),None)
        if k is None: continue
        A[r],A[k]=A[k],A[r]
        inv=pow(A[r][j],-1,p)
        A[r]=[(v*inv)%p for v in A[r]]
        for k in range(r+1,len(A)):
            c=A[k][j]
            if c: A[k]=[(a-c*b)%p for a,b in zip(A[k],A[r])]
        r+=1
        if r==len(A): break
    return r


def main():
    rng=Random(20261202); p=257
    counts=dict(trains=0, weighted_identity=0, support_checks=0, attempts=0,
                exhaustive_weight_points=0, triangular_rank=0, balanced_cuts=0)
    for n in range(1,8):
        for trial in range(60):
            dims=[1]+[rng.randrange(1,5) for _ in range(n-1)]+[1]
            cores=[tuple([[rng.randrange(3) for _ in range(dims[i+1])] for _ in range(dims[i])] for _ in range(2)) for i in range(n)]
            W=set(rng.sample(range(n),rng.randrange(n+1))); rem=[i for i in range(n) if i not in W]; ordered=sorted(W)
            def full(x,w):
                vals=dict(zip(rem,x)); vals.update(zip(ordered,w)); return tuple(vals[i] for i in range(n))
            rows=[(x,[(w,evaluate(cores,full(x,w),p)) for w in bits(len(W))]) for x in bits(len(rem))]
            for attempt in range(30):
                counts['attempts']+=1
                t={i:rng.randrange(p) for i in W}; C,scalar=contract(cores,W,t,p)
                good=True
                for x,vals in rows:
                    s=0
                    for w,v in vals:
                        a=v
                        for i,b in zip(ordered,w):
                            if b: a=a*t[i]%p
                        s=(s+a)%p
                    got=evaluate(C,x,p) if C else scalar
                    assert got==s
                    counts['weighted_identity']+=1
                    if not any(v for w,v in vals): assert got==0
                    if bool(got)!=any(v for w,v in vals): good=False
                if good:
                    counts['support_checks']+=len(rows); break
            else: raise AssertionError('no successful random choice in 30 attempts')
            counts['trains']+=1
    # Exhaustively test the union-bound guarantee for arbitrary tiny tables.
    for table in product((0,1),repeat=4):
        good=0
        for t in range(5):
            good+=all(bool((table[2*x]+t*table[2*x+1])%5)==bool(table[2*x] or table[2*x+1]) for x in (0,1))
            counts['exhaustive_weight_points']+=1
        assert good>=5-2
    # Arbitrary nonzero labels on the disjointness support, over several fields.
    for s in range(1,7):
        for p0 in (2,3,5,17):
            for _ in range(3):
                D=[[rng.randrange(1,p0) if not (a&b) else 0 for b in range(1<<s)] for a in range(1<<s)]
                assert rank(D,p0)==1<<s
                counts['triangular_rank']+=1
    # Every balanced cut of H_d for small d. Check crossing count and greedy induced matching.
    for d in range(1,5):
        n=1<<d; edges=[(u,u^(1<<j)) for u in range(n) for j in range(d) if u<(u^(1<<j))]
        adj=[{v for v in range(n) if (u^v).bit_count()==1} for u in range(n)]
        for A in combinations(range(n),n//2):
            A=set(A); cross=[(u,v) for u,v in edges if (u in A)!=(v in A)]
            assert len(cross)>=n//2
            kept=[]
            while cross:
                u,v=cross[0]; kept.append((u,v)); bad=adj[u]|adj[v]|{u,v}
                cross=[(a,b) for a,b in cross if a not in bad and b not in bad]
            assert len(kept)*8*d*d>=n
            for (u,v),(a,b) in combinations(kept,2):
                assert not ({a,b}&(adj[u]|adj[v]|{u,v}))
            counts['balanced_cuts']+=1
    print(counts)

if __name__=='__main__': main()
