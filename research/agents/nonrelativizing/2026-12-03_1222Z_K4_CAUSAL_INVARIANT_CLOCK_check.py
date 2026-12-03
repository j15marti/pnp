#!/usr/bin/env python3
"""Finite checks for K4-CIC-1. No SAT oracle, no asymptotic benchmark."""
from itertools import product


def exact(q, payoff):
    n = len(q)
    layers = [0] * (n + 1)
    layers[n] = payoff
    for i in range(n - 1, -1, -1):
        for h in range(1 << i):
            a = (layers[i + 1] >> (2*h)) & 1
            b = (layers[i + 1] >> (2*h+1)) & 1
            layers[i] |= ((a | b) if q[i] == 'E' else (a & b)) << h
    return layers


def check(q, payoff, bank):
    if bank[0] != 1 or bank[-1] & ~payoff:
        return False
    for i, owner in enumerate(q):
        for h in range(1 << i):
            if (bank[i] >> h) & 1:
                a = (bank[i+1] >> (2*h)) & 1
                b = (bank[i+1] >> (2*h+1)) & 1
                if not ((a | b) if owner == 'E' else (a & b)):
                    return False
    return True


def reachable(q, layers):
    bank = [1]
    for i, owner in enumerate(q):
        nxt = 0
        for h in range(1 << i):
            if (bank[-1] >> h) & 1:
                if owner == 'A':
                    nxt |= 3 << (2*h)
                else:
                    v = 0 if (layers[i+1] >> (2*h)) & 1 else 1
                    assert (layers[i+1] >> (2*h+v)) & 1
                    nxt |= 1 << (2*h+v)
        bank.append(nxt)
    return bank


def main():
    counts = dict(exhaustive_banks=0, games=0, reachable_banks=0,
                  forced_answer_checks=0, forced_cut_checks=0,
                  horizon_partitions=0, horizon_forced_histories=0)
    for n in (1, 2, 3):
        for q in product('EA', repeat=n):
            for payoff in range(1 << (1 << n)):
                w = exact(q, payoff)
                counts['games'] += 1
                if w[0]:
                    assert check(q, payoff, w)
                    r = reachable(q, w)
                    assert check(q, payoff, r)
                    counts['reachable_banks'] += 1
                if n <= 2:
                    found = False
                    for bank in product(*(range(1 << (1 << i)) for i in range(n+1))):
                        valid = check(q, payoff, bank)
                        counts['exhaustive_banks'] += 1
                        if valid:
                            found = True
                            assert all(not (a & ~b) for a, b in zip(bank,w))
                    assert found == bool(w[0])
    # For every f on <=3 input bits, forall x exists y: y=f(x).
    # The one-sided cut after y is necessarily the exact equality relation.
    for m in range(1,4):
        D = 1 << m
        for f in range(1 << D):
            payoff = sum(1 << (2*x + ((f >> x)&1)) for x in range(D))
            q = 'A'*m + 'E'
            w = exact(q, payoff)
            assert w[0] == 1
            assert w[m] == (1<<D)-1
            r = reachable(q,w)
            assert r[m+1] == payoff
            for x in range(D):
                choices = [(payoff>>(2*x+y))&1 for y in (0,1)]
                assert sum(choices) == 1
                assert choices[(f>>x)&1]
                counts['forced_answer_checks'] += 1
                # Every subset of the two available labels satisfying the
                # local existential guard and the terminal implication is unique.
                for mask in range(4):
                    valid = mask != 0 and not (mask & ~(1<<((f>>x)&1)))
                    assert valid == (mask == 1<<((f>>x)&1))
                    counts['forced_cut_checks'] += 1
    # Tail challenge: forall x exists y forall z[3] exists w[3].
    # Check every partition with maximum gap <=3, on exact and reachable banks.
    # The intermediate cut in the universal tail must encode y=f(x).
    for m in (1,2):
        D, L = 1 << m, 3
        q = 'A'*m+'E'+'A'*L+'E'*L
        n = len(q)
        for f in range(1 << D):
            payoff = 0
            for h in range(1 << n):
                x = h >> (1+2*L)
                y = (h >> (2*L)) & 1
                z = (h >> L) & ((1<<L)-1)
                v = h & ((1<<L)-1)
                if y == ((f >> x)&1) and z == v:
                    payoff |= 1<<h
            w = exact(q,payoff)
            r = reachable(q,w)
            assert w[0] and check(q,payoff,r)
            for bits in range(1 << (n-1)):
                cuts = [0]+[i for i in range(1,n) if (bits>>(i-1))&1]+[n]
                if max(b-a for a,b in zip(cuts,cuts[1:])) > L:
                    continue
                t = next(i for i in cuts if i >= m+1)
                assert m+1 <= t <= m+L
                for bank in (w,r):
                    for x in range(D):
                        for y in (0,1):
                            h = (2*x+y) << (t-m-1)  # zero tail prefix
                            assert ((bank[t]>>h)&1) == (y==((f>>x)&1))
                            counts['horizon_forced_histories'] += 1
                counts['horizon_partitions'] += 1
    print(counts, 'assertion_failures=0')


if __name__ == '__main__':
    main()
