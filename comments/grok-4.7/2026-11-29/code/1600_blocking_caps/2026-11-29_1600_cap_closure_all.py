#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-29 16:00 KST (merged single file).
Hyperplane-blocking caps over GF(3) as infeasible normalized signed B-tables that
defeat the projective-line rule, quadratic product closure, moment consistency and
GF(2) parity shadow; rank-one moment terminal (3^k) decides the small blocks.
Run: python3 2026-11-29_1600_cap_closure_all.py   (pure Python 3, ~15 s)."""

# ======================================================================
# from cap_closure.py
# ======================================================================
"""Grok 4.7 work 2026-11-29 (KST): hyperplane-blocking caps over GF(3) as
no-projective-line infeasible signed B-table systems.

Model (UCAC 22:00 / handoff e8608e8): original signs X_i in {1,-1} subset GF(3);
a normalized B row (four signed literals, repeats allowed) is the exact GF(3)
equation sum s_k X_{v_k} = 0.  If the row space of the B-table system equals the
relation space of an n x d form matrix F, feasible sign vectors are exactly
X = F z with every coordinate form f_i z nonzero.  Infeasible  <=>  the
projective point set S = {<f_i>} meets every hyperplane z^perp of PG(d-1,3).

This script, pure Python, no dependencies:
  (1) builds the elliptic-quadric ovoid in PG(3,3) (10 points);
  (2) checks cap property and hyperplane blocking (brute force 3^d);
  (3) runs the projective-line rule + quadratic product closure + rank-one
      moment terminal as described in the 22:00 synthesis, to a fixed point;
  (4) checks B-table realizability (relation space spanned by weight<=4 words)
      and the GF(2) parity shadow consistency;
  (5) random greedy search for hyperplane-blocking caps in PG(4,3), PG(5,3)
      and records which survive the degree-two closure (moment space
      consistent, no product constants) -- degree-two pseudo-solutions.
