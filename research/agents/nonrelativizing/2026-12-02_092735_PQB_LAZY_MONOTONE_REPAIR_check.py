#!/usr/bin/env python3
"""Finite semantic checker for lazy monotone repair. No SAT timing claims."""
from itertools import product
from random import Random
from collections import Counter


def bit(mask, i):
    return (mask >> i) & 1


def avail(tables, i, z):
    return bit(tables[i], z & ((1 << i) - 1))


def envelope(tables, i, z, start):
    """Earlier-than-start predecessor bits exact; others may decrease."""
    fixed = z & ((1 << start) - 1)
    free = z & (((1 << i) - 1) ^ ((1 << start) - 1))
    sub = free
    while True:
        if avail(tables, i, fixed | sub):
            return 1
        if not sub:
            return 0
        sub = (sub - 1) & free


def truth(tables):
    z = 0
    for i in range(len(tables)):
        z |= avail(tables, i, z) << i
    return z


def run(tables, outputs, stats):
    n = len(tables)
    t = truth(tables)
    bad = {i for i in range(n) if not bit(t, i) and envelope(tables, i, t, 0)}
    locked = []  # (start, end-exclusive, exact count)
    start = 0
    repairs = []
    while True:
        starts = [a for a,b,c in locked for _ in range(a,b)] + [start]*(n-start)
        assert len(starts) == n
        best = None
        winners = []
        feasible = []
        for z in range(1 << n):
            if any(((z >> a) & ((1 << (b-a))-1)).bit_count() != c for a,b,c in locked):
                continue
            if any(bit(z,i) and not envelope(tables,i,z,starts[i]) for i in range(n)):
                continue
            stats['feasible candidates'] += 1
            assert (z & ((1<<start)-1)) == (t & ((1<<start)-1))
            end = next((i for i in range(start,n) if bit(z,i) and not avail(tables,i,z)), n)
            score = ((z >> start).bit_count(), end,
                     ((z >> start) & ((1 << (end-start))-1)).bit_count(), bit(outputs,z))
            feasible.append(score)
            if best is None or score > best:
                best, winners = score, [z]
            elif score == best:
                winners.append(z)
        assert best is not None and len(winners)==1
        z = winners[0]
        first = next((i for i in range(n) if bit(z,i)!=bit(t,i)), n)
        assert best[1]==first
        # Simulate binary threshold queries on the concatenated score fields.
        width = n.bit_length()
        def enc(s):
            c,j,l,o=s
            return (((c<<width)|j)<<width|l)*2+o
        lo,hi = 0,(1<<(3*width+1))-1
        while lo<hi:
            mid=(lo+hi+1)//2
            yes=any(enc(s)>=mid for s in feasible)
            stats['threshold queries']+=1
            if yes: lo=mid
            else: hi=mid-1
        assert lo==enc(best)
        stats['rounds']+=1
        if first==n:
            assert best[-1]==bit(outputs,t)
            assert len(repairs)<=len(bad)
            return len(repairs), len(bad)
        assert first>start and first in bad and first not in repairs
        locked.append((start,first,best[2]))
        start=first
        repairs.append(first)


def main():
    rng=Random(20261202)
    stats=Counter()
    for tables in product(*(range(1 << (1 << i)) for i in range(3))):
        for output in range(256):
            run(tables,output,stats)
            stats['exhaustive controller-output pairs']+=1
    for _ in range(500):
        n=rng.randrange(4,9)
        tables=[rng.getrandbits(1<<i) for i in range(n)]
        run(tables,rng.getrandbits(1<<n),stats)
        stats['random controllers']+=1
    for n in range(2,11):
        tables=[1]+[sum((1-bit(z,i-1))<<z for z in range(1<<i)) for i in range(1,n)]
        outputs=sum(bit(z,n-1)<<z for z in range(1<<n))
        r,f=run(tables,outputs,stats)
        assert r==f==n//2
        stats['negation chain controls']+=1
    print(dict(stats)); print('discrepancies: 0')

if __name__=='__main__':
    main()
