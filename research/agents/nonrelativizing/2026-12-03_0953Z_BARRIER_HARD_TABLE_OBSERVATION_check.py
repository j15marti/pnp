#!/usr/bin/env python3
"""Finite checks for HTO-1. No dependencies. Not a runtime benchmark."""
from itertools import combinations, product
from collections import Counter
from math import ceil, log2


def mul(a, b, m, modulus):
    p = 0
    while b:
        if b & 1:
            p ^= a
        b >>= 1
        a <<= 1
        if a & (1 << m):
            a ^= modulus
    return p


def eval_poly(coeff, x, m, modulus):
    v = 0
    for a in reversed(coeff):
        v = mul(v, x, m, modulus) ^ a
    return v & 1


def tree(samples, m):
    if len({v for _, v in samples}) <= 1:
        return (None, samples[0][1] if samples else 0), 0
    for i in range(m):
        left = [(x, v) for x, v in samples if not (x >> i & 1)]
        right = [(x, v) for x, v in samples if x >> i & 1]
        if left and right:
            l, lc = tree(left, m)
            r, rc = tree(right, m)
            return (i, l, r), lc + rc + 3
    raise AssertionError('contradictory samples')


def tree_eval(t, x):
    if t[0] is None:
        return t[1]
    return tree_eval(t[1 + (x >> t[0] & 1)], x)


def main():
    marginals = adaptive = completions = gate_checks = 0
    for m, modulus in [(1, 0b11), (2, 0b111), (3, 0b1011)]:
        D = 1 << m
        for q in range(1, min(3, D) + 1):
            tables = [tuple(eval_poly(c, x, m, modulus) for x in range(D))
                      for c in product(range(D), repeat=q)]
            for points in combinations(range(D), q):
                counts = Counter(tuple(t[x] for x in points) for t in tables)
                assert len(counts) == 1 << q
                assert set(counts.values()) == {D**q // (1 << q)}
                marginals += 1
            # Adaptive choice depending on earlier bits; keep addresses distinct.
            for salt in range(D):
                def transcript(t):
                    used = set(); hist = 0; bits = []
                    for j in range(q):
                        x = (salt + 3*hist + j) % D
                        while x in used:
                            x = (x+1) % D
                        used.add(x); bits.append(t[x]); hist = 2*hist+t[x]
                    return tuple(bits)
                counts = Counter(map(transcript, tables))
                assert len(counts) == 1 << q
                assert set(counts.values()) == {D**q // (1 << q)}
                adaptive += 1
        for q in range(D+1):
            for pts in combinations(range(D), q):
                for values in product((0,1), repeat=q):
                    t, g = tree(list(zip(pts,values)),m)
                    assert g <= 3*max(0,q-1)
                    assert all(tree_eval(t,x) == v for x,v in zip(pts,values))
                    completions += 1
    # Integer encoding count and sample bound scale for selected s.
    for s in range(16,10001):
        m = ceil(log2(64*s*ceil(log2(s+2))))
        D = 1 << m
        w = (s+m+1).bit_length()
        L = s*(4+2*w)+w
        assert D >= 8*(L*0.6931471805599453 + 2.4849066497880004)
        q = min(D,s//(4*m*m)+1)
        assert 4*m*m*(q-1) <= s
        gate_checks += 1
    print(f'marginals={marginals}, adaptive={adaptive}, completions={completions}, parameter_checks={gate_checks}, discrepancies=0')


if __name__ == '__main__':
    main()
