#!/usr/bin/env python3
"""PQB-ZRS-1: finite semantic test, not a SAT benchmark."""
from itertools import product
from math import ceil, log2
from collections import Counter

stats = Counter()

def direct(masks, depth, allowed):
    node = 0
    path, yes_nodes = [], []
    for _ in range(depth):
        bit = int(bool(masks[node] & allowed))
        if bit:
            yes_nodes.append(node)
        path.append(bit)
        node = 2 * node + 1 + bit
    return path, node, yes_nodes

def skip(masks, depth, allowed):
    node, left, count = 0, depth, 0
    path, gaps = [], []
    def ask(length):
        nonlocal count
        count += 1
        j = node
        for _ in range(length):
            if masks[j] & allowed:
                return True
            j = 2*j+1
        return False
    while left:
        if not ask(left):
            for _ in range(left):
                path.append(0)
                node = 2*node+1
            break
        lo, hi = 0, 1
        while not ask(hi):
            lo, hi = hi, min(left, 2*hi)
        while hi-lo > 1:
            mid = (hi+lo)//2
            if ask(mid):
                hi = mid
            else:
                lo = mid
        d = hi
        gaps.append(d)
        for _ in range(d-1):
            path.append(0)
            node = 2*node+1
        path.append(1)
        node = 2*node+2
        left -= d
    assert count <= 1 + sum(2+2*ceil(log2(d)) for d in gaps)
    return path, node, count

def run(depth, radix, check_restricted):
    for masks in product(range(radix), repeat=2**depth-1):
        a, na, yes = direct(masks, depth, radix-1)
        b, nb, q = skip(masks, depth, radix-1)
        assert (a, na) == (b, nb)
        stats['ordinary'] += 1
        stats['queries'] += q
        if check_restricted:
            c, nc, _ = direct(masks, depth, 1)
            d, nd, q = skip(masks, depth, 1)
            assert (c,nc) == (d,nd)
            covered = all(masks[j] & 1 for j in yes)
            assert (a == d) == covered
            stats['restricted'] += 1
            stats['queries'] += q
            stats['covered' if covered else 'uncovered'] += 1
            if covered and any(v == 2 for v in masks):
                stats['covered_despite_off_path_missing_yes'] += 1

run(4,2,False)
run(3,4,True)
for r in range(1,11):
    for s in range(2**r):
        count = 0
        for j in range(r):
            a = (2**r-1) ^ (2**j-1)
            b = (2**r-1) ^ (2**(j+1)-1)
            count += bool(s&a) != bool(s&b)
        assert count == int(bool(s))
        stats['nonadaptive_subset_controls'] += 1
print(dict(stats))
print('Discrepancies: 0')
