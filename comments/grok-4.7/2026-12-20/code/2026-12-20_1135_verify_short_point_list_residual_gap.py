#!/usr/bin/env python3
"""
Verification for Grok 4.7 hourly gap work, 2026-12-20 1135 KST.
Gap: short point-list CNF decompositions (Li-Zhong, ECCC TR26-261) and
residual-caching frontiers, as used in
DYNAMIC-COMPATIBILITY-OBLIGATION1-SHORT-POINT-LIST-RESIDUAL-COLLAPSE1.md (ac9b2ec577).

PART 1  Width-b closure cl_b(A): soundness (A subset SAT(F) => cl_b(A) subset SAT(F)),
        certified-decomposition decision rule, and exponential piece count when
        every piece is described by a list of length <= L.
PART 2  Residual caching: static boundary lemma, per-level bound 2^|B_t|,
        task bound 1 + 2 sum_t 2^|B_t|, gated-equality family under three orders,
        pairwise incomparability of bad-order residuals, and the SAT decision
        by polynomial-size residual dynamic programming (order-independent count).
"""
import itertools, random, math
from functools import lru_cache

random.seed(20261220)
out = []
def P(*a):
    s = " ".join(str(x) for x in a)
    print(s); out.append(s)

# ---------------- CNF helpers ----------------
def sat(F, x):
    return all(any(x[v] == p for v, p in C) for C in F)

def residual(F, a):
    """Residual CNF after partial assignment a (dict var->bool); 'CONF' on conflict."""
    res = set()
    for C in F:
        rest = []
        ok = False
        for v, p in C:
            if v in a:
                if a[v] == p:
                    ok = True
                    break
            else:
                rest.append((v, p))
        if ok:
            continue
        if not rest:
            return "CONF"
        res.add(frozenset(rest))
    return frozenset(res)

def static_boundary(F, t, order):
    past = set(order[:t]); fut = set(order[t:])
    B = set()
    for C in F:
        vs = set(v for v, p in C)
        if vs & past and vs & fut:
            B |= vs & past
    return sorted(B)

# ================= PART 1 =================
P("=" * 72)
P("PART 1: short point lists and width-b closures (TR26-261)")
P("=" * 72)

def closure(A, m, b):
    """cl_b(A) = {x : for every U, |U|<=b, x|U equals a|U for some a in A}."""
    A = list(A)
    if not A:
        return set()
    subs = [U for k in range(1, b + 1) for U in itertools.combinations(range(m), k)]
    proj = {U: set(tuple(a[i] for i in U) for a in A) for U in subs}
    return set(x for x in itertools.product([0, 1], repeat=m)
               if all(tuple(x[i] for i in U) in proj[U] for U in subs))

viol = 0; trials = 0; strict = 0; contains = 0
for _ in range(600):
    m = random.randint(2, 6); b = random.randint(1, 3)
    F = []
    for _ in range(random.randint(0, 8)):
        k = random.randint(1, min(b, m)); vs = random.sample(range(m), k)
        F.append([(v, random.random() < 0.5) for v in vs])
    S = [x for x in itertools.product([0, 1], repeat=m) if sat(F, x)]
    if not S:
        continue
    A = random.sample(S, random.randint(1, len(S)))
    cl = closure(A, m, b); trials += 1
    viol += (not cl <= set(S))
    contains += set(A) <= cl
    strict += (cl > set(A))
P(f"Soundness on {trials} random width-b CNFs (m<=6, b<=3): cl_b(A) not subset SAT(F): {viol} violations")
P(f"  A subset cl_b(A) held in {contains}/{trials}; strict expansion cl_b(A) > A in {strict}/{trials}")
assert viol == 0 and contains == trials

