#!/usr/bin/env python3
"""Finite checks for QBC-1. No claim to test RST asymptotically."""
from itertools import product
from fractions import Fraction


def run_tree(queries, leaves, bits):
    first = bits[queries[0]]
    second = bits[queries[1 + first]]
    return leaves[2 * first + second]


def replay_formula(queries, leaves, bits, default):
    # Each hypothetical reply transcript fixes the queried addresses.
    accept_terms, reject_terms = [], []
    for a, b in product((0, 1), repeat=2):
        term = ((queries[0], a), (queries[1 + a], b))
        out = leaves[2*a+b]
        out = default if out == -1 else out
        (accept_terms if out else reject_terms).append(term)
    consistent = lambda t: all(bits[q] == v for q, v in t)
    dnf = any(consistent(t) for t in accept_terms)
    cnf = not any(consistent(t) for t in reject_terms)
    return int(dnf), int(cnf)


def main():
    transcript_checks = 0
    for queries in product(range(3), repeat=3):
        for leaves in product((-1, 0, 1), repeat=4):
            for bits in product((0, 1), repeat=3):
                actual = run_tree(queries, leaves, bits)
                for default in (0, 1):
                    want = default if actual == -1 else actual
                    assert replay_formula(queries, leaves, bits, default) == (want, want)
                    transcript_checks += 1
    # All ternary prediction maps on four points, against all Boolean targets.
    identity_checks = tail_checks = 0
    for prediction in product((-1, 0, 1), repeat=4):
        for target in product((0, 1), repeat=4):
            c = sum(x != -1 for x in prediction)
            e = sum(x != -1 and x != y for x, y in zip(prediction, target))
            correct = sum((b if x == -1 else x) == y
                          for b in (0, 1) for x, y in zip(prediction, target))
            assert correct == 4 + c - 2*e
            identity_checks += 1
            for completion in product((0, 1), repeat=prediction.count(-1)):
                it = iter(completion)
                full = tuple(next(it) if x == -1 else x for x in prediction)
                signed_full = sum(1 if x == y else -1 for x,y in zip(full,target))
                assert abs(signed_full-(c-2*e)) <= 4-c
                tail_checks += 1
    # Non-deterministic route supports, including overlaps and wrong routes.
    support_checks = 0
    for support0 in product((0, 1), repeat=4):
        for support1 in product((0, 1), repeat=4):
            for target in product((0, 1), repeat=4):
                for b, support in enumerate((support0,support1)):
                    c = sum(support)
                    e = sum(s and f != b for s,f in zip(support,target))
                    g = tuple(b if s else 1-b for s in support)
                    assert sum(x==y for x,y in zip(g,target)) == sum(y==1-b for y in target)+c-2*e
                    support_checks += 1
    # Root-sensitive depth calculation and strict exponential-rate slack.
    depth_checks = 0
    for s in range(2, 6):
        for k in range(2, 25):
            for mode in ('det', 'exists1', 'exists0'):
                J = (k-1)//2 if mode == 'exists1' else k//2
                if J == 0:
                    continue
                for a in (Fraction(s**J, 2), Fraction(s**J)-Fraction(1, 10)):
                    assert a / s**J < 1
                    depth = 2 + 2*(J-1)
                    assert depth <= (k-1 if mode == 'exists1' else k)
                    assert Fraction(1,12*(k-1)) < Fraction(1,6*(k-1))
                    depth_checks += 1
    print(f'transcript DNF/CNF comparisons: {transcript_checks}')
    print(f'fair completion identities: {identity_checks}')
    print(f'tail comparisons: {tail_checks}')
    print(f'route support identities: {support_checks}')
    print(f'depth and exponent checks: {depth_checks}')
    print('zero assertion failures')


if __name__ == '__main__':
    main()