"""
import itertools, random, sys, json, time

P = 3
def norm(v):
    v = [x % 3 for x in v]
    for x in v:
        if x:
            inv = x  # 1->1, 2->2 (2*2=4=1)
            return tuple((y * inv) % 3 for y in v)
    return tuple(v)

def dot(a, b):
    return sum(x * y for x, y in zip(a, b)) % 3

def rref(rows, ncols):
    """RREF over GF(3). rows: list of lists (augmented allowed). returns (R, pivots)."""
    R = [list(r) for r in rows]
    piv = []; r = 0
    for c in range(ncols):
        p = None
        for i in range(r, len(R)):
            if R[i][c] % 3:
                p = i; break
        if p is None: continue
        R[r], R[p] = R[p], R[r]
        inv = R[r][c] % 3  # self-inverse
        R[r] = [(x * inv) % 3 for x in R[r]]
        for i in range(len(R)):
            if i != r and R[i][c] % 3:
                f = R[i][c]
                R[i] = [(x - f * y) % 3 for x, y in zip(R[i], R[r])]
        piv.append(c); r += 1
        if r == len(R): break
    return R[:r] + [x for x in R[r:] if any(v % 3 for v in x)], piv

def nullspace(rows, n):
    """basis of {x in GF(3)^n : rows x = 0}"""
    if not rows:
        return [[1 if i == j else 0 for i in range(n)] for j in range(n)]
    R, piv = rref(rows, n)
    R = R[:len(piv)]
    free = [c for c in range(n) if c not in piv]
    basis = []
    for f in free:
        v = [0] * n; v[f] = 1
        for i, c in enumerate(piv):
            v[c] = (-R[i][f]) % 3
        basis.append(v)
    return basis

def rank(rows, n):
    if not rows: return 0
    return len(rref(rows, n)[1])

def all_points(d):
    pts = set()
    for v in itertools.product(range(3), repeat=d):
        if any(v): pts.add(norm(v))
    return sorted(pts)

def feasible(forms, d):
    """brute force: exists z with all f.z != 0 ; returns witness or None"""
    for z in itertools.product(range(3), repeat=d):
        if all(dot(f, z) for f in forms):
            return z
    return None

def is_cap(S):
    Sset = set(S)
    for a, b in itertools.combinations(S, 2):
        if norm([x + y for x, y in zip(a, b)]) in Sset: return False
        if norm([x - y for x, y in zip(a, b)]) in Sset: return False
    return True

# ---------------- moment space ----------------
def sym_index(d):
    idx = {}
    for j in range(d):
        for k in range(j, d):
            idx[(j, k)] = len(idx)
    return idx

def bilin_row(f, g, idx, d):
    """coefficients of f M g^T in the symmetric unknowns M_jk (j<=k)."""
    row = [0] * len(idx)
    for j in range(d):
        for k in range(d):
            c = f[j] * g[k] % 3
            if c:
                key = (j, k) if j <= k else (k, j)
                row[idx[key]] = (row[idx[key]] + c) % 3
    return row

def moment_space(forms, d):
    """affine space {M sym : f M f^T = 1 all f}. returns (consistent, R, piv, nunk)."""
    idx = sym_index(d); nunk = len(idx)
    rows = [bilin_row(f, f, idx, d) + [1] for f in forms]
    R, piv = rref(rows, nunk)  # pivots only over unknown columns
    consistent = not any(all(x == 0 for x in r[:nunk]) and r[nunk] % 3 for r in R)
    return consistent, R, piv, nunk, idx

def reduce_functional(row, R, piv, nunk):
    """reduce linear functional (coeffs over unknowns) modulo row space; returns
    (is_constant, constant) for its value on the affine space."""
    v = list(row) + [0]
    for i, c in enumerate(piv):
        if v[c] % 3:
            f = v[c]
            v = [(x - f * y) % 3 for x, y in zip(v, R[i])]
    if any(x % 3 for x in v[:nunk]):
        return False, None
    # value = -(accumulated rhs) ... we subtracted f*rhs into v[nunk]
    return True, (-v[nunk]) % 3

# ---------------- closure (projective + quadratic + rank-one terminal) -----------
def closure(forms, d, enum_cap=12, log=None):
    """Run the 22:00-synthesis closure to a fixed point. Returns dict."""
    stats = {"rounds": 0, "line_restrictions": 0, "product_restrictions": 0,
             "pair_tests": 0}
    F = [list(f) for f in forms]
    while True:
        stats["rounds"] += 1
        if any(all(x == 0 for x in f) for f in F):
            return dict(stats, verdict="REJECT", reason="zero form", d=d)
        pts = sorted(set(norm(f) for f in F)); S = set(pts)
        restriction = None
        for a, b in itertools.combinations(pts, 2):
            sp = norm([x + y for x, y in zip(a, b)]) in S
            sm = norm([x - y for x, y in zip(a, b)]) in S
            if sp and sm:
                return dict(stats, verdict="REJECT", reason="complete projective line", d=d)
            if sp:   restriction = [(x - y) % 3 for x, y in zip(a, b)]; break
            if sm:   restriction = [(x + y) % 3 for x, y in zip(a, b)]; break
        if restriction is not None:
            stats["line_restrictions"] += 1
        else:
            ok, R, piv, nunk, idx = moment_space(pts, d)
            if not ok:
                return dict(stats, verdict="REJECT", reason="moment space inconsistent", d=d)
            for i, j in itertools.combinations(range(len(pts)), 2):
                stats["pair_tests"] += 1
                const, c = reduce_functional(bilin_row(pts[i], pts[j], idx, d), R, piv, nunk)
                if const:
                    if c == 0:
                        return dict(stats, verdict="REJECT", reason="zero product constant", d=d)
                    # f_i z = c f_j z  (c in {1,2}, c^{-1} = c)
                    restriction = [(x - c * y) % 3 for x, y in zip(pts[i], pts[j])]
                    break
            if restriction is not None:
                stats["product_restrictions"] += 1
            else:
                k = nunk - len(piv)
                res = dict(stats, verdict="STALL", d=d, n_points=len(pts),
                           moment_unknowns=nunk, moment_rank=len(piv), moment_nullity=k)
                # rank-one terminal by enumeration of 3^k (only if k small)
                if k <= enum_cap:
                    res["rank_one_terminal"] = rank_one_terminal(R, piv, nunk, idx, d)
                return res
        # apply restriction r.z = 0 : z = K w
        K = nullspace([restriction], d)  # basis vectors (d-1 of them)
        F = [[dot(f, kcol) for kcol in K] for f in F]
        d = len(K)

def rank_one_terminal(R, piv, nunk, idx, d):
    free = [c for c in range(nunk) if c not in piv]
    count = 0; r1 = 0
    for vals in itertools.product(range(3), repeat=len(free)):
        x = [0] * nunk
        for c, v in zip(free, vals): x[c] = v
        for i in reversed(range(len(piv))):
            c = piv[i]
            s = R[i][nunk]
            for cc in range(nunk):
                if cc != c: s -= R[i][cc] * x[cc]
            x[c] = s % 3
        M = [[x[idx[(min(j, k), max(j, k))]] for k in range(d)] for j in range(d)]
        count += 1
        if rank(M, d) == 1: r1 += 1
    return {"moment_points": count, "rank_one_points": r1,
            "decision": "ACCEPT" if r1 else "REJECT"}

# ---------------- realizability and GF(2) shadow --------------------
def relation_space(forms, d):
    n = len(forms)
    # relations r with sum r_i f_i = 0 : null space of the d x n matrix F^T
    FT = [[forms[i][j] for i in range(n)] for j in range(d)]
    return nullspace(FT, n)

def low_weight_span(forms, d, wmax=4):
    n = len(forms)
    Rb = relation_space(forms, d)
    dimR = len(Rb)
    words = []
    for w in range(2, wmax + 1):
        for supp in itertools.combinations(range(n), w):
            sub = [forms[i] for i in supp]
            # relations supported exactly on supp: null space of d x w
            FT = [[sub[i][j] for i in range(w)] for j in range(d)]
            for v in nullspace(FT, w):
                if all(v):
                    word = [0] * n
                    for i, c in zip(supp, v): word[i] = c
                    words.append(word)
    rk = rank(words, n) if words else 0
    mind = min((sum(1 for x in wd if x) for wd in words), default=None)
    return dimR, rk, len(words), mind, words

def btable_rows(words, n):
    """pick a basis of weight<=4 words and write each as a normalized B row:
    four (var, sign) literals, sign +1 -> GF3 coeff 1, sign -1 -> coeff 2."""
    basis = []; cur = []
    for w in sorted(words, key=lambda w: sum(1 for x in w if x)):
        if rank(cur + [w], n) > len(cur):
            cur.append(w); basis.append(w)
    rows = []
    for w in basis:
        lits = [(i, 1 if c == 1 else -1) for i, c in enumerate(w) if c]
        if len(lits) == 4:
            rows.append(lits)
        elif len(lits) == 3:
            # -s X_a + t X_b + u X_c  ==  (a,s),(a,s),(b,t),(c,u)
            (a, ca), b, c = lits
            rows.append([(a, -ca), (a, -ca), b, c])
        elif len(lits) == 2:
            a, b = lits
            rows.append([(a[0], 1), (a[0], -1), a, b])
    return rows

def check_btable(rows, n, forms, d):
    """exhaustive check over all 2^n sign vectors: B-table feasible set equals
    {sign vectors X = F z}; returns (#feasible sign vectors)."""
    cnt = 0
    for bits in itertools.product((1, -1), repeat=n):
        if all(sum(s * bits[v] for v, s in row) == 0 for row in rows):
            cnt += 1
    return cnt

def gf2_shadow(rows, n):
    """parity: each B row has an even number of -1 literals ->
    XOR of (bit_v xor [s=-1]) over literals = 0.  bit=1 means X=-1."""
    eqs = []
    for row in rows:
        e = [0] * (n + 1)
        for v, s in row:
            e[v] ^= 1
            if s == -1: e[n] ^= 1
        eqs.append(e)
    # GF2 elimination
    R = [list(e) for e in eqs]; r = 0
    for c in range(n):
        p = next((i for i in range(r, len(R)) if R[i][c]), None)
        if p is None: continue
        R[r], R[p] = R[p], R[r]
        for i in range(len(R)):
            if i != r and R[i][c]:
                R[i] = [x ^ y for x, y in zip(R[i], R[r])]
        r += 1
    consistent = not any(all(x == 0 for x in e[:n]) and e[n] for e in R)
    return consistent, r

# ---------------- ovoid ----------------
def ovoid():
    Q = lambda x: (x[0] * x[1] + x[2] ** 2 + x[3] ** 2) % 3
    return [p for p in all_points(4) if Q(p) == 0]

def to_original_basis(S, d):
    """choose d independent points of S as the free (original) coordinates,
    so that the chart matches UCAC 'free carrier coordinates are original'."""
    basis = []
    for p in S:
        if rank(basis + [list(p)], d) > len(basis):
            basis.append(list(p))
        if len(basis) == d: break
    if len(basis) < d:
        return None  # S does not span: degenerate (lower-dimensional) instance
    # forms in new coordinates: f' = f B^{-1} where rows of B are basis points?
    # we want f'_i(w) = f_i(z) with z = C w and basis points mapping to e_j:
    # need f_{b_j} C = e_j  ->  C = Bmat^{-1}, Bmat rows = basis points.
    Bm = basis
    # invert Bm over GF3
    aug = [list(Bm[i]) + [1 if i == j else 0 for j in range(d)] for i in range(d)]
    Rr, piv = rref(aug, d)
    C = [r[d:] for r in Rr]  # Bm^{-1}
    newS = [tuple(sum(p[k] * C[k][j] for k in range(d)) % 3 for j in range(d)) for p in S]
    return newS

# ---------------- greedy cap search ----------------
def hyperplanes(d):
    return all_points(d)

def random_blocking_cap(d, rng, tries=200):
    pts = all_points(d); H = hyperplanes(d)
    for _ in range(tries):
        order = pts[:]; rng.shuffle(order)
        S = []; Sset = set()
        forbidden = set()
        for p in order:
            if p in Sset or p in forbidden: continue
            S.append(p); Sset.add(p)
            for q in S[:-1]:
                forbidden.add(norm([x + y for x, y in zip(p, q)]))
                forbidden.add(norm([x - y for x, y in zip(p, q)]))
        # S is a complete cap; test blocking
        if all(any(dot(h, s) == 0 for s in S) for h in H):
            # greedily delete points while still blocking (keeps cap)
            changed = True
            while changed:
                changed = False
                for s in list(S):
                    T = [t for t in S if t != s]
                    if all(any(dot(h, t) == 0 for t in T) for h in H):
                        S = T; changed = True; break
            return S
    return None

def part1_ovoid_and_search():
    out = {}
    print("=== Ovoid (elliptic quadric x0x1+x2^2+x3^2) in PG(3,3) ===")
    S = ovoid(); d = 4
    print("points:", len(S), "cap:", is_cap(S))
    S2 = to_original_basis(S, d)
    print("forms in original-basis chart:", S2)
    print("feasible (brute force 3^4):", feasible(S2, d))
    cl = closure(S2, d)
    print("closure:", cl)
    dimR, rk, nw, mind, words = low_weight_span(S2, d)
    print("relation space dim:", dimR, " span(weight<=4 words) rank:", rk,
          " #words:", nw, " min weight:", mind)
    rows = btable_rows(words, len(S2))
    print("normalized B-table rows (var,sign):")
    for r in rows: print("   ", r)
    print("B-table feasible sign vectors (exhaustive 2^10):", check_btable(rows, len(S2), S2, d))
    print("GF(2) parity shadow consistent / rank:", gf2_shadow(rows, len(S2)))
    out["ovoid"] = dict(points=len(S2), cap=is_cap(S2), closure=cl, relation_dim=dimR,
                        lowweight_rank=rk, btable_rows=rows,
                        gf2=gf2_shadow(rows, len(S2)))
    # proper subsets: is any 9-subset already blocking? (minimality)
    blocks9 = sum(1 for T in itertools.combinations(S2, 9) if feasible(list(T), d) is None)
    print("blocking 9-subsets of ovoid:", blocks9)
    out["ovoid"]["blocking_9_subsets"] = blocks9

    # exhaustive check in PG(3,3): every blocking cap -> closure verdict
    print("\n=== random greedy (then deletion-minimalized) hyperplane-blocking caps, d=4,5,6 (sample, not exhaustive) ===")
    rng = random.Random(20261129)
    for d in (4, 5, 6):
        seen = {}
        trials = {4: 60, 5: 60, 6: 25}[d]
        for t in range(trials):
            S = random_blocking_cap(d, rng, tries=50)
            if S is None:
                seen.setdefault("no_blocking_cap_found", 0); seen["no_blocking_cap_found"] += 1
                continue
            S2 = to_original_basis(S, d)
            if S2 is None:
                seen.setdefault("non_spanning", 0); seen["non_spanning"] += 1
                continue
            assert feasible(S2, d) is None and is_cap(S2)
            cl = closure(S2, d, enum_cap=0)
            key = (len(S2), cl["verdict"], cl.get("reason"), cl.get("moment_nullity"),
                   cl["line_restrictions"], cl["product_restrictions"])
            if key not in seen:
                seen[key] = 0
                if cl["verdict"] == "STALL":
                    out.setdefault("stall_examples", []).append(
                        {"d": d, "points": [list(p) for p in S2], "closure": cl})
            seen[key] += 1
        print(f"d={d}: minimalized blocking caps found:")
        for k, v in seen.items(): print("    ", k, "x", v)
        out[f"search_d{d}"] = {str(k): v for k, v in seen.items()}
    json.dump(out, open("cap_closure_results.json", "w"), indent=1, default=str)



# ======================================================================
# from glue_family.py
# ======================================================================
"""Part 2: (a) certify one d=5 blocking-cap STALL block; (b) glue k copies
with cross-block linker points (kept a cap) -> connected, infeasible
(superset of a blocking set), test whether projective+quadratic closure stalls
and record the residual moment nullity growth.  Imports cap_closure.py."""
import itertools, json, random, sys

def components(forms, d):
    parent = list(range(d))
    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]; x = parent[x]
        return x
    for f in forms:
        s = [j for j in range(d) if f[j]]
        for a in s[1:]:
            parent[find(a)] = find(s[0])
    return len(set(find(j) for j in range(d)))

