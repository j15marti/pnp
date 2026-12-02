"""Exact finite check of sparse forbidden-prefix construction (not TM simulation)."""
from random import Random
from fractions import Fraction
from itertools import product


def construct(patterns):
    # Each pattern maps distinct input indices to predicted bits.
    keys = sorted({i for pat in patterns for i in pat})
    def potential(partial):
        return sum((Fraction(1, 2**sum(i not in partial for i in pat))
                    for pat in patterns
                    if all(i not in partial or partial[i] == v for i,v in pat.items())), Fraction())
    partial = {}
    assert potential(partial) < 1
    for i in keys:
        old = potential(partial)
        partial[i] = 0
        w0 = potential(partial)
        partial[i] = 1
        w1 = potential(partial)
        assert w0+w1 == 2*old
        partial[i] = int(w1 < w0)
        assert potential(partial) <= old
    assert potential(partial) == 0
    return partial


def main():
    rng = Random(20261202)
    cases = patterns_count = checks = 0
    for _ in range(500):
        m = rng.randint(3, 7)
        M = 1 << m
        # Generate prefix-free code set by splitting leaves.
        codes = ['']
        for __ in range(rng.randint(1, 16)):
            d = codes.pop(rng.randrange(len(codes)))
            codes += [d+'0', d+'1']
        assert sum(Fraction(1, 2**len(d)) for d in codes) == 1
        traces = []
        pats = []
        for d in codes:
            L = len(d)
            exits = [(i, rng.randrange(2), tuple(rng.randrange(1, M+1) for _ in range(3)))
                     for i in rng.sample(range(M), rng.randrange(M+1))]
            for j in range(3):
                stream = sorted(exits, key=lambda e:(e[2][j], e[0]))
                traces.append((L, stream))
                if len(stream) >= L+3:
                    pats.append({i:v for i,v,_ in stream[:L+3]})
        partial = construct(pats)
        table = [partial.get(i,0) for i in range(M)]
        assert sum(table) <= sum(map(len,pats))
        # Test all ordered prefixes, including those splitting ties (stronger than common thresholds).
        for L, stream in traces:
            sound = True
            for j,(i,v,_) in enumerate(stream,1):
                sound &= table[i] == v
                assert not sound or j <= L+2
                checks += 1
        cases += 1
        patterns_count += len(pats)
    print(f'{cases} portfolios; {patterns_count} forbidden patterns; {checks} ordered-prefix checks; 0 discrepancies')


if __name__ == '__main__':
    main()
