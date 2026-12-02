from itertools import product, combinations
from fractions import Fraction
from random import Random


def vals(scope):
    return list(product((0, 1), repeat=len(scope)))


def global_sat(scopes, relations):
    universe = sorted(set().union(*map(set, scopes)))
    return any(all(tuple(dict(zip(universe, a))[v] for v in s) in rel
                   for s, rel in zip(scopes, relations)) for a in vals(universe))


def frontier_sat(scopes, relations):
    left, right = set(), set().union(*map(set, scopes))
    f = [()]
    for i, s in enumerate(scopes):
        left |= set(s)
        right = set().union(*map(set, scopes[i+1:]))
        f.append(tuple(sorted(left & right)))
    states = {()}
    for i, (s, rel) in enumerate(zip(scopes, relations)):
        next_states = set()
        for a in states:
            for b in vals(f[i+1]):
                for c in rel:
                    pairs = list(zip(f[i], a))+list(zip(f[i+1], b))+list(zip(s, c))
                    if len(set(pairs)) == len(dict(pairs)):
                        next_states.add(b)
                        break
        states = next_states
    return bool(states)


def pairwise_sat(scopes, relations):
    for i, j in combinations(range(len(scopes)), 2):
        if not any(len(set(pairs)) == len(dict(pairs)) for a in relations[i] for b in relations[j]
                   for pairs in [list(zip(scopes[i], a))+list(zip(scopes[j], b))]):
            return False
    return all(relations)


def all_rel(s):
    v = vals(s)
    return [{a for i, a in enumerate(v) if mask >> i & 1} for mask in range(1 << len(v))]


def main():
    scopes = [(0, 1), (1, 2), (0, 2)]
    n = bad_pairs = 0
    for rel in product(*map(all_rel, scopes)):
        truth = global_sat(scopes, rel)
        assert frontier_sat(scopes, rel) == truth
        bad_pairs += pairwise_sat(scopes, rel) and not truth
        n += 1
    rng = Random(1202)
    for _ in range(4000):
        scopes = [tuple(sorted(rng.sample(range(6), rng.randrange(4)))) for i in range(rng.randrange(1, 8))]
        rel = [{a for a in vals(s) if rng.randrange(2)} for s in scopes]
        assert frontier_sat(scopes, rel) == global_sat(scopes, rel)
    cnt = 0
    for r, p, beta, tau in product(range(1, 11), range(1, 9),
          [Fraction(i, 20) for i in range(1, 21)], [Fraction(i, 5) for i in range(1, 51)]):
        z = max(p*beta, (tau+r*beta)/(r+Fraction(1,p)))
        assert z >= p*beta and z*(r+Fraction(1,p)) >= tau+r*beta
        z0 = max(beta, (tau+(r-1)*beta)/r)
        assert (z < z0) == (p*beta < z0)
        cnt += 1
    print(f'exhaustive triangle relation systems: {n}; pairwise false positives: {bad_pairs}')
    print('random relation systems: 4000; frontier discrepancies: 0')
    print(f'exact exponent comparisons: {cnt}; discrepancies: 0')
    print('example:', max(Fraction(4,10),(Fraction(46,10)+5*Fraction(1,10))/(5+Fraction(1,4))))


if __name__ == '__main__':
    main()