def gf2_all_words(words, n):
    rows = []
    for w in words:
        rows.append([(i, 1 if c == 1 else -1) for i, c in enumerate(w) if c])
    return gf2_shadow(rows, n)

def report_instance(name, S, d, enum_cap, lowweight=True):
    r = {"name": name, "d": d, "n_forms": len(S), "cap": is_cap(S),
         "chart_components": components(S, d)}
    r["closure"] = closure(S, d, enum_cap=enum_cap)
    if lowweight:
        dimR, rk, nw, mind, words = low_weight_span(S, d)
        r.update(relation_dim=dimR, lowweight_rank=rk, lowweight_words=nw,
                 min_relation_weight=mind,
                 gf2_shadow_all_words=gf2_all_words(words, len(S)))
        r["btable_rows"] = btable_rows(words, len(S))
    return r

def part2_naive_glue():
    rng = random.Random(20261129)
    # (a) find a d=5 STALL block with 10 forms (deterministic seed)
    block = None
    while block is None:
        S = random_blocking_cap(5, rng, tries=50)
        if S is None: continue
        S2 = to_original_basis(S, 5)
        if S2 is None: continue
        cl = closure(S2, 5, enum_cap=0)
        if cl["verdict"] == "STALL" and len(S2) == 10:
            block = S2
    assert feasible(block, 5) is None
    out = {}
    rb = report_instance("block_d5", block, 5, enum_cap=8)
    print(json.dumps({k: v for k, v in rb.items() if k != "btable_rows"}, default=str))
    print("block forms:", block)
    print("block B-table rows:", rb["btable_rows"])
    nB = len(block)
    print("B-table feasible sign vectors (exhaustive 2^10):",
          check_btable(rb["btable_rows"], nB, block, 5))
    out["block"] = rb; out["block_forms"] = [list(p) for p in block]

    # (b) gluing
    others = [p for p in all_points(5) if p not in set(norm(b) for b in block)]
    for k in (2, 3, 4):
        d = 5 * k
        S = []
        for a in range(k):
            for p in block:
                v = [0] * d
                v[5 * a:5 * a + 5] = p
                S.append(tuple(v))
        # linkers: for consecutive blocks add u (+) v with u,v non-block points,
        # retry until cap preserved; 2 linkers per consecutive pair
        lr = random.Random(1000 + k)
        added = 0
        for a in range(k - 1):
            cnt = 0; guard = 0
            while cnt < 2 and guard < 5000:
                guard += 1
                u = lr.choice(others); v = lr.choice(others)
                w = [0] * d
                w[5 * a:5 * a + 5] = u
                w[5 * (a + 1):5 * (a + 1) + 5] = v
                T = S + [norm(w)]
                if norm(w) in set(S): continue
                # cap check only for new point
                Sset = set(S); ok = True
                for q in S:
                    if norm([x + y for x, y in zip(w, q)]) in Sset or \
                       norm([x - y for x, y in zip(w, q)]) in Sset:
                        ok = False; break
                if ok:
                    S = T; cnt += 1; added += 1
        r = report_instance(f"glued_k{k}", S, d, enum_cap=0, lowweight=(k <= 2))
        r["linkers"] = added
        print(json.dumps({kk: vv for kk, vv in r.items() if kk != "btable_rows"}, default=str))
        out[f"glued_k{k}"] = r
    json.dump(out, open("glue_family_results.json", "w"), indent=1, default=str)



# ======================================================================
# from filtered_family.py
# ======================================================================
"""Part 3: blocks that survive ALL of: signed normalization, projective-line
rule, quadratic product closure + moment consistency, AND the GF(2) parity
shadow of every weight-4 relation word; B-table realizable. Then glue with
weight-4-realizable linkers (w = p + q + r, p in block a, q,r in block a+1)."""
import itertools, json, random

def parity_rows(words):
    return [[(i, 1 if c == 1 else -1) for i, c in enumerate(w) if c] for w in words]

