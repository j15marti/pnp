#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-06 0053 KST -- companion to OW-1 (one-way replies in ABI-M49-SCB).

Exact one-way class problem.  K = GF(2^d) in a polynomial basis, Z(u,v) = u*v.
A zero-error label class T of a sketch whose per-(label,challenge) protocols are
one-way (only one party speaks; referee outputs from the transcript) satisfies,
for a coordinate split [d] = A u B (A: Alice speaks or nobody, B: Bob speaks):
    pi_A(uv) = F(u) and pi_B(uv) = G(v)   for all (u,v) in T.
So |T| <= N(A,F,G) := #{(u,v): pi_A(uv)=F(u), pi_B(uv)=G(v)}.
This script computes max N exactly where enumeration is feasible, otherwise a
heuristic lower bound (alternating best response with random restarts),
and compares with the analytic bound |T| <= D + (D-1)*2^(d-max(|A|,|B|)).
The minimum number of labels of any zero-error one-way scheme is >= D^2 / max N.
"""
import itertools, math, random, sys
import numpy as np

IRRED = {2: 0b111, 3: 0b1011, 4: 0b10011, 5: 0b100101, 6: 0b1000011}

def gf_mul(a, b, d, poly):
    r = 0
    while b:
        if b & 1:
            r ^= a
        b >>= 1
        a <<= 1
        if a >> d:
            a ^= poly
    return r

def table(d):
    D = 1 << d
    return np.array([[gf_mul(u, v, d, IRRED[d]) for v in range(D)] for u in range(D)], dtype=np.int64)

def check_field(Z, d):
    D = 1 << d
    for u in range(1, D):
        assert sorted(Z[u].tolist()) == list(range(D)), "row not a permutation"
    assert (Z == Z.T).all()
    return True

def best_F_given_G(Z, maskA, maskB, G):
    """N for optimal F given G (G: array over v of B-part values)."""
    D = Z.shape[0]
    ok = (Z & maskB) == G[None, :]
    A = Z & maskA
    total = 0
    Fopt = np.zeros(D, dtype=np.int64)
    for u in range(D):
        vals = A[u][ok[u]]
        if vals.size:
            c = np.bincount(vals)
            Fopt[u] = int(np.argmax(c))
            total += int(c.max())
    return total, Fopt

def best_G_given_F(Z, maskA, maskB, F):
    return best_F_given_G(Z.T, maskB, maskA, F)  # Z symmetric; roles swap

def exhaustive(Z, d, maskA, maskB):
    """Enumerate G over all functions K -> values of B-part (B must be the small side)."""
    D = 1 << d
    Bbits = [i for i in range(d) if maskB >> i & 1]
    vals = []
    for bits in itertools.product([0, 1], repeat=len(Bbits)):
        vals.append(sum(b << i for b, i in zip(bits, Bbits)))
    best = -1
    for choice in itertools.product(range(len(vals)), repeat=D):
        G = np.array([vals[c] for c in choice], dtype=np.int64)
        n, _ = best_F_given_G(Z, maskA, maskB, G)
        if n > best:
            best = n
    return best

def heuristic(Z, d, maskA, maskB, restarts, rng):
    D = 1 << d
    best = -1
    for _ in range(restarts):
        G = np.array([rng.randrange(1 << d) & maskB for _ in range(D)], dtype=np.int64)
        cur = -1
        while True:
            n, F = best_F_given_G(Z, maskA, maskB, G)
            n2, G = best_G_given_F(Z, maskA, maskB, F)
            if n2 <= cur:
                break
            cur = n2
        best = max(best, cur)
    return best

def main():
    rng = random.Random(20261206)
    print("d a b method maxN_found analytic_UB  D  D^1.5  labels_LB=ceil(D^2/maxN) log2(labels_LB)  d/2")
    for d in [2, 3, 4, 5, 6]:
        Z = table(d)
        check_field(Z, d)
        D = 1 << d
        full = D - 1
        results = {}
        for a in range(0, d + 1):
            b = d - a
            # split: A = low a coordinates (by a polynomial-basis symmetry test below we also
            # try all subsets for small d)
            subsets = list(itertools.combinations(range(d), a)) if d <= 4 else [tuple(range(a))]
            best = -1; method = None
            for Aset in subsets:
                maskA = sum(1 << i for i in Aset); maskB = full ^ maskA
                small = min(a, b)
                # enumerate over the smaller side
                if (1 << small) ** D <= (1 << 16):
                    if b <= a:
                        n = exhaustive(Z, d, maskA, maskB)
                    else:
                        n = exhaustive(Z.T, d, maskB, maskA)
                    m = "exact"
                else:
                    n = heuristic(Z, d, maskA, maskB, 60 if d <= 5 else 30, rng)
                    m = "heur"
                if n > best:
                    best, method = n, m
                elif method is None:
                    method = m
            ub = D + (D - 1) * 2 ** (d - max(a, b))
            labels = math.ceil(D * D / best)
            print(d, a, b, method, best, ub, D, round(D ** 1.5, 1), labels, round(math.log2(labels), 3), d / 2)
            sys.stdout.flush()

def check_rectangle_free(trials=300, seed=7):
    """Lemma OW-2 check: the set {pi_A(uv)=F(u), pi_B(uv)=G(v)} has no 2x2 rectangle
    with distinct rows and columns, and each row lies in a coset of u^{-1} V_B."""
    rng = random.Random(seed)
    viol = 0; checked = 0
    for d in [2, 3, 4, 5]:
        Z = table(d); D = 1 << d; full = D - 1
        inv = {u: next(w for w in range(1, D) if Z[u, w] == 1) for u in range(1, D)}
        for _ in range(trials):
            maskA = rng.randrange(0, D); maskB = full ^ maskA
            F = [rng.randrange(D) & maskA for _ in range(D)]
            G = [rng.randrange(D) & maskB for _ in range(D)]
            # bias toward large sets: copy best-response once
            n, Fo = best_F_given_G(Z, maskA, maskB, np.array(G, dtype=np.int64)); F = Fo.tolist()
            T = {(u, v) for u in range(D) for v in range(D)
                 if (Z[u, v] & maskA) == F[u] and (Z[u, v] & maskB) == G[v]}
            rows = {}
            for (u, v) in T:
                rows.setdefault(u, []).append(v)
            for u, vs in rows.items():
                for v in vs:
                    for v2 in vs:
                        if (Z[u, v ^ v2] & maskA) != 0:   # u(v+v') in V_B
                            viol += 1
            us = sorted(rows)
            for i in range(len(us)):
                for j in range(i + 1, len(us)):
                    common = set(rows[us[i]]) & set(rows[us[j]])
                    checked += 1
                    if len(common) >= 2:
                        viol += 1
    print("rectangle/coset check: row pairs checked =", checked, " violations =", viol)

if __name__ == "__main__":
    main()
    check_rectangle_free()
