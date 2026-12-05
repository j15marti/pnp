"""Finite semantic checks for ASC-MIP-1/2. Python 3; no dependencies."""
from math import log
from itertools import product
import json

def translate(mask, shift):
    result = 0
    while mask:
        low = mask & -mask
        result |= 1 << ((low.bit_length() - 1) ^ shift)
        mask ^= low
    return result

def span(gens):
    result = {0}
    for g in gens:
        result |= {x ^ g for x in result}
    return result

def run():
    stats = dict(dense_sets=0, squaring_steps=0, sparse_sets=0,
                 sparse_span_checks=0, recall_identity_checks=0,
                 amplification_parameter_checks=0)
    for r in range(1, 5):
        M = 1 << r
        full = (1 << M) - 1
        d = r.bit_length()
        spans = set()
        for gs in product(range(M), repeat=d):
            spans.add(tuple(sorted(span(gs))))
        for A in range(1 << M):
            if A.bit_count() >= M // 2:
                bad = full ^ A
                gens = []
                for _ in range(d):
                    old = bad.bit_count()
                    s = min(range(M), key=lambda k: (bad & translate(bad, k)).bit_count())
                    bad &= translate(bad, s)
                    assert bad.bit_count() * M <= old * old
                    gens.append(s)
                    stats['squaring_steps'] += 1
                assert bad == 0
                cov = 0
                for u in span(gens):
                    cov |= translate(A, u)
                assert cov == full
                stats['dense_sets'] += 1
            if A.bit_count() * (1 << d) < M:
                for H in spans:
                    cov = 0
                    for u in H:
                        cov |= translate(A, u)
                    assert cov != full
                    stats['sparse_span_checks'] += 1
                stats['sparse_sets'] += 1
    for f in range(256):
        A = f
        while True:
            assert (f ^ A).bit_count() == f.bit_count() - A.bit_count()
            stats['recall_identity_checks'] += 1
            if A == 0:
                break
            A = (A - 1) & f
    for K in [*range(3,129), 1<<16, 1<<64]:
        for r0 in [*range(1,129), 1<<20, 1<<64]:
            L = (100*K*(r0+1)-1).bit_length()
            t = 100*K*K*L
            r = t*r0
            d = r.bit_length()
            assert d*log(2) < 50*L and log(2) < 50*L
            stats['amplification_parameter_checks'] += 1
    return stats

if __name__ == '__main__':
    print(json.dumps(run(), indent=2))