def gf2_ok(words, n):
    assert all(sum(1 for x in w if x) == 4 for w in words)
    return gf2_shadow(parity_rows(words), n)[0]

def full_filter(S, d, enum_cap):
    cl = closure(S, d, enum_cap=enum_cap)
    dimR, rk, nw, mind, words = low_weight_span(S, d)
    rows = btable_rows(words, len(S))
    return dict(closure=cl, relation_dim=dimR, lowweight_rank=rk, n_words=nw,
                min_weight=mind, realizable=(rk == dimR),
                gf2_rows_consistent=gf2_shadow(rows, len(S))[0],
                gf2_allwords_consistent=gf2_ok(words, len(S)) if words else True,
                chart_components=components(S, d), btable_rows=rows)

def part3_filtered_blocks():
    out = {}
    # ovoid
    S = to_original_basis(ovoid(), 4)
    r = full_filter(S, 4, 8)
    print("ovoid:", {k: v for k, v in r.items() if k != "btable_rows"})
    out["ovoid"] = r
    rng = random.Random(777)
    found = {}
    for d in (5, 6):
        stats = {}
        for t in range({5: 400, 6: 120}[d]):
            Sb = random_blocking_cap(d, rng, tries=50)
            if Sb is None: continue
            S2 = to_original_basis(Sb, d)
            if S2 is None: continue
            r = full_filter(S2, d, enum_cap=0)
            key = (len(S2), r["closure"]["verdict"], r["realizable"],
                   r["gf2_allwords_consistent"], r["gf2_rows_consistent"])
            stats[key] = stats.get(key, 0) + 1
            if (r["closure"]["verdict"] == "STALL" and r["realizable"]
                    and r["gf2_allwords_consistent"] and d not in found):
                found[d] = (S2, r)
        print(f"d={d} (n, closure, realizable, gf2_allwords_ok, gf2_rows_ok): count")
        for k, v in sorted(stats.items(), key=str): print("   ", k, v)
        out[f"stats_d{d}"] = {str(k): v for k, v in stats.items()}
    for d, (S2, r) in found.items():
        r2 = full_filter(S2, d, enum_cap=12)
        print(f"survivor d={d}: forms={S2}")
        print("   closure+terminal:", r2["closure"])
        print("   rows:", r2["btable_rows"])
        print("   exhaustive B-table feasible count:", check_btable(r2["btable_rows"], len(S2), S2, d))
        out[f"survivor_d{d}"] = dict(forms=[list(p) for p in S2], **r2)
    json.dump(out, open("filtered_family_results.json", "w"), indent=1, default=str)
    return found



# ======================================================================
# from glued_survivor.py
# ======================================================================
"""Part 4: glue k copies of the d=5 survivor block (11 forms, 6 B rows) with
linkers w = p + s*q + t*r (p in block a, q,r in block a+1), each giving a
weight-4 relation word, so every glued instance is a normalized B-table.
Infeasible for every k (superset of a hyperplane-blocking set).  Record
closure verdict, residual moment nullity, GF(2) shadow consistency."""
import itertools, json, random, time

BLOCK = [(1,0,0,0,0),(0,1,0,0,0),(0,0,1,0,0),(0,0,0,1,0),(0,0,0,0,1),
         (1,1,2,2,0),(0,1,2,0,2),(0,2,2,2,2),(0,2,1,2,0),(1,0,2,1,1),(2,1,1,0,0)]

def build(k, links_per_pair=2, seed=0):
    d = 5 * k; S = []; rows_extra = []
    for a in range(k):
        for p in BLOCK:
            v = [0] * d; v[5*a:5*a+5] = p; S.append(tuple(v))
    rng = random.Random(seed + k)
    for a in range(k - 1):
        cnt = 0; guard = 0
        while cnt < links_per_pair and guard < 20000:
            guard += 1
            i = rng.randrange(11); j, l = rng.sample(range(11), 2)
            s, t = rng.choice((1, 2)), rng.choice((1, 2))
            p = S[11*a + i]; q = S[11*(a+1) + j]; r = S[11*(a+1) + l]
            w = norm([(x + s*y + t*z) % 3 for x, y, z in zip(p, q, r)])
            Sset = set(S)
            if w in Sset: continue
            if any(norm([x + y for x, y in zip(w, q2)]) in Sset or
                   norm([x - y for x, y in zip(w, q2)]) in Sset for q2 in S):
                continue
            S.append(w); cnt += 1
    return S, d

def gf2_rows_from_basis(S, d):
    # B-table rows: block rows + one weight-4 row per linker
    dimR, rk, nw, mind, words = low_weight_span(S, d)
    return dimR, rk, words

def part4_glued_family():
    out = {}
    for k in (1, 2, 3, 4, 5, 6):
        t0 = time.time()
        S, d = build(k)
        cl = closure(S, d, enum_cap=0)
        rec = dict(k=k, d=d, n_forms=len(S), cap=is_cap(S),
                   chart_components=components(S, d), closure=cl)
        if k <= 4:
            dimR, rk, words = gf2_rows_from_basis(S, d)
            rows = btable_rows(words, len(S))
            rec.update(relation_dim=dimR, lowweight_rank=rk, realizable=(rk == dimR),
                       n_btable_rows=len(rows),
                       gf2_rows_consistent=gf2_shadow(rows, len(S))[0],
                       gf2_allwords_consistent=gf2_ok(words, len(S)))
            if k == 2:
                rec["forms"] = [list(p) for p in S]; rec["btable_rows"] = rows
        rec["seconds"] = round(time.time() - t0, 2)
        print(json.dumps({x: y for x, y in rec.items() if x not in ("forms", "btable_rows")}))
        out[f"k{k}"] = rec
    json.dump(out, open("glued_survivor_results.json", "w"), indent=1, default=str)



# ======================================================================
# from verify_bruteforce.py
# ======================================================================
"""Independent brute-force verifier (no GE) for the d=5 survivor block B5 and
for G_2 infeasibility.  Enumerates every symmetric M with unit diagonal
(free coordinates are original ports, so z_j^2 = 1) and checks:
  #moment solutions, no rank-one solution, no constant pair product,
and checks infeasibility of G_2 by enumerating all 3^10 z."""
import itertools, json

def mul(f, M, g, d):
    return sum(f[i] * M[i][j] * g[j] for i in range(d) for j in range(d)) % 3

def rank1(M, d):
    # rank one iff nonzero and every 2x2 minor vanishes
    if all(M[i][j] == 0 for i in range(d) for j in range(d)): return False
    for i, k in itertools.combinations(range(d), 2):
        for j, l in itertools.combinations(range(d), 2):
            if (M[i][j] * M[k][l] - M[i][l] * M[k][j]) % 3: return False
    return True


