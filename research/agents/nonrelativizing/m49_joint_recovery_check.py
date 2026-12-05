"""Finite checks of the counting and deadline-incidence lemmas, not U-time bounds."""
from itertools import combinations, product
from math import comb
from random import Random

rng = Random(491205)

def ceil_log2(n):
    return (n-1).bit_length()

def deficiency(m,j):
    return ceil_log2(comb(m,j))+ceil_log2(m+1)+1

def check_counting():
    tests=0
    for m,L,trials in [(2,6,40),(3,4,30)]:
        subs=[J for j in range(1,m+1) for J in combinations(range(m),j)]
        for _ in range(trials):
            bad={}
            for J in subs:
                k=max(0,len(J)*L-deficiency(m,len(J)))
                # Every program of length < k produces at most one output.
                bad[J]={rng.randrange(1<<(len(J)*L)) for _ in range((1<<k)-1)}
            good=0
            for Y in product(range(1<<L),repeat=m):
                def proj(J):
                    z=0
                    for i in J: z=(z<<L)|Y[i]
                    return z
                good+=all(proj(J) not in bad[J] for J in subs)
            assert good > (1<<(m*L-1))
            tests+=1
    return tests

def check_windows():
    total=0
    for _ in range(2000):
        T=rng.randrange(2,100); D=rng.randrange(1,T+1)
        intervals=[]
        for j in range(rng.randrange(1,15)):
            s=rng.randrange(T); e=rng.randrange(s+1,T+1)
            intervals.append((s,e))
        rows=[{j for j,(s,e) in enumerate(intervals) if i<=s and e-i<=D} for i in range(T)]
        cols=[max(0,s-max(0,e-D)+1) for s,e in intervals]
        assert sum(map(len,rows))==sum(cols)
        assert sum(bool(row) for row in rows)<=sum(cols)
        total+=1
    # Repeated output of one identical block cannot be treated as distinct.
    T=10;D=5; intervals=[(4,5),(5,6),(6,7)]
    sets=[{0 for s,e in intervals if i<=s and e-i<=D} for i in range(T)]
    assert sum(map(len,sets)) < sum(max(0,s-max(0,e-D)+1) for s,e in intervals)
    return total

if __name__=='__main__':
    print('finite decoder-bank trials:',check_counting())
    print('deadline incidence trials:',check_windows())
    print('duplicate-output control: passed; discrepancies: 0')
