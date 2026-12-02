from itertools import product
from collections import Counter


def rank2(rows):
    piv = {}
    for x in rows:
        while x:
            j = x.bit_length()-1
            if j in piv: x ^= piv[j]
            else:
                piv[j] = x
                break
    return len(piv)


def solve(loss,a,b,order=None):
    bank=[]; rows=[]
    order=range(a) if order is None else order
    while True:
        e=next((i for i in order if all(not (loss[i]>>j&1) for j in bank)),None)
        if e is None: return False,rows,bank
        u=next((j for j in range(b) if loss[e]>>j&1),None)
        if u is None: return True,rows,bank
        assert u not in bank
        for v in bank: assert not (loss[e]>>v&1)
        rows.append(e); bank.append(u)


def main():
    count=promised=triangle=0; hist=Counter(); sharp=Counter()
    for a,b in [(1,1),(2,3),(3,2),(3,3),(3,4),(4,3),(4,4)]:
        for loss in product(range(1<<b),repeat=a):
            truth,rows,bank=solve(loss,a,b)
            r=rank2(loss)
            assert truth == (0 in loss)
            assert len(bank)<=r
            for i,e in enumerate(rows):
                assert loss[e]>>bank[i]&1
                for j in range(i): assert not (loss[e]>>bank[j]&1)
                triangle+=i+1
            count+=1; hist[len(bank)]+=1
            if truth or any(all(x>>j&1 for x in loss) for j in range(b)):
                promised+=1
            if len(bank)==r: sharp[r]+=1
    # Rank-r sharp examples with both banks of size 2^r, true game payoff 1+e dot u.
    # Force unit vectors first, then zero. Each unit vector admits its matching unit counterexample.
    for r in range(1,9):
        n=1<<r
        loss=tuple(sum(((e&u).bit_count()&1)<<u for u in range(n)) for e in range(n))
        order=[1<<i for i in range(r)]+[0]+[i for i in range(1,n) if i.bit_count()!=1]
        ok,rows,bank=solve(loss,n,n,order)
        assert ok and len(bank)==r and rank2(loss)==r
    # Full-rank, small equality circuit, false game if all constant E and U includes copy e.
    # A distinct true control with extra zero loss row witnesses exact rank ceiling.
    for m in range(1,9):
        n=1<<m
        loss=tuple(1<<e for e in range(n))+(0,)
        ok,rows,bank=solve(loss,n+1,n)
        assert ok and len(bank)==n and rank2(loss)==n
    # Sparse perturbation: same dimensions, true games, exact rank jumps from 0 to 2^m-1.
    for m in range(1,9):
        n=1<<m
        loss=(0,)+tuple(1<<e for e in range(1,n))
        assert rank2(loss)==n-1
        assert sum(x.bit_count() for x in loss)==n-1
        ok,rows,bank=solve(loss,n,n,list(range(1,n))+[0])
        assert ok and len(bank)==n-1
    print('matrices',count,'promised',promised,'triangle_entries',triangle,'histogram',dict(sorted(hist.items())),'sharp_counts',dict(sorted(sharp.items())),'bilinear_sharp',8,'identity_sharp',8,'sparse_rank_jumps',8)

if __name__=='__main__': main()