def part5_bruteforce_verify():
    d = 5; F = BLOCK
    off = [(i, j) for i in range(d) for j in range(i + 1, d)]
    sols = []
    for vals in itertools.product(range(3), repeat=len(off)):
        M = [[1 if i == j else 0 for j in range(d)] for i in range(d)]
        for (i, j), v in zip(off, vals): M[i][j] = M[j][i] = v
        if all(mul(f, M, f, d) == 1 for f in F):
            sols.append(M)
    n_r1 = sum(1 for M in sols if rank1(M, d))
    const_pairs = []
    for a, b in itertools.combinations(range(len(F)), 2):
        vals = set(mul(F[a], M, F[b], d) for M in sols)
        if len(vals) == 1: const_pairs.append((a, b, vals.pop()))
    res = {"B5_moment_solutions_unit_diag": len(sols), "B5_rank_one_solutions": n_r1,
           "B5_constant_pair_products": const_pairs}
    # G_2 infeasibility over all z in GF(3)^10
    S, d2 = build(2)
    feas = 0
    for z in itertools.product(range(3), repeat=d2):
        if all(sum(a * b for a, b in zip(f, z)) % 3 for f in S): feas += 1
    res["G2_feasible_z_count"] = feas
    res["G2_n_forms"] = len(S)
    print(json.dumps(res))
    json.dump(res, open("verify_bruteforce_results.json", "w"))


# ======================================================================
# PART 6: strengthened combined degree-two / cross-field closure (T1-21 rules)
# ======================================================================
def gf2_rref(rows, n):
    R = [list(r) for r in rows]; piv = []; r = 0
    for c in range(n):
        p = next((i for i in range(r, len(R)) if R[i][c]), None)
        if p is None: continue
        R[r], R[p] = R[p], R[r]
        for i in range(len(R)):
            if i != r and R[i][c]:
                R[i] = [x ^ y for x, y in zip(R[i], R[r])]
        piv.append(c); r += 1
    R = R[:r] + [x for x in R[r:] if any(x)]
    return R, piv

def gf2_reduce(vec, R, piv):
    v = list(vec)
    for row, c in zip(R, piv):
        if v[c]: v = [x ^ y for x, y in zip(v, row)]
    return v

def closure_ext(forms0, d0, max_rounds=50, w4_consequences=True):
    """Combined fixed point on indexed original coordinates i=0..n-1:
      F3 side : z in GF(3)^d, every f_i z != 0; moment unknowns M (symmetric).
                equations f_i M f_i^T = 1, plus for every GF(2)-derivable
                relation x_i+x_j(+x_k+x_l)=c : product equations
                f_i M f_j^T = (-1)^c [f_k M f_l^T or 1]  (all 3 pairings).
      GF2 side: parity of every weight-4 relation word (cap: no weight 2/3),
                plus parities derived from products: residual(P_ij) = +-residual(P_kl).
      Rules   : zero form; projective line; inconsistent moment; constant
                residual (0 rejects, +-1 -> restriction); residual difference /
                sum constant (forced values -> restriction); GF2 inconsistency;
                GF2 pair consequence -> F3 restriction f_i -+ f_j.
    Returns verdict dict."""
    n = len(forms0)
    F = [list(f) for f in forms0]; d = d0
    _, _, _, _, words = low_weight_span(forms0, d0)
    base = []
    for w in words:
        if sum(1 for c in w if c) != 4:
            continue  # weight-2/3 words are handled by the proportional / projective rules
        e = [0] * (n + 1)
        for i, c in enumerate(w):
            if c:
                e[i] ^= 1
                if c == 2: e[n] ^= 1
        base.append(e)
    extra = []
    st = {"rounds": 0, "restrictions": 0, "product_parities": 0,
          "gf2_pair_transfers": 0, "forced_value_restrictions": 0}
    while st["rounds"] < max_rounds:
        st["rounds"] += 1
        if any(all(x == 0 for x in f) for f in F):
            return dict(st, verdict="REJECT", reason="zero form", d=d)
        # GF2 system
        R2, piv2 = gf2_rref(base + extra, n)
        if any(all(x == 0 for x in r[:n]) and r[n] for r in R2):
            return dict(st, verdict="REJECT", reason="GF2 inconsistent", d=d)
        restriction = None
        # proportional forms give GF2 pair relations (signed equality)
        for i, j in itertools.combinations(range(n), 2):
            for lam in (1, 2):
                if all((a - lam * b) % 3 == 0 for a, b in zip(F[i], F[j])):
                    e = [0] * (n + 1); e[i] = e[j] = 1; e[n] = 1 if lam == 2 else 0
                    if any(gf2_reduce(e, R2, piv2)):
                        extra.append(e); restriction = "gf2-only"
        if restriction == "gf2-only":
            continue
        # projective lines on distinct points
        pts = sorted(set(norm(f) for f in F)); S = set(pts)
        for a, b in itertools.combinations(pts, 2):
            sp = norm([x + y for x, y in zip(a, b)]) in S
            sm = norm([x - y for x, y in zip(a, b)]) in S
            if sp and sm:
                return dict(st, verdict="REJECT", reason="complete projective line", d=d)
            if sp: restriction = [(x - y) % 3 for x, y in zip(a, b)]; break
            if sm: restriction = [(x + y) % 3 for x, y in zip(a, b)]; break
        # GF2 pair consequences -> F3 restriction
        if restriction is None:
            for i, j in itertools.combinations(range(n), 2):
                e = [0] * (n + 1); e[i] = e[j] = 1
                red = gf2_reduce(e, R2, piv2)
                if not any(red[:n]):
                    c = red[n]; s = 2 if c else 1   # x_i+x_j=c -> y_i = (-1)^c y_j
                    r = [(a - s * b) % 3 for a, b in zip(F[i], F[j])]
                    if any(r):
                        restriction = r; st["gf2_pair_transfers"] += 1; break
        if restriction is None:
            # moment system with cross-field product equations
            idx = sym_index(d); nunk = len(idx)
            mrows = [bilin_row(f, f, idx, d) + [1] for f in F]
            if w4_consequences:
                # reduction is linear: red(e_i+e_j+e_k+e_l) = XOR of red(e_q)
                def toint(v): return sum(1 << t for t, x in enumerate(v) if x)
                red1 = []
                for q in range(n):
                    e = [0] * (n + 1); e[q] = 1
                    red1.append(toint(gf2_reduce(e, R2, piv2)))
                maskn = (1 << n) - 1
                for quad in itertools.combinations(range(n), 4):
                    i, j, k, l = quad
                    rv = red1[i] ^ red1[j] ^ red1[k] ^ red1[l]
                    if rv & maskn: continue
                    s = 2 if (rv >> n) & 1 else 1
                    for (a, b), (c_, d_) in (((i, j), (k, l)), ((i, k), (j, l)), ((i, l), (j, k))):
                        r1 = bilin_row(F[a], F[b], idx, d); r2 = bilin_row(F[c_], F[d_], idx, d)
                        mrows.append([(x - s * y) % 3 for x, y in zip(r1, r2)] + [0])
            R, piv = rref(mrows, nunk)
            if any(all(x == 0 for x in r[:nunk]) and r[nunk] % 3 for r in R):
                return dict(st, verdict="REJECT", reason="moment space inconsistent", d=d)
            R = R[:len(piv)]
            # residuals of all pair products
            res = {}
            for i, j in itertools.combinations(range(n), 2):
                v = bilin_row(F[i], F[j], idx, d) + [0]
                for row, c in zip(R, piv):
                    if v[c] % 3:
                        f = v[c]; v = [(x - f * y) % 3 for x, y in zip(v, row)]
                lin = tuple(v[:nunk]); const = (-v[nunk]) % 3
                if not any(lin):
                    if const == 0:
                        return dict(st, verdict="REJECT", reason="zero product constant", d=d)
                    r_ = [(a - const * b) % 3 for a, b in zip(F[i], F[j])]
                    if any(r_):
                        restriction = r_
                        st["forced_value_restrictions"] += 1
                        break
                    continue  # already implied (f_i = const * f_j identically)
                res[(i, j)] = (lin, const)
            if restriction is None:
                groups = {}
                for key, (lin, const) in res.items():
                    nl = norm(lin); lam = next(x for x in lin if x)  # lin = lam * nl
                    groups.setdefault(nl, []).append((key, lam, const))
                newpar = []
                for nl, items in groups.items():
                    for (k1, l1, c1), (k2, l2, c2) in itertools.combinations(items, 2):
                        # P1 = l1*L + c1 ; P2 = l2*L + c2 ; mu = l1/l2 in {1,2}
                        mu = (l1 * l2) % 3
                        delta = (c1 - mu * c2) % 3   # P1 - mu P2 = delta
                        if delta == 0:
                            # P1 = mu P2 : parity x_i+x_j+x_k+x_l = [mu==2]
                            e = [0] * (n + 1)
                            for q in k1 + k2: e[q] ^= 1
                            e[n] = 1 if mu == 2 else 0
                            if any(gf2_reduce(e, R2, piv2)): newpar.append(e)
                        else:
                            # P1 - mu P2 = delta, values in {1,2}: unique solution
                            sol = [(p1, p2) for p1 in (1, 2) for p2 in (1, 2)
                                   if (p1 - mu * p2) % 3 == delta]
                            assert len(sol) == 1
                            p1 = sol[0][0]; i, j = k1
                            r_ = [(a - p1 * b) % 3 for a, b in zip(F[i], F[j])]
                            if any(r_):
                                restriction = r_
                                st["forced_value_restrictions"] += 1
                                break
                    if restriction is not None: break
                if restriction is None and newpar:
                    extra.extend(newpar); st["product_parities"] += len(newpar)
                    continue
                if restriction is None:
                    k = nunk - len(piv)
                    return dict(st, verdict="STALL", d=d, moment_unknowns=nunk,
                                moment_rank=len(piv), moment_nullity=k,
                                gf2_rank=len(piv2))
        # apply restriction
        st["restrictions"] += 1
        K = nullspace([restriction], d)
        F = [[dot(f, kc) for kc in K] for f in F]; d = len(K)
    return dict(st, verdict="ROUND_CAP", d=d)