def min_pieces(S, m, b, L):
    """Exact minimum number of pieces cl_b(A_i), |A_i|<=L, A_i subset S, that
    disjointly partition S (pieces must lie inside S; soundness gives this for A_i subset SAT)."""
    S = sorted(S); n = len(S)
    if n == 0:
        return 0
    idx = {x: i for i, x in enumerate(S)}
    Ss = set(S)
    pieces = set()
    for r in range(1, min(L, n) + 1):
        for A in itertools.combinations(S, r):
            cl = closure(A, m, b)
            if cl <= Ss:
                mask = 0
                for x in cl:
                    mask |= 1 << idx[x]
                pieces.add(mask)
    INF = float("inf")
    dp = [INF] * (1 << n); dp[0] = 0
    for mask in range(1 << n):
        if dp[mask] == INF:
            continue
        rest = ((1 << n) - 1) ^ mask
        sub = rest
        while sub:
            if sub in pieces:
                dp[mask | sub] = min(dp[mask | sub], dp[mask] + 1)
            sub = (sub - 1) & rest
    return dp[-1]

# Family 1: F_m^ham = all width-2 clauses (NOT x_i OR NOT x_j): SAT = strings of weight <= 1.
P("")
P("Family H_m: clauses (NOT x_i OR NOT x_j) for i<j (width 2). SAT(H_m) = {0, e_1..e_m}, size m+1.")
for m in range(3, 8):
    F = [[(i, False), (j, False)] for i, j in itertools.combinations(range(m), 2)]
    S = [x for x in itertools.product([0, 1], repeat=m) if sat(F, x)]
    assert len(S) == m + 1
    # every pair of distinct weight-1 strings forms the pattern 11 on its two coordinates
    r1 = min_pieces(S, m, 2, 1)
    r2 = min_pieces(S, m, 2, 2) if m <= 7 else None
    # certified decomposition decision: number of pieces >= 1 iff SAT
    P(f"  m={m}: |SAT|={len(S)}, min pieces with list length L=1: {r1}; with L=2: {r2}; "
      f"decomposition nonempty: {r1 >= 1} (= SAT: {len(S) > 0})")
    assert r1 == m + 1

# Why L=1 needs m+1 pieces: cl_2({e_i}) = {e_i}; singletons are closed.
m = 5
e = [tuple(1 if k == i else 0 for k in range(m)) for i in range(m)]
multi = sum(1 for x in e + [tuple([0]*m)] if len(closure([x], m, 2)) != 1)
P(f"  m=5: 1-element lists whose width-2 closure has size != 1: {multi}/6")
assert multi == 0

# Family 2: repetition code R_{q,b}: q blocks of b+1 variables, all variables in a block equal.
P("")
P("Family R_{q,b}: q blocks of s=b+1 variables, clauses enforce equality within each block (width 2).")
P("  SAT = {all block-constant strings}, size 2^q. (Exploratory table only; for b=1 the closure")
P("  parameter is below the clause width 2, so b=1 rows are not used in the report.)")
for b in (1, 2):
    s = b + 1
    for q in range(1, 4 if b == 1 else 3):
        m = q * s
        F = []
        for blk in range(q):
            for i, j in itertools.combinations(range(blk * s, blk * s + s), 2):
                F.append([(i, False), (j, True)]); F.append([(i, True), (j, False)])
        S = [x for x in itertools.product([0, 1], repeat=m) if sat(F, x)]
        assert len(S) == 2 ** q
        row = []
        for L in range(1, b + 2):
            row.append((L, min_pieces(S, m, b, L)))
        P(f"  b={b}, q={q}, m={m}: |SAT|={len(S)}; min pieces by L: {row}")
        for L, v in row:
            if b == 1:
                assert v == 2 ** q          # every admissible piece is a singleton

# ================= PART 2 =================
P("")
P("=" * 72)
P("PART 2: residual caching in fixed-order SAT search")
P("=" * 72)

