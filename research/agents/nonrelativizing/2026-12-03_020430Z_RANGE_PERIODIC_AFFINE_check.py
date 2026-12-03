#!/usr/bin/env python3
"""Finite exact controls for PAC-1; no SAT queries or asymptotic inference."""
from itertools import product
from random import Random


def span(basis):
    s = {0}
    for v in basis:
        s |= {x ^ v for x in s}
    return frozenset(s)


def subspaces(u):
    found = {frozenset({0})}
    for v in range(1, 1 << u):
        found |= {s | frozenset(x ^ v for x in s) for s in found}
    return sorted(found, key=lambda s: (len(s), tuple(sorted(s))))


def kernel(T):
    return frozenset(v for v in range(len(T))
                     if all(T[x ^ v] ^ T[x] == T[v] ^ T[0] for x in range(len(T))))


def moving(Ts):
    Ks = [kernel(T) for T in Ts]
    V = Ks[:]
    passes = 0
    while True:
        U = [frozenset(v for v in K if (T[v] ^ T[0]) in V[(i + 1) % len(Ts)])
             for i, (K, T) in enumerate(zip(Ks, Ts))]
        if U == V:
            return V, passes
        assert all(a <= b for a, b in zip(U, V))
        passes += 1
        V = U


def compose(F, G):
    return tuple(F[G[x]] for x in range(len(G)))


def period(Ts):
    P = tuple(range(len(Ts[0])))
    for T in Ts:
        P = compose(T, P)
    return P


def linear_extension(T, V, u):
    # Basis of V followed by complement; set arbitrary complement images to zero.
    table = {0: 0}
    for v in list(sorted(V)) + [1 << i for i in range(u)]:
        if v not in table:
            a = (T[v] ^ T[0]) if v in V else 0
            table.update({x ^ v: y ^ a for x, y in list(table.items())})
    return tuple(table[x] for x in range(1 << u))


def jump(Ts, V, H, u):
    P = period(Ts)
    A = tuple(range(1 << u))
    for T, Vi in zip(Ts, V):
        A = compose(linear_extension(T, Vi, u), A)
    # coset representative is the minimum word; exact quotient, no counting oracle
    q = tuple(min(x ^ v for v in V[0]) for x in range(1 << u))
    reps = sorted(set(q))
    d = {z: P[z] ^ A[z] for z in reps}
    Q = {z: q[P[z]] for z in reps}
    assert all(P[x] == A[x] ^ d[q[x]] for x in range(1 << u))
    assert all(q[P[x]] == Q[q[x]] for x in range(1 << u))
    ans = tuple(range(1 << u))
    h, rem = divmod(H, len(Ts))
    while h:
        if h & 1:
            ans = tuple(A[x] ^ d[q[x]] for x in ans)
        d, Q, A = ({z: A[d[z]] ^ d[Q[z]] for z in reps},
                   {z: Q[Q[z]] for z in reps}, compose(A, A))
        h >>= 1
    for T in Ts[:rem]:
        ans = compose(T, ans)
    return ans


def naive(Ts, H):
    ans = tuple(range(len(Ts[0])))
    for j in range(H):
        ans = compose(Ts[j % len(Ts)], ans)
    return ans


def tof(u, a, b, t):
    return tuple(x ^ (((x >> a) & (x >> b) & 1) << t) for x in range(1 << u))


def cyclic(u):
    return tuple(((x << 1) & ((1 << u) - 1)) | (x >> (u - 1)) for x in range(1 << u))


def main():
    rng = Random(20261203)
    cases = 0
    tuples_tested = 0
    endpoints = 0
    for u in (2, 3):
        spaces = subspaces(u)
        systems = ([(T, U) for T in product(range(4), repeat=4)
                    for U in [(0, 1, 2, 3), (1, 2, 3, 0)]] if u == 2 else [])
        systems += [tuple(tuple(rng.randrange(1 << u) for _ in range(1 << u))
                          for _ in range(3)) for _ in range(100)]
        for Ts in systems:
            V, passes = moving(Ts)
            assert passes <= u * len(Ts)
            Ks = [kernel(T) for T in Ts]
            admissible = [[s for s in spaces if s <= K] for K in Ks]
            for family in product(*admissible):
                tuples_tested += 1
                if all(all((T[v] ^ T[0]) in family[(i + 1) % len(Ts)] for v in family[i])
                       for i, T in enumerate(Ts)):
                    assert all(s <= v for s, v in zip(family, V))
            assert all(all((T[v] ^ T[0]) in V[(i + 1) % len(Ts)] for v in V[i])
                       for i, T in enumerate(Ts))
            for H in (0, 1, 2, 3, 7, 16, 37, 101):
                assert jump(Ts, V, H, u) == naive(Ts, H)
                endpoints += 1 << u
            cases += 1
    controls = 0
    for u in range(3, 10):
        P = cyclic(u)
        Pinv = tuple(P.index(x) for x in range(1 << u))
        G = tof(u, 0, 1, 2)
        T, U = compose(P, G), compose(G, Pinv)
        assert all(len(moving([F])[0][0]) == 1 for F in (T, U))
        V, _ = moving([T, U])
        assert all(len(v) == 1 << (u-2) for v in V)
        assert period([T, U]) == tuple(range(1 << u))
        Ts = []
        for a in range(u):
            gate = tof(u, a, (a+1)%u, (a+2)%u)
            assert len(moving([gate])[0][0]) == 1 << (u-2)
            Ts += [gate, gate]
        V, _ = moving(Ts)
        assert all(v == {0} for v in V)
        assert period(Ts) == tuple(range(1 << u))
        controls += 2
    print(f'{cases} systems; {tuples_tested} candidate subspace families; '
          f'{endpoints} endpoint comparisons; {controls} separation controls; zero discrepancies')


if __name__ == '__main__':
    main()