def part6_extended_closure():
    print("=== strengthened closure (T1-21 quadratic quotient + cross-field transfer) ===")
    out = {}
    S = to_original_basis(ovoid(), 4)
    out["ovoid"] = closure_ext(S, 4); print("ovoid:", out["ovoid"])
    out["B5"] = closure_ext(BLOCK, 5); print("B5:", out["B5"])
    D6 = [(1,0,0,0,0,0),(0,1,0,0,0,0),(0,0,1,0,0,0),(0,0,0,1,0,0),(0,0,0,0,1,0),
          (0,0,0,0,0,1),(1,2,2,0,0,1),(0,1,2,0,1,1),(0,0,2,1,0,1),(1,2,0,0,2,0),
          (2,1,1,2,0,0),(2,2,2,1,2,1)]
    out["D6"] = closure_ext(D6, 6); print("D6:", out["D6"])
    for k in (2, 3):
        S, d = build(k)
        out[f"G{k}"] = closure_ext(S, d); print(f"G{k}:", out[f"G{k}"])
    # survey: all d=5 STALL blocks from a fresh random sample
    rng = random.Random(4242); tally = {}
    for t in range(150):
        Sb = random_blocking_cap(5, rng, tries=50)
        if Sb is None: continue
        S2 = to_original_basis(Sb, 5)
        if S2 is None: continue
        r = closure_ext(S2, 5)
        key = (len(S2), r["verdict"], r.get("reason"), r.get("moment_nullity"))
        tally[key] = tally.get(key, 0) + 1
    print("d=5 random blocking caps under strengthened closure:")
    for k_, v in sorted(tally.items(), key=str): print("   ", k_, v)
    out["survey_d5"] = {str(k_): v for k_, v in tally.items()}
    json.dump(out, open("ext_closure_results.json", "w"), indent=1, default=str)

# ======================================================================
# PART 7: hostile controls H40/H43/H46/H47 for the combined closure:
#         stall certificate re-check (explicit moment points + GF2 point +
#         sampled non-constancy of every pair product and every product
#         difference/sum), Minisat UNSAT, MUS size, brute force when d<=15.
# ======================================================================
def _forms_of_rows(rows, n):
    A = []
    for r in rows:
        v = [0] * n
        for var, s in r: v[var] = (v[var] + (1 if s == 1 else 2)) % 3
        A.append(v)
    K = nullspace(A, n); d = len(K)
    return [tuple(K[t][i] for t in range(d)) for i in range(n)], d, A

def stall_certificate(rows, n, samples=40, seed=5):
    F, d, A = _forms_of_rows(rows, n)
    rng = random.Random(seed)
    # (a) structural: no zero form, no proportional pair, no projective line
    assert all(any(f) for f in F)
    pts = [norm(f) for f in F]; assert len(set(pts)) == n
    assert is_cap(pts)
    # (b) GF2 parity rows of the B rows themselves and of every weight-4 word
    _, _, _, _, words = low_weight_span(F, d)
    w4 = [w for w in words if sum(1 for c in w if c) == 4]
    par = []
    for w in w4:
        e = [0] * (n + 1)
        for i, c in enumerate(w):
            if c:
                e[i] ^= 1
                if c == 2: e[n] ^= 1
        par.append(e)
    R2, piv2 = gf2_rref(par, n)
    gf2_ok_ = not any(all(x == 0 for x in r[:n]) and r[n] for r in R2)
    # GF2 point (free vars 0)
    x = [0] * n
    for r, c in zip(R2, piv2): x[c] = r[n]
    assert all((sum(e[i] * x[i] for i in range(n)) + e[n]) % 2 == 0 for e in par)
    # no GF2 pair consequence
    def toint(v): return sum(1 << t for t, xx in enumerate(v) if xx)
    red1 = []
    for q in range(n):
        e = [0] * (n + 1); e[q] = 1; red1.append(toint(gf2_reduce(e, R2, piv2)))
    maskn = (1 << n) - 1
    pair_cons = sum(1 for i, j in itertools.combinations(range(n), 2) if not ((red1[i] ^ red1[j]) & maskn))
    # (c) moment system with cross-field rows
    idx = sym_index(d); nunk = len(idx)
    mrows = [bilin_row(f, f, idx, d) + [1] for f in F]
    quads = 0
    for quad in itertools.combinations(range(n), 4):
        i, j, k, l = quad
        rv = red1[i] ^ red1[j] ^ red1[k] ^ red1[l]
        if rv & maskn: continue
        quads += 1; s = 2 if (rv >> n) & 1 else 1
        for (a, b), (c_, d_) in (((i, j), (k, l)), ((i, k), (j, l)), ((i, l), (j, k))):
            r1 = bilin_row(F[a], F[b], idx, d); r2 = bilin_row(F[c_], F[d_], idx, d)
            mrows.append([(p - s * q) % 3 for p, q in zip(r1, r2)] + [0])
    R, piv = rref(mrows, nunk)
    consistent = not any(all(v == 0 for v in r[:nunk]) and r[nunk] % 3 for r in R)
    R = R[:len(piv)]
    free = [c for c in range(nunk) if c not in piv]
    def point(vals):
        xx = [0] * nunk
        for c, v in zip(free, vals): xx[c] = v
        for i in reversed(range(len(piv))):
            c = piv[i]; s_ = R[i][nunk]
            for cc in range(nunk):
                if cc != c: s_ -= R[i][cc] * xx[cc]
            xx[c] = s_ % 3
        return xx
    P = [point([rng.randrange(3) for _ in free]) for _ in range(samples)]
    # substitution check of every moment equation at every sample point
    for xx in P:
        for r in mrows:
            assert (sum(a * b for a, b in zip(r[:nunk], xx)) - r[nunk]) % 3 == 0
    # (d) sampled non-constancy
    vals = {}
    for i, j in itertools.combinations(range(n), 2):
        row = bilin_row(F[i], F[j], idx, d)
        vals[(i, j)] = tuple(sum(a * b for a, b in zip(row, xx)) % 3 for xx in P)
    const_pairs = sum(1 for v in vals.values() if len(set(v)) == 1)
    # P1 - mu P2 constant  <=>  diff-vector(P1) = mu * diff-vector(P2)
    # classify every sampled collision: forced-value (rule b, must be 0),
    # new parity (rule a, must be 0), or parity already in the GF2 span.
    seen = {}; coll = 0; coll_forced = 0; coll_new_par = 0; coll_implied = 0
    for key, v in vals.items():
        u = tuple((t - v[0]) % 3 for t in v)
        for mu in (1, 2):
            mu_u = tuple((mu * t) % 3 for t in u)
            for key2 in seen.get(mu_u, []):
                coll += 1
                v2 = vals[key2]
                # v = mu * v2 + delta  on all samples (mu*u2 = u by construction)
                delta = (v[0] - mu * v2[0]) % 3
                if delta:
                    coll_forced += 1
                else:
                    e = [0] * (n + 1)
                    for q in key + key2: e[q] ^= 1
                    e[n] = 1 if mu == 2 else 0
                    if any(gf2_reduce(e, R2, piv2)): coll_new_par += 1
                    else: coll_implied += 1
        seen.setdefault(u, []).append(key)
    return dict(n=n, rows=len(rows), d=d, w4_words=len(w4), gf2_consistent=gf2_ok_,
                gf2_pair_consequences=pair_cons, gf2_w4_consequences=quads,
                moment_unknowns=nunk, moment_rank=len(piv), moment_consistent=consistent,
                sample_points_checked=len(P), constant_pair_products_in_sample=const_pairs,
                product_collisions_in_sample=coll, collisions_forced_value=coll_forced,
                collisions_new_parity=coll_new_par, collisions_parity_already_implied=coll_implied)

