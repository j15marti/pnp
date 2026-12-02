from math import comb
from fractions import Fraction
from random import Random

def ceil_log2(n):
    assert n >= 1
    return (n - 1).bit_length()

def threshold(b, s, j, m):
    return b + s + j + 2*ceil_log2(b+1) + ceil_log2(m+1) + 5

def bad_radius(r, k):
    v = 0
    radius = -1
    for e in range(r+1):
        v += comb(r, e)
        if (v << k) <= 1 << r:
            radius = e
        else:
            break
    return radius

def main():
    tails = 0
    for r in range(17):
        for k in range(1, r+3):
            e = bad_radius(r, k)
            cnt = sum(comb(r,i) for i in range(e+1))
            assert (cnt << k) <= 1 << r
            if e < r:
                assert ((cnt+comb(r,e+1)) << k) > 1 << r
            tails += 1
    kraft = 0
    for m in range(1, 9):
        for s in range(6):
            prob = sum((Fraction(((1 << (s+1))-1)*(1 << (b+j)), 1 << threshold(b,s,j,m)) for b in range((1<<m)+1) for j in range(m+1)), Fraction(0))
            assert prob < Fraction(1,8)
            kraft += 1
    rng = Random(20261202)
    m, s = 4, 1
    M = 1 << m
    portfolios = 12
    checked_tables = 0
    active_patterns = 0
    max_bad = 0
    for trial in range(portfolios):
        patterns = []
        for machine in range((1 << (s+1))-1):
            for b in range(4):
                for advice in range(1<<b):
                    for j in range(m+1):
                        for u in range(1<<j):
                            selected = [(i,rng.randrange(2)) for i in range(u<<(m-j),(u+1)<<(m-j)) if rng.random() < 0.97]
                            r = len(selected)
                            rad = bad_radius(r,threshold(b,s,j,m))
                            if rad >= 0:
                                mask = sum(1<<i for i,_ in selected)
                                value = sum(v<<i for i,v in selected)
                                patterns.append((mask,value,rad,r))
        bad = 0
        for t in range(1<<M):
            if any(((t^v)&mask).bit_count() <= rad for mask,v,rad,r in patterns):
                bad += 1
        union_count = sum(sum(comb(r,i) for i in range(rad+1))*(1<<(M-r)) for mask,v,rad,r in patterns)
        assert bad <= union_count
        assert bad < (1<<M)//8
        checked_tables += 1<<M
        active_patterns += len(patterns)
        max_bad = max(max_bad,bad)
    print(dict(exact_tail_thresholds=tails, exact_kraft_checks=kraft, synthetic_portfolios=portfolios, truth_tables_checked=checked_tables, active_patterns=active_patterns, maximum_bad_tables_per_portfolio=max_bad, discrepancies=0))

if __name__ == '__main__':
    main()
