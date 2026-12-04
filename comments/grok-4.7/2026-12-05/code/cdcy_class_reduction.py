#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 KST: depth-class cycle reduction for CDCY-1 edge matrices.

Edge weight (CDCY-1): W_ij = (q_i + k_j s_i)/(k_j + 1), nodes i=(k_i,q_i,s_i),
k_i>=1 integer, q_i>=1, 0<=s_i<=q_i.  A menu is *contracting* iff some directed
cycle (incl. self-loops) has product < 1.

Checks (exact rational arithmetic, fractions.Fraction):
 A. Replay CDCY-1 3x3 matrix, two-cycle values, triple product 2747/3000, betas.
 B. Lemma (class reduction): contracting  <=>  the d x d class matrix
    M_ab = min_{i: k_i=a} (q_i + b s_i)/(b+1) has a cycle of DISTINCT classes
    with product < 1.  Compared against brute-force enumeration of all simple
    cycles of the full menu graph on random menus.  Also checks that the
    minimum simple-cycle product of the full graph equals the minimum
    distinct-class cycle product of M.
 C. Sharpness search: for d=3,4,5 find menus with d distinct depths (one node
    per depth) such that every cycle of length < d has product > 1 but some
    d-cycle has product < 1; verified exactly.
"""
import itertools, random, math, json, sys
from fractions import Fraction as F

def W(node_i, node_j):
    k_i, q_i, s_i = node_i; k_j, q_j, s_j = node_j
    return (q_i + k_j * s_i) / (k_j + 1)

def simple_cycles(n):
    # each simple cycle once: smallest index first, then permutations of rest
    for r in range(1, n + 1):
        for comb in itertools.combinations(range(n), r):
            first, rest = comb[0], comb[1:]
            for perm in itertools.permutations(rest):
                yield (first,) + perm

def cycle_prod(menu, cyc):
    p = F(1)
    for t in range(len(cyc)):
        p *= W(menu[cyc[t]], menu[cyc[(t + 1) % len(cyc)]])
    return p

def mean_less(a, b):
    """(prod,len) pairs: is geometric mean of a < that of b?  exact."""
    return a[0] ** b[1] < b[0] ** a[1]

def min_full(menu):
    """minimum geometric-mean simple cycle (exact)."""
    best, arg = None, None
    for c in simple_cycles(len(menu)):
        v = (cycle_prod(menu, c), len(c))
        if best is None or mean_less(v, best):
            best, arg = v, c
    return best, arg

def class_matrix(menu):
    depths = sorted(set(k for k, _, _ in menu))
    M = {}
    for a in depths:
        for b in depths:
            M[a, b] = min((q + b * s) / F(b + 1) for (k, q, s) in menu if k == a)
    return depths, M

def min_class(menu):
    depths, M = class_matrix(menu)
    best, arg = None, None
    for c in simple_cycles(len(depths)):
        cyc = [depths[i] for i in c]
        p = F(1)
        for t in range(len(cyc)):
            p *= M[cyc[t], cyc[(t + 1) % len(cyc)]]
        v = (p, len(cyc))
        if best is None or mean_less(v, best):
            best, arg = v, tuple(cyc)
    return best, arg

def rand_frac(lo, hi, den):
    return F(random.randint(int(lo * den), int(hi * den)), den)

def rand_node(depth_pool):
    k = random.choice(depth_pool)
    q = rand_frac(1, 6, random.choice([1, 2, 3, 4, 5, 10]))
    s = rand_frac(0, 1, random.choice([1, 2, 3, 4, 5, 10])) * q
    return (k, q, s)

out = {}
# ---------------- A ----------------
A = (1, F(33, 10), F(1, 10)); B = (3, F(3, 2), F(9, 10)); C = (8, F(4), F(9, 10))
menu = [A, B, C]
mat = [[W(x, y) for y in menu] for x in menu]
expected = [[F(17, 10), F(9, 10), F(41, 90)], [F(6, 5), F(21, 20), F(29, 30)], [F(49, 20), F(67, 40), F(56, 45)]]
assert mat == expected, mat
two = {"AB": mat[0][1] * mat[1][0], "AC": mat[0][2] * mat[2][0], "BC": mat[1][2] * mat[2][1]}
assert all(v > 1 for v in two.values()) and all(mat[i][i] > 1 for i in range(3))
tri = mat[0][2] * mat[2][1] * mat[1][0]
assert tri == F(2747, 3000)
betas = {"A": B[2] / B[1], "C": A[2] / A[1], "B": C[2] / C[1]}  # beta_j = s_i/q_i for edge i->j
assert betas == {"A": F(3, 5), "C": F(1, 33), "B": F(9, 40)}
out["A_replay"] = {"matrix": [[str(x) for x in r] for r in mat], "two_cycles": {k: str(v) for k, v in two.items()},
                   "triple_ACB": str(tri), "betas": {k: str(v) for k, v in betas.items()}, "status": "OK"}

# ---------------- B ----------------
random.seed(20261205)
trials, agree_contract, agree_min, ncontract = 0, 0, 0, 0
for _ in range(3000):
    n = random.randint(2, 6)
    pool = random.sample(range(1, 10), random.randint(1, min(4, n)))
    menu = [rand_node(pool) for _ in range(n)]
    mf, _ = min_full(menu)
    mc, cc = min_class(menu)
    trials += 1
    eq = (mf[0] ** mc[1] == mc[0] ** mf[1])  # equal geometric means
    agree_min += eq
    agree_contract += ((mf[0] < 1) == (mc[0] < 1))
    ncontract += (mf[0] < 1)
    assert eq and ((mf[0] < 1) == (mc[0] < 1)), (menu, mf, mc)
out["B_lemma"] = {"random_menus": trials, "exact_min_geometric_mean_equal": agree_min, "contracting_decision_equal": agree_contract,
                  "contracting_menus": ncontract, "seed": 20261205}

# ---------------- C ----------------
def margins(menu):
    d = len(menu)
    short = None; full = None; fullarg = None
    for c in simple_cycles(d):
        v = cycle_prod(menu, c)
        if len(c) < d:
            short = v if short is None or v < short else short
        else:
            if full is None or v < full:
                full, fullarg = v, c
    return short, full, fullarg

def fmargin(menu):
    s, f, _ = margins(menu)
    return min(math.log(s), -math.log(f))

def perturb(menu):
    m = list(menu); i = random.randrange(len(m)); k, q, s = m[i]
    q2 = max(F(1), q + F(random.randint(-20, 20), 40))
    frac = s / q + F(random.randint(-20, 20), 400)
    frac = min(F(1), max(F(0), frac))
    m[i] = (k, q2, frac * q2)
    return m

random.seed(7)
witnesses = {}
for d in (3, 4, 5):
    found = None
    for restart in range(400):
        depths = sorted(random.sample(range(1, 40), d))
        menu = [(k, rand_frac(1, 8, 10), F(0)) for k in depths]
        menu = [(k, q, rand_frac(0, 1, 20) * q) for (k, q, _) in menu]
        cur = fmargin(menu)
        for it in range(1500):
            cand = perturb(menu)
            v = fmargin(cand)
            if v >= cur:
                menu, cur = cand, v
        if cur > 0:
            found = menu; break
    if found is None:
        witnesses[d] = None; continue
    s, f, arg = margins(found)
    assert s > 1 and f < 1
    witnesses[d] = {"menu": [(k, str(q), str(sv)) for (k, q, sv) in found], "min_shorter_cycle": str(s),
                    "min_shorter_float": float(s), "best_full_cycle": [found[i][0] for i in arg],
                    "best_full_product": str(f), "best_full_float": float(f), "restart": restart}
out["C_sharpness"] = witnesses
json.dump(out, open("cdcy_class_reduction_results.json", "w"), indent=1)
print(json.dumps(out, indent=1))