HOSTILE = {"H47": {"n": 47, "mus_rows": 27, "mus_vars": 42, "rows": [[[21, -1], [43, 1], [39, -1], [38, -1]], [[45, -1], [27, -1], [32, 1], [23, 1]], [[46, -1], [42, 1], [41, -1], [45, -1]], [[32, 1], [16, 1], [0, 1], [23, -1]], [[40, 1], [19, -1], [26, -1], [8, -1]], [[39, 1], [24, -1], [43, -1], [32, 1]], [[30, 1], [17, 1], [26, 1], [39, 1]], [[45, 1], [36, -1], [38, 1], [11, -1]], [[2, -1], [24, 1], [29, -1], [1, 1]], [[30, -1], [40, 1], [7, -1], [11, -1]], [[42, 1], [6, -1], [4, -1], [35, 1]], [[36, -1], [43, 1], [24, 1], [9, 1]], [[28, 1], [4, -1], [22, 1], [18, 1]], [[4, -1], [0, 1], [33, 1], [31, 1]], [[3, -1], [34, 1], [6, -1], [11, -1]], [[23, 1], [36, 1], [37, 1], [30, 1]], [[25, -1], [1, -1], [35, -1], [44, -1]], [[17, 1], [25, -1], [10, 1], [26, -1]], [[35, 1], [37, -1], [28, -1], [29, -1]], [[6, 1], [37, 1], [20, -1], [31, -1]], [[31, 1], [2, -1], [9, 1], [14, -1]], [[22, 1], [42, 1], [7, 1], [17, 1]], [[34, -1], [7, 1], [20, 1], [1, -1]], [[10, -1], [15, -1], [29, -1], [16, 1]], [[2, -1], [21, 1], [33, 1], [13, 1]], [[27, -1], [13, -1], [44, -1], [18, 1]], [[34, -1], [38, 1], [0, 1], [41, -1]], [[21, 1], [16, -1], [9, -1], [44, -1]], [[15, 1], [14, 1], [22, 1], [46, 1]]]}, "H43": {"n": 43, "mus_rows": 24, "mus_vars": 39, "rows": [[[22, -1], [37, -1], [4, 1], [30, 1]], [[11, -1], [29, -1], [33, -1], [14, -1]], [[38, 1], [7, 1], [20, 1], [35, 1]], [[25, -1], [3, -1], [4, 1], [32, -1]], [[34, 1], [19, 1], [25, 1], [39, 1]], [[7, -1], [12, -1], [5, -1], [29, -1]], [[9, 1], [14, 1], [29, -1], [34, -1]], [[39, 1], [27, 1], [41, -1], [0, 1]], [[35, -1], [40, 1], [9, 1], [20, 1]], [[8, -1], [13, -1], [5, 1], [21, 1]], [[42, 1], [31, -1], [19, 1], [18, 1]], [[32, 1], [30, 1], [41, 1], [38, 1]], [[4, -1], [14, 1], [23, 1], [21, -1]], [[20, -1], [30, 1], [5, -1], [27, -1]], [[6, 1], [11, 1], [25, -1], [1, -1]], [[40, 1], [34, -1], [16, -1], [8, -1]], [[18, 1], [0, -1], [6, 1], [31, 1]], [[16, 1], [39, -1], [17, -1], [24, 1]], [[10, 1], [9, 1], [26, -1], [0, -1]], [[18, 1], [37, 1], [28, -1], [24, -1]], [[27, 1], [38, -1], [7, 1], [21, 1]], [[11, -1], [28, -1], [24, 1], [41, -1]], [[17, 1], [31, 1], [42, -1], [1, -1]], [[23, 1], [13, 1], [17, -1], [36, 1]], [[23, 1], [33, 1], [36, -1], [26, -1]], [[3, -1], [1, -1], [8, 1], [35, -1]], [[3, -1], [32, 1], [10, -1], [36, -1]]]}, "H40": {"n": 40, "mus_rows": 23, "mus_vars": 36, "rows": [[[21, 1], [23, 1], [26, -1], [11, -1]], [[5, 1], [2, 1], [12, 1], [36, 1]], [[22, 1], [23, 1], [2, 1], [0, -1]], [[35, -1], [15, 1], [25, 1], [37, -1]], [[30, 1], [24, 1], [11, 1], [29, 1]], [[29, -1], [31, -1], [1, 1], [2, -1]], [[14, -1], [25, -1], [30, 1], [8, 1]], [[39, -1], [35, 1], [33, -1], [11, -1]], [[1, 1], [3, -1], [33, -1], [28, 1]], [[23, 1], [24, -1], [36, 1], [28, 1]], [[13, 1], [20, 1], [38, -1], [0, -1]], [[22, 1], [15, -1], [19, 1], [25, 1]], [[21, -1], [0, -1], [22, -1], [35, 1]], [[8, 1], [31, 1], [16, 1], [34, 1]], [[9, -1], [26, 1], [17, -1], [28, 1]], [[19, -1], [31, 1], [13, -1], [10, -1]], [[15, -1], [39, 1], [32, 1], [16, -1]], [[39, 1], [13, -1], [38, -1], [36, -1]], [[30, 1], [5, -1], [17, 1], [38, 1]], [[17, -1], [4, -1], [14, 1], [12, 1]], [[1, 1], [14, -1], [16, -1], [12, -1]], [[34, 1], [20, 1], [29, 1], [10, 1]], [[24, 1], [6, 1], [27, 1], [9, -1]], [[26, 1], [4, -1], [8, -1], [21, 1]], [[27, 1], [4, 1], [3, -1], [9, 1]]]}, "H46": {"n": 46, "mus_rows": 28, "mus_vars": 44, "rows": [[[9, 1], [27, 1], [20, -1], [0, -1]], [[42, -1], [38, 1], [31, 1], [32, -1]], [[9, 1], [14, 1], [8, -1], [44, -1]], [[28, 1], [29, -1], [23, -1], [14, 1]], [[40, -1], [25, 1], [26, 1], [10, 1]], [[42, 1], [7, -1], [29, -1], [40, -1]], [[10, 1], [43, -1], [29, -1], [21, 1]], [[23, 1], [0, -1], [21, 1], [18, 1]], [[16, 1], [24, 1], [7, 1], [37, 1]], [[3, 1], [14, -1], [20, 1], [27, 1]], [[7, 1], [15, 1], [33, -1], [37, -1]], [[19, 1], [0, -1], [45, -1], [4, -1]], [[2, 1], [24, 1], [42, -1], [22, -1]], [[36, 1], [34, -1], [20, 1], [10, -1]], [[1, -1], [40, 1], [30, 1], [43, -1]], [[34, 1], [6, 1], [5, -1], [32, 1]], [[12, -1], [1, -1], [45, 1], [31, -1]], [[3, 1], [32, -1], [30, -1], [4, 1]], [[25, 1], [34, -1], [13, -1], [38, 1]], [[9, 1], [21, 1], [2, -1], [26, 1]], [[25, -1], [35, -1], [1, -1], [26, 1]], [[4, 1], [6, 1], [15, -1], [24, 1]], [[39, -1], [22, -1], [27, 1], [45, 1]], [[38, 1], [23, -1], [37, 1], [12, 1]], [[12, 1], [44, 1], [30, -1], [2, 1]], [[15, -1], [17, 1], [39, -1], [5, 1]], [[18, 1], [41, 1], [11, -1], [6, 1]], [[3, 1], [5, -1], [44, 1], [35, 1]], [[36, 1], [31, 1], [33, -1], [18, 1]], [[17, 1], [13, -1], [28, -1], [22, -1]], [[33, 1], [35, 1], [36, 1], [17, 1]], [[39, -1], [43, -1], [11, -1], [19, 1]]]}}

