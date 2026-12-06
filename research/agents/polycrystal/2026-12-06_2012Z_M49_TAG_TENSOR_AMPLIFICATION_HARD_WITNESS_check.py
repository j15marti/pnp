#!/usr/bin/env python3
"""Finite exact GF(2) tests of the TAG promised-degree and field-gap lemmas.
No external dependencies. These tests do not prove conditional circuit bounds.
"""
from itertools import product
from random import Random


def reduce_vector(v, basis):
    while v:
        k = v.bit_length() - 1
        if k not in basis:
            break
        v ^= basis[k]
    return v


def degree(n, points, labels):
    assert len(points) == len(labels) and any(labels)
    target = sum((int(y) & 1) << i for i, y in enumerate(labels))
    basis = {}
    for d in range(n + 1):
        for mon in range(1 << n):
            if mon.bit_count() != d:
                continue
            col = sum(int((x & mon) == mon) << i for i, x in enumerate(points))
            v = reduce_vector(col, basis)
            if v:
                basis[v.bit_length() - 1] = v
        if not reduce_vector(target, basis):
            return d
    raise AssertionError('no Boolean interpolant')


def product_instance(factors):
    n = sum(f[0] for f in factors)
    pts, ys = [], []
    for items in product(*(list(zip(f[1], f[2])) for f in factors)):
        x, y, off = 0, 1, 0
        for (point, val), (width, _, _) in zip(items, factors):
            x |= point << off
            y &= val
            off += width
        pts.append(x)
        ys.append(y)
    return n, pts, ys


def main():
    counts = dict(gadgets=0, two_factor=0, random_product=0,
                  recursive_composition=0, field_padding=0)
    # The six promised points of CMA; low bit is z1.
    S = [1, 2, 3, 4, 8, 12]
    for violated in (0, 1):
        labels = [(z & 1) ^ (violated & int((z & 3) == 3)) for z in S]
        assert degree(4, S, labels) == 1 + violated
        counts['gadgets'] += 1
    for bit in (0, 1):
        labels = [(z & 1) ^ (bit & ((z >> 1) & 1)) for z in range(4)]
        assert degree(2, list(range(4)), labels) == 1
        assert labels[2] == bit
        counts['gadgets'] += 1
    # All nonzero partial functions on two Boolean variables: absent/0/1.
    factors = []
    for lab in product((-1, 0, 1), repeat=4):
        if 1 not in lab:
            continue
        pts = [x for x in range(4) if lab[x] >= 0]
        ys = [lab[x] for x in pts]
        factors.append((2, pts, ys))
    ds = [degree(*f) for f in factors]
    for i, f in enumerate(factors):
        for j, g in enumerate(factors):
            assert degree(*product_instance([f, g])) == ds[i] + ds[j]
            counts['two_factor'] += 1
    rng = Random(49)
    for _ in range(300):
        ff = []
        for _ in range(3):
            n = rng.randrange(1, 4)
            pts = rng.sample(range(1 << n), rng.randrange(1, min(5, 1 << n)+1))
            ys = [rng.randrange(2) for _ in pts]
            ys[rng.randrange(len(ys))] = 1
            ff.append((n, pts, ys))
        assert degree(*product_instance(ff)) == sum(degree(*f) for f in ff)
        counts['random_product'] += 1
    # Disjoint-block composition f(g(x0,x1),g(x2,x3)).
    total = [list(lab) for lab in product((0, 1), repeat=4) if len(set(lab)) == 2]
    for f in total:
        for g in total:
            values = [f[g[x & 3] | (g[(x >> 2) & 3] << 1)] for x in range(16)]
            assert degree(4, list(range(16)), values) == degree(2, list(range(4)), f)*degree(2, list(range(4)), g)
            counts['recursive_composition'] += 1
    for m in range(1, 513):
        q0 = 1 << (m+1).bit_length()
        pad = q0 - 2 - m
        assert pad >= 0
        for v in range(m+1):
            d = m+v+pad
            q = 1 << (d+1).bit_length()
            assert q == q0*(1 if v == 0 else 2)
            counts['field_padding'] += 1
    print(counts)
    print('total counted tests:', sum(counts.values()))
    print('all passed')


if __name__ == '__main__':
    main()