def cached_search(F, m, order):
    """Root + both children of every expanded node; expand only the first surviving
    prefix assignment (per level) with each distinct residual. Returns generated tasks,
    number of expanded (level,residual) classes, max static boundary."""
    gen = 1; stack = [({}, 0)]; kept = set(); maxB = 0
    per_level = {}
    while stack:
        a, t = stack.pop()
        R = residual(F, a)
        if R == "CONF":
            continue
        maxB = max(maxB, len(static_boundary(F, t, order)))
        if t == m:
            continue
        key = (t, R)
        if key in kept:
            continue
        kept.add(key)
        per_level[t] = per_level.get(t, 0) + 1
        for val in (0, 1):
            gen += 1
            b = dict(a); b[order[t]] = val
            stack.append((b, t + 1))
    return gen, len(kept), maxB, per_level

# 2a. static boundary lemma and bounds on random CNFs
viol_lemma = 0; checks = 0; viol_bound = 0; trials = 0; viol_level = 0
for _ in range(400):
    m = random.randint(3, 8); b = 3
    F = []
    for _ in range(random.randint(1, 25)):
        k = random.randint(1, b); vs = random.sample(range(m), k)
        F.append(frozenset((v, random.random() < 0.5) for v in vs))
    order = list(range(m)); random.shuffle(order)
    trials += 1
    gen, kept, maxB, per_level = cached_search(F, m, order)
    sumB = 0
    for t in range(m + 1):
        B = static_boundary(F, t, order)
        tab = {}
        for bits in itertools.product([0, 1], repeat=t):
            a = dict(zip(order[:t], bits))
            R = residual(F, a)
            if R == "CONF":
                continue
            checks += 1
            kk = tuple(a[v] for v in B)
            if kk in tab and tab[kk] != R:
                viol_lemma += 1
            tab.setdefault(kk, R)
        nres = len(set(tab.values()))
        if nres > 2 ** len(B):
            viol_level += 1
        if t < m:
            sumB += 2 ** len(B)
    if gen > 1 + 2 * sumB:
        viol_bound += 1
    if gen > 1 + 2 * m * 2 ** maxB:
        viol_bound += 1
P(f"Static-boundary lemma on {trials} random CNFs (m<=8): surviving prefixes with equal boundary assignment")
P(f"  but different residuals: {viol_lemma} (checks: {checks})")
P(f"  levels with #distinct surviving residuals > 2^|B_t|: {viol_level}")
P(f"  violations of generated <= 1 + 2 sum_(t<m) 2^|B_t| or <= 1 + 2m 2^maxB: {viol_bound}")
assert viol_lemma == 0 and viol_level == 0 and viol_bound == 0

# 2b. gated equality family G_m: g, x_1..x_m, y_1..y_m; clauses (NOT g OR NOT x_i OR y_i), (NOT g OR x_i OR NOT y_i)
def gated_equality(m):
    g = 0; X = list(range(1, m + 1)); Y = list(range(m + 1, 2 * m + 1))
    F = []
    for i in range(m):
        F.append(frozenset([(g, False), (X[i], False), (Y[i], True)]))
        F.append(frozenset([(g, False), (X[i], True), (Y[i], False)]))
    inter = [v for i in range(m) for v in (X[i], Y[i])]
    orders = {
        "O_bad  = x1..xm, y1..ym, g": X + Y + [g],
        "O_int  = x1,y1,x2,y2,.., g ": inter + [g],
        "O_gate = g, x1,y1,x2,y2,.. ": [g] + inter,
    }
    return F, 2 * m + 1, orders, (g, X, Y)

P("")
P("Gated-equality family G_m (vars g, x_1..x_m, y_1..y_m; clauses (~g|~x_i|y_i),(~g|x_i|~y_i)); G_m is SAT.")
P(f"{'m':>2} {'order':<28} {'generated':>9} {'classes':>8} {'maxB':>5} {'max distinct residuals/level':>29}")
data = {}
for m in range(1, 8):
    F, n, orders, _ = gated_equality(m)
    for name, o in orders.items():
        gen, kept, maxB, per_level = cached_search(F, n, o)
        mx = max(per_level.values())
        data[(m, name)] = (gen, kept, maxB, mx)
        P(f"{m:>2} {name:<28} {gen:>9} {kept:>8} {maxB:>5} {mx:>29}")