def part7_hostile_controls():
    from pysat.solvers import Minisat22
    def clauses(rows):
        cl = []
        for r in rows:
            lits = [(v + 1) if s == 1 else -(v + 1) for v, s in r]
            for tri in itertools.combinations(lits, 3):
                cl.append(list(tri)); cl.append([-q for q in tri])
        return cl
    data = HOSTILE
    out = []
    for name, inst in data.items():
        rows = [[tuple(x) for x in r] for r in inst["rows"]]; n = inst["n"]
        with Minisat22(bootstrap_with=clauses(rows)) as S: sat_ = S.solve()
        cert = stall_certificate(rows, n)
        F, d, _ = _forms_of_rows(rows, n)
        cl = closure_ext(F, d)
        rec = dict(name=name, minisat_sat=sat_, closure_ext=cl, certificate=cert,
                   mus_rows=inst.get("mus_rows"))
        if d <= 15:
            t0 = time.time(); rec["bruteforce_feasible"] = feasible(F, d) is not None
            rec["bruteforce_sec"] = round(time.time() - t0, 1)
        print(json.dumps(rec), flush=True)
        out.append(rec)
    json.dump(out, open("hostile_controls_results.json", "w"), indent=1)


# ======================================================================
# PART 8 (optional, not run by default): the random searches that produced
# the data quoted in the report and the HOSTILE instances.
#   small : search_family(1, 300, 8, 14, None, None)   brute force 2^n, closure_ext
#   mid   : search_family(s, 400, 14, 26, 0.62, 3) for s in 11..14 (3^d brute force)
#   sat   : search_family(s, 120, 28, 48, r, 3, use_sat=True) for (s,r) in
#           (21,.62),(22,.62),(23,.70),(24,.70)   -> H40,H43,H47 (seed 22), H46 (seed 23)
# usage: python3 THIS.py --search sat 22
# ======================================================================
def _sat_rows(rows):
    from pysat.solvers import Minisat22
    cl = []
    for r in rows:
        lits = [(v + 1) if s == 1 else -(v + 1) for v, s in r]
        for tri in itertools.combinations(lits, 3):
            cl.append(list(tri)); cl.append([-q for q in tri])
    with Minisat22(bootstrap_with=cl) as S: return S.solve()

def search_family(seed, N, lo, hi, ratio, occmax, use_sat=False):
    rng = random.Random(seed); tally = {}; stalls = []
    for trial in range(N):
        n = rng.randint(lo, hi)
        if ratio is None:     # 'small' mode: unrestricted occurrences
            mrows = rng.randint(n // 2, n - 2)
            rows = [[(v, rng.choice((1, -1))) for v in rng.sample(range(n), 4)] for _ in range(mrows)]
        else:
            mrows = max(1, round(ratio * n)); rows = []; occ = [0] * n
            for _ in range(mrows):
                cand = [v for v in range(n) if occ[v] < occmax]
                if len(cand) < 4: break
                vs = rng.sample(cand, 4)
                for v in vs: occ[v] += 1
                rows.append([(v, rng.choice((1, -1))) for v in vs])
        F, d, _ = _forms_of_rows(rows, n)
        if d == 0: continue
        if ratio is not None and not use_sat and d > 13: continue
        if use_sat: feas = _sat_rows(rows)
        elif ratio is None:
            feas = any(all(sum(s * b[v] for v, s in r) == 0 for r in rows)
                       for b in itertools.product((1, -1), repeat=n))
        else: feas = feasible(F, d) is not None
        r = closure_ext(F, d)
        key = (feas, r["verdict"], r.get("reason")); tally[key] = tally.get(key, 0) + 1
        if r["verdict"] == "STALL" and not feas: stalls.append(dict(n=n, rows=rows, d=d))
    return tally, stalls

if __name__ == "__main__":
    import os
    if len(sys.argv) > 1 and sys.argv[1] == "--search":
        mode, seed = sys.argv[2], int(sys.argv[3])
        args = {"small": (300, 8, 14, None, None, False), "mid": (400, 14, 26, 0.62, 3, False),
                "sat": (120, 28, 48, 0.62 if seed in (21, 22) else 0.70, 3, True)}[mode]
        t, st_ = search_family(seed, *args)
        for k, v in sorted(t.items(), key=str): print(k, v)
        print("infeasible stalls:", [(x["n"], x["d"]) for x in st_]); sys.exit(0)
    print("##### PART 1 #####"); part1_ovoid_and_search()
    print("##### PART 2 #####"); part2_naive_glue()
    print("##### PART 3 #####"); part3_filtered_blocks()
    print("##### PART 4 #####"); part4_glued_family()
    print("##### PART 5 #####"); part5_bruteforce_verify()
    print("##### PART 6 #####"); part6_extended_closure()
    print("##### PART 7 #####"); part7_hostile_controls()
