#!/usr/bin/env python3
"""Grok 4.7 hourly work, 2026-11-29 22:54 KST.
Checks for the T3 'locator syndrome' zero separator (closure-finite-groups
2026-11-29_0458_T3_exclusive_syndrome, 'Related generalization, NOT executed').

(A) BCH-type separator: q in {0,1}^m, distinct nonzero locators alpha_i in GF(2^l).
    Checks S_j = sum_i q_i alpha_i^j for odd j <= b.  Claim: q != 0, wt(q) <= b => some S_j != 0.
(B) Tightened odd-b separator: b = 2s+1 -> odd checks j <= 2s-1 (s checks) plus ONE parity bit.
(C) Exhaustive minimum false-zero weight (kernel distance) and comparison with the
    Hamming (sphere-packing) lower bound for ANY GF(2)-linear separator.
(D) Concrete false-zero when the capacity certificate is wrong (weight b+1).
(E) Capacity verification = max simultaneously-falsified factors; brute-force check of
    the independent-set reduction on random small graphs (one forbidden row per factor).
Pure Python, deterministic.  No native benchmark is touched.
"""
import itertools, math, random

IRRED = {2: 0b111, 3: 0b1011, 4: 0b10011, 5: 0b100101, 6: 0b1000011}

def gf_mul(a, b, l):
    p = IRRED[l]; r = 0
    while b:
        if b & 1: r ^= a
        b >>= 1; a <<= 1
        if a >> l: a ^= p
    return r

def gf_pow(a, e, l):
    r = 1
    for _ in range(e): r = gf_mul(r, a, l)
    return r

def columns(m, l, b, tight):
    """Return integer-encoded check column for each position i (bits = check bits)."""
    alphas = list(range(1, m + 1))           # distinct nonzero field elements
    if tight and b % 2 == 1:
        js = list(range(1, b - 1, 2))        # odd j <= b-2 = 2s-1  (s checks)
        parity = True
    else:
        js = list(range(1, b + 1, 2))        # odd j <= b           (ceil(b/2) checks)
        parity = False
    cols = []
    for a in alphas:
        v = 0
        for k, j in enumerate(js):
            v |= gf_pow(a, j, l) << (k * l)
        if parity:
            v |= 1 << (len(js) * l)
        cols.append(v)
    nbits = len(js) * l + (1 if parity else 0)
    return cols, nbits

def min_false_zero(cols, maxw):
    """Smallest weight w<=maxw of a nonzero q with XOR of selected columns == 0 (None if none)."""
    m = len(cols)
    for w in range(1, maxw + 1):
        for S in itertools.combinations(range(m), w):
            x = 0
            for i in S: x ^= cols[i]
            if x == 0: return w, S
    return None, None

def hamming_lb(m, b):
    t = b // 2
    V = sum(math.comb(m, i) for i in range(t + 1))
    return math.ceil(math.log2(V))

def hamming_lb_odd(m, b):
    # b = 2s+1: kernel code has even-type distance 2s+2; puncture one coordinate.
    s = (b - 1) // 2
    V = sum(math.comb(m - 1, i) for i in range(s + 1))
    return 1 + math.ceil(math.log2(V))

def part_ABC():
    print("== (A)(B)(C) separator verification ==")
    print("l  m   b | report_bits tight_bits | LB(any linear) | minFalseZero(report) minFalseZero(tight) | ok")
    allok = True
    for l in (3, 4, 5):
        m = 2 ** l - 1
        for b in range(1, 7):
            if math.comb(m, min(b + 2, m)) > 3_000_000: continue
            colsR, nR = columns(m, l, b, tight=False)
            colsT, nT = columns(m, l, b, tight=True)
            wR, _ = min_false_zero(colsR, min(b + 2, m))
            wT, _ = min_false_zero(colsT, min(b + 2, m))
            lb = hamming_lb(m, b) if b % 2 == 0 else max(hamming_lb(m, b), hamming_lb_odd(m, b))
            ok = (wR is None or wR > b) and (wT is None or wT > b) and nT >= lb and nR >= lb
            allok &= ok
            print(f"{l}  {m:2d}  {b} | {nR:11d} {nT:10d} | {lb:14d} | {str(wR):>20} {str(wT):>19} | {ok}")
    print("ALL_SEPARATOR_CHECKS_OK", allok)
    return allok

def part_D():
    print("== (D) false zero when capacity certificate b=2 is wrong (l=3, m=7) ==")
    cols, n = columns(7, 3, 2, tight=False)
    w, S = min_false_zero(cols, 3)
    locs = [i + 1 for i in S]
    print("check bits", n, "; violated factor set (1-based) with locators", locs,
          "XOR =", locs[0] ^ locs[1] ^ locs[2], "-> syndrome 0 although", w, "factors violated")
    return w == 3

def max_joint_falsified(nv, factors):
    """factors: list of (scope tuple, forbidden-row tuple). brute force over all assignments."""
    best = 0
    for x in itertools.product((0, 1), repeat=nv):
        c = sum(all(x[v] == r for v, r in zip(sc, row)) for sc, row in factors)
        best = max(best, c)
    return best

def alpha(nvert, edges):
    best = 0
    for k in range(nvert, 0, -1):
        for S in itertools.combinations(range(nvert), k):
            Ss = set(S)
            if all(not (u in Ss and v in Ss) for u, v in edges): return k
    return 0

def part_E():
    print("== (E) capacity = independence number under the reduction ==")
    rng = random.Random(20261129)
    ok = True; trials = 0
    for _ in range(120):
        n = rng.randint(3, 7)
        edges = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < 0.45]
        if len(edges) == 0 or len(edges) > 13: continue
        eid = {e: k for k, e in enumerate(edges)}
        factors = []
        for v in range(n):
            inc = [e for e in edges if v in e]
            if not inc: continue   # isolated vertex: a factor with empty scope would be always violated
            scope = tuple(eid[e] for e in inc)
            row = tuple(1 if e[0] == v else 0 for e in inc)
            factors.append((scope, row))
        iso = sum(1 for v in range(n) if all(v not in e for e in edges))
        cap = max_joint_falsified(len(edges), factors) + iso
        a = alpha(n, edges)
        trials += 1
        if cap != a: ok = False; print("MISMATCH", n, edges, cap, a)
    print("random graphs tested", trials, "capacity==alpha on all:", ok)
    return ok

if __name__ == "__main__":
    r = [part_ABC(), part_D(), part_E()]
    print("SUMMARY", "PASS" if all(r) else "FAIL")