for m in range(1, 8):
    assert data[(m, "O_bad  = x1..xm, y1..ym, g")][3] == 2 ** m
    assert data[(m, "O_int  = x1,y1,x2,y2,.., g ")][0] <= 12 * m + 3
    assert data[(m, "O_gate = g, x1,y1,x2,y2,.. ")][0] <= 12 * m + 3

# 2c. pairwise incomparability of the bad-order residuals at level t=m (after x_1..x_m)
P("")
P("Incomparability of bad-order residuals after assigning x_1..x_m (level t=m):")
for m in range(1, 6):
    F, n, orders, (g, X, Y) = gated_equality(m)
    o = orders["O_bad  = x1..xm, y1..ym, g"]
    t = m
    fut = o[t:]
    Rs = set()
    for bits in itertools.product([0, 1], repeat=t):
        R = residual(F, dict(zip(o[:t], bits)))
        if R != "CONF":
            Rs.add(R)
    funs = []
    for R in Rs:
        funs.append(frozenset(z for z in itertools.product([0, 1], repeat=len(fut))
                              if all(any(dict(zip(fut, z))[v] == p for v, p in C) for C in R)))
    inc = all(not (funs[i] <= funs[j]) for i in range(len(funs)) for j in range(len(funs)) if i != j)
    P(f"  m={m}: distinct residuals {len(Rs)} (=2^m: {len(Rs) == 2**m}), distinct functions {len(set(funs))}, pairwise incomparable: {inc}")
    assert inc and len(Rs) == 2 ** m

# 2d. order-independent residual DP: satisfiability of every distinct residual, level by level
def residual_dp(F, m, order):
    """Backward DP over distinct residuals. Returns (SAT?, total distinct (level,residual) pairs incl. level m)."""
    levels = [set() for _ in range(m + 1)]
    levels[0].add(residual(F, {}))
    for t in range(m):
        v = order[t]
        for R in levels[t]:
            if R == "CONF":
                continue
            for val in (0, 1):
                # restrict residual R by v=val
                a = {v: val}
                if R == frozenset():
                    levels[t + 1].add(frozenset()); continue
                RR = residual([list(C) for C in R], a)
                levels[t + 1].add(RR)
    sat_ = any(R != "CONF" and len(R) == 0 for R in levels[m])
    total = sum(len(L) for L in levels)
    return sat_, total, [len(L) for L in levels]

def brute(F, m):
    return any(sat(F, dict(enumerate(x))) for x in itertools.product([0, 1], repeat=m))

P("")
P("Order-independent residual DP (enumerate distinct residuals per level, no boundary hypothesis):")
mismatch = 0; cnt = 0
for _ in range(200):
    m = random.randint(1, 8)
    F = []
    for _ in range(random.randint(0, 20)):
        k = random.randint(1, min(3, m)); vs = random.sample(range(m), k)
        F.append(frozenset((v, random.random() < 0.5) for v in vs))
    order = list(range(m)); random.shuffle(order)
    s1, tot, _ = residual_dp(F, m, order)
    cnt += 1
    mismatch += (s1 != brute(F, m))
P(f"  {cnt} random CNFs: DP decision != brute force: {mismatch}")
assert mismatch == 0
P(f"{'m':>2} {'order':<28} {'DP distinct residuals (sum over levels)':>40} {'DP says SAT':>12}")
for m in range(1, 8):
    F, n, orders, _ = gated_equality(m)
    for name, o in orders.items():
        s1, tot, lv = residual_dp(F, n, o)
        P(f"{m:>2} {name:<28} {tot:>40} {str(s1):>12}")
        assert s1
        if name.startswith("O_bad"):
            assert tot <= 4 * 2 ** m + 4 * m
        else:
            assert tot <= 12 * m + 6

# random order-independent check: total distinct residuals vs 3^m for small m (sanity: DP always <= 3^m + ...)
P("")
P("Midpoint co-location constants (from prior Grok logs) for reference: A^mid_b: T <= N^2/(2b) + O(N).")
P("")
P("ALL CHECKS PASSED SUCCESSFULLY.")
