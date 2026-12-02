"""Exact finite checks for PQB-DSC-1. No asymptotic SAT performance claim."""
from itertools import product, combinations
from random import Random


def dot(a, b):
    return (a & b).bit_count() & 1


def reduce(v, basis):
    for p in sorted(basis, reverse=True):
        if v >> p & 1:
            v ^= basis[p]
    return v


def insert(v, basis):
    v = reduce(v, basis)
    if not v:
        return False
    basis[v.bit_length()-1] = v
    return True


def rank(vectors):
    b = {}
    for v in vectors:
        insert(v, b)
    return len(b)


def run(S, r, controller, J):
    U, Z, C = {}, {}, {}
    transcript = []
    true_transcript = []
    primary = extraction = 0
    for i in range(J):
        c = controller(i, transcript)
        assert c == controller(i, true_transcript)
        insert(c, C)
        expected = any(dot(c, v) for v in S)
        if any(dot(c, v) for v in U.values()):
            answer = True
        elif reduce(c, Z) == 0:
            answer = False
        else:
            primary += 1
            candidates = [v for v in S if dot(c, v)]
            answer = bool(candidates)
            if answer:
                # Simulate r paid prefix-extension decisions, no free model.
                prefix = 0
                for k in reversed(range(r)):
                    extraction += 1
                    zero = [v for v in candidates if not (v >> k & 1)]
                    if zero:
                        candidates = zero
                    else:
                        prefix |= 1 << k
                        candidates = [v for v in candidates if v >> k & 1]
                assert candidates == [prefix]
                assert insert(prefix, U)
            else:
                assert insert(c, Z)
        assert answer == expected
        assert all(not dot(u, z) for u in U.values() for z in Z.values())
        # Restrict feature vectors to the actual queried coefficient span.
        projected = [sum(dot(u, c0) << k for k, c0 in enumerate(C.values())) for u in U.values()]
        assert primary == rank(projected) + len(Z) <= len(C)
        transcript.append(int(answer))
        true_transcript.append(int(expected))
    return primary, extraction


def features(w, monomials):
    return sum((w & m == m) << i for i, m in enumerate(monomials))


def point_filter(w, monomials, d):
    # x^w * sum_{A subset complement(w), |A|<=d-|w|} x^A
    return sum(1 << i for i, m in enumerate(monomials) if m & w == w and m.bit_count() <= d)


def main():
    exhaustive = calls = extraction = random_cases = point_checks = 0
    r = 3
    for mask in range(1 << (1 << r)):
        S = [v for v in range(1 << r) if mask >> v & 1]
        for seq in product(range(1 << r), repeat=3):
            a, b = run(S, r, lambda i, z: seq[i], len(seq))
            exhaustive += 1; calls += a; extraction += b
    rng = Random(1202)
    for _ in range(2000):
        r = rng.randint(1, 9); J = rng.randint(1, 20)
        S = sorted(set(rng.randrange(1 << r) for _ in range(rng.randrange(1, 40))))
        salt = [rng.randrange(1 << r) for _ in range(J)]
        def adaptive(i, z):
            return (salt[i] ^ (sum(bit << k for k, bit in enumerate(z)) * 0x9e3779b1)) & ((1 << r)-1)
        a,b = run(S,r,adaptive,J)
        random_cases += 1; calls += a; extraction += b
    for ell in range(1, 9):
        for d in range(min(3,ell)+1):
            monomials = [w for w in range(1 << ell) if w.bit_count() <= d]
            rows = [features(w,monomials) for w in monomials]
            assert rank(rows) == len(monomials)
            for w in monomials:
                c = point_filter(w,monomials,d)
                for v, row in zip(monomials, rows):
                    assert dot(c,row) == (w == v)
                    point_checks += 1
    print(f'exhaustive={exhaustive} random_adaptive={random_cases} primary_calls={calls} extraction_calls={extraction} point_filter_checks={point_checks} discrepancies=0')


if __name__ == '__main__':
    main()
