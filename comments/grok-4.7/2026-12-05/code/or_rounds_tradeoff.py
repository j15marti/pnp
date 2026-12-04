#!/usr/bin/env python3
"""ORT-1: exact deterministic round/query tradeoff for OR-oracle arbitrary-member search.
Universe [K]; unknown Y subset of [K]; query U returns [U & Y != 0].
Goal: output some v in Y, or NONE iff Y empty. r adaptive rounds, each a nonadaptive batch.
Claim: optimal worst-case total queries = L_r(m), m = K+1 (no promise) or K (Y nonempty),
L_r(m) = min{ q_1+...+q_r : prod (q_i+1) >= m }.
Parts: (A) recursion == closed form; (B) the prefix/min-finding algorithm attains L_r exactly
(simulated on all 2^K sets); (C) brute-force game search: no r-round algorithm beats L_r
for small K, r; (D) table."""
import itertools, functools, math, sys, json
from math import prod

@functools.lru_cache(None)
def L_rec(r, m):
    if m <= 1: return 0
    if r == 0: return math.inf
    return min(q + L_rec(r-1, -(-m//(q+1))) for q in range(1, m))

def L_closed(r, m):
    if m <= 1: return 0
    best = math.inf
    # brute force over q vectors (small m only)
    def rec(i, p, s):
        nonlocal best
        if s >= best: return
        if p >= m: best = s; return
        if i == r: return
        for q in range(0, m):
            rec(i+1, p*(q+1), s+q)
            if p*(q+1) >= m: break
    rec(0, 1, 0)
    return best

def plan(r, m):
    """optimal q-vector via recursion"""
    qs = []
    while m > 1:
        q = min(range(1, m), key=lambda q: (q + L_rec(r-1, -(-m//(q+1))), q))
        qs.append(q); m = -(-m//(q+1)); r -= 1
    return qs

def prefix_algo(K, Y, r, promise):
    """min-finding prefix algorithm; positions = elements 1..K (+ NONE at K+1 if no promise).
    Returns (output, queries used, rounds used)."""
    lo, hi = 1, (K if promise else K+1)   # min(Y) (or K+1 for NONE) lies in [lo,hi]
    used = 0; rounds = 0
    m = hi - lo + 1
    for q in plan(r, m):
        rounds += 1
        size = hi - lo + 1
        g = q + 1
        blk = -(-size // g)
        cuts = [lo + blk*t - 1 for t in range(1, g) if lo + blk*t - 1 < hi]
        # query U_t = {lo..cut_t} (elements only); all issued nonadaptively this round
        ans = [any(lo <= y <= c for y in Y) for c in cuts]
        used += len(cuts)
        newlo, newhi = lo, hi
        prev = lo - 1
        found = False
        for c, a in zip(cuts, ans):
            if a: newlo, newhi = prev+1, c; found = True; break
            prev = c
        if not found: newlo, newhi = prev+1, hi
        lo, hi = newlo, newhi
    assert lo == hi
    out = None if lo == K+1 else lo
    return out, used, rounds

def partB(maxK=10, maxr=5):
    bad = 0; checks = 0
    for K in range(1, maxK+1):
        for r in range(1, maxr+1):
            for promise in (False, True):
                m = K if promise else K+1
                target = L_rec(r, m)
                worst = 0
                for mask in range(1 if promise else 0, 1 << K):
                    Y = [i+1 for i in range(K) if mask >> i & 1]
                    out, used, rounds = prefix_algo(K, Y, r, promise)
                    ok = (out is None and not Y) or (out in Y)
                    checks += 1
                    if not ok or rounds > r: bad += 1
                    worst = max(worst, used)
                if worst != target: bad += 1
    return checks, bad

# ---------- (C) brute-force game search ----------
def solvable0(fam, K):
    """fam: frozenset of masks. Can output without queries?"""
    if fam == frozenset([0]): return True
    if 0 in fam: return False
    inter = (1 << K) - 1
    for y in fam: inter &= y
    return inter != 0

def split(fam, batch):
    cls = {}
    for y in fam:
        key = tuple(bool(u & y) for u in batch)
        cls.setdefault(key, []).append(y)
    return [frozenset(v) for v in cls.values()]

def V(fam, r, budget, K, queries, memo):
    """True iff fam solvable with r rounds and <= budget total worst-case queries."""
    key = (fam, r, budget)
    if key in memo: return memo[key]
    if solvable0(fam, K): memo[key] = True; return True
    if r == 0 or budget == 0: memo[key] = False; return False
    res = False
    # useful queries only: those that split fam
    useful = [u for u in queries if 0 < sum(1 for y in fam if u & y) < len(fam)]
    # dedupe queries by induced partition of fam
    seen = {}; 
    for u in useful:
        sig = frozenset(y for y in fam if u & y)
        seen.setdefault(sig, u)
    useful = list(seen.values())
    for q in range(1, budget+1):
        for batch in itertools.combinations(useful, q):
            if all(V(c, r-1, budget-q, K, queries, memo) for c in split(fam, batch)):
                res = True; break
        if res: break
    memo[key] = res
    return res

def partC(cases):
    out = []
    for K, r in cases:
        queries = list(range(1, 1 << K))
        for promise in (False, True):
            fam = frozenset(range(1 if promise else 0, 1 << K))
            m = K if promise else K+1
            t = L_rec(r, m)
            memo = {}
            below = V(fam, r, t-1, K, queries, memo) if t >= 1 else False
            at = V(fam, r, t, K, queries, memo)
            out.append(dict(K=K, r=r, promise=promise, L=t, solvable_with_L_minus_1=below, solvable_with_L=at))
            print(f"  K={K} r={r} promise={promise}: L_r={t}  exists algo with L-1? {below}  with L? {at}", flush=True)
    return out

if __name__ == "__main__":
    res = {}
    print("(A) recursion vs closed form, r<=8, m<=200")
    mism = sum(1 for r in range(1, 9) for m in range(1, 201) if L_rec(r, m) != L_closed(r, m))
    print("   mismatches:", mism); res["A_mismatches"] = mism
    print("(B) prefix algorithm attains L_r exactly, all Y, K<=10, r<=5")
    checks, bad = partB(); print(f"   {checks} runs, {bad} failures"); res["B"] = [checks, bad]
    print("(C) exhaustive game search (dedup by induced partition)")
    cases = [(K, 1) for K in range(1, 5)] + [(K, 2) for K in range(2, 7)] + [(K, 3) for K in range(3, 6)]
    res["C"] = partC(cases)
    print("(D) table L_r(2^w+1) (no promise, K=2^w)")
    tab = {}
    for w in [2, 4, 6, 8, 10, 12, 16, 20]:
        m = 2**w + 1
        row = [L_rec(r, m) for r in (1, 2, 3, 4, 6, 8)] + [math.ceil(math.log2(m))]
        tab[w] = row
        print(f"   w={w:2d}: r=1,2,3,4,6,8 -> {row[:-1]} ; fully adaptive ceil(log2 m)={row[-1]}")
    res["D"] = tab
    json.dump(res, open("or_rounds_tradeoff_results.json", "w"), indent=1, default=str)
