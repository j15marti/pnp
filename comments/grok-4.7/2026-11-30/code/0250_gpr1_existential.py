#!/usr/bin/env python3
"""Grok 4.7 hourly work 2026-11-30 02:50 KST (j15marti/pnp).

Existential-public feasibility of guarded private-rank-one (GPR1) demand systems.
Abstract chart only; no native E/B transfer.  Pure Python 3, deterministic seeds.

A GPR1 system on public y in F2^n and private z in F2^p is a list of demands
   (G, a, b):   G(y) holds  ==>  <a, z> = b(y)
where G is a conjunction of affine equations on y (possibly empty = always
active), a is a nonzero private vector (bitmask) and b is an affine form on y.
An affine form/equation on y is encoded as (mask, const): value = popcount(mask&y)+const mod 2.
Guard G = list of affine equations (mask, const) meaning  <mask,y> = const.

Parts
  A. Spot-check of the 09:34 T3 guard-intersection closure projection
     (exact equivalence to brute force) on random small systems.
  B. NP-hardness reductions (classes H1, H2, H3) checked exhaustively on random
     small 3-SAT / positive NAE-3SAT formulas: satisfiable <=> GPR1 feasible,
     plus hypothesis checkers and witness lifts.
  C. Tractable class T1 (coordinate-literal guards of codim <= 1, parallel-only
     private matroid, constant RHS) solved by 2-SAT; compared with brute force.
  D. Global guard-intersection bank size on H3 instances (growth) versus number
     of per-component output flats.
  E. Spot-check of the 09:42 four-star quartic Walsh coefficient formula.
"""
import itertools, random, sys

def par(x):
    return bin(x).count("1") & 1

def aff(form, y):
    m, c = form
    return par(m & y) ^ c

def guard_holds(G, y):
    return all(aff(e, y) == 0 for e in G)  # equation <m,y>+c = 0  i.e. <m,y> = c

def eq(mask, const):
    """affine equation <mask,y> = const, stored as form with value 0 when it holds"""
    return (mask, const)

def consistent(rows):
    """rows: list of (a, rhs) over F2, a bitmask.  GE consistency test; returns
    (ok, solution) with solution a bitmask z if ok."""
    piv = {}  # pivot bit -> (a, rhs)
    for a, r in rows:
        for pb, (pa, pr) in piv.items():
            if a >> pb & 1:
                a ^= pa; r ^= pr
        if a == 0:
            if r:
                return False, None
            continue
        pb = a.bit_length() - 1
        # eliminate pb from existing pivots
        for qb in list(piv):
            qa, qr = piv[qb]
            if qa >> pb & 1:
                piv[qb] = (qa ^ a, qr ^ r)
        piv[pb] = (a, r)
    z = 0
    for pb, (pa, pr) in piv.items():  # reduced: free vars = 0
        if pr:
            z |= 1 << pb
    return True, z

def active_rows(sys_, y):
    return [(a, aff(b, y)) for (G, a, b) in sys_ if guard_holds(G, y)]

def feasible_at(sys_, y):
    return consistent(active_rows(sys_, y))

def brute_exists(sys_, n):
    for y in range(1 << n):
        ok, z = feasible_at(sys_, y)
        if ok:
            return True, y, z
    return False, None, None

def check_lift(sys_, y, z):
    for (G, a, b) in sys_:
        if guard_holds(G, y) and par(a & z) != aff(b, y):
            return False
    return True

# ---------------------------------------------------------------- flats
def canon_flat(eqs, n):
    """eqs: list of (mask,const) meaning <mask,y>=const. Return canonical RREF tuple or None if empty."""
    rows = []
    piv = {}
    for m, c in eqs:
        for pb, (pm, pc) in piv.items():
            if m >> pb & 1:
                m ^= pm; c ^= pc
        if m == 0:
            if c:
                return None
            continue
        pb = m.bit_length() - 1
        for qb in list(piv):
            qm, qc = piv[qb]
            if qm >> pb & 1:
                piv[qb] = (qm ^ m, qc ^ c)
        piv[pb] = (m, c)
    return tuple(sorted(piv.values()))

def flat_contains(F, y):
    return all(par(m & y) == c for m, c in F)

def flat_subset(H, G):
    """H subset of G (both canonical, nonempty): every equation of G implied by H."""
    for m, c in G:
        # m must be in span of H masks with matching const
        mm, cc = m, c
        for hm, hc in sorted(H, key=lambda t: -t[0].bit_length()):
            pass
        # reduce with pivots of H
        piv = {hm.bit_length() - 1: (hm, hc) for hm, hc in H}
        for pb in sorted(piv, reverse=True):
            if mm >> pb & 1:
                mm ^= piv[pb][0]; cc ^= piv[pb][1]
        if mm != 0 or cc != 0:
            return False
    return True

# ---------------------------------------------------------------- Part A: T3 projection
def t3_projection(sys_, n):
    """Guard-intersection closure projection of the 09:34 T3 report.
    Returns list of bad flats (canonical)."""
    guards = []
    for (G, a, b) in sys_:
        F = canon_flat([(m, c) for (m, c) in G], n)
        guards.append(F)
    whole = canon_flat([], n)
    bank = {whole}
    for F in guards:
        if F is None:
            continue
        new = set()
        for H in bank:
            I = canon_flat(list(H) + list(F), n)
            if I is not None:
                new.add(I)
        bank |= new
    out = set()
    for H in bank:
        rows = [(a, b) for (G, a, b), F in zip(sys_, guards) if F is not None and flat_subset(H, F)]
        # GE on private parts carrying affine public RHS forms (mask,const)
        piv = {}
        for a, (bm, bc) in rows:
            for pb in sorted(piv, reverse=True):
                pa, (pm, pc) = piv[pb]
                if a >> pb & 1:
                    a ^= pa; bm ^= pm; bc ^= pc
            if a == 0:
                # dependency: need <bm,y>+bc = 0 ; bad flat H & {<bm,y> = bc^1}
                I = canon_flat(list(H) + [(bm, bc ^ 1)], n)
                if I is not None:
                    out.add(I)
                continue
            piv[a.bit_length() - 1] = (a, (bm, bc))
    return out, len(bank)

def rand_affine_eq(rng, n):
    return (rng.randrange(1, 1 << n), rng.randrange(2))

def rand_system(rng, n, p, m, maxcod=2):
    S = []
    for _ in range(m):
        G = [rand_affine_eq(rng, n) for _ in range(rng.randrange(0, maxcod + 1))]
        a = rng.randrange(1, 1 << p)
        b = (rng.randrange(0, 1 << n), rng.randrange(2))
        S.append((G, a, b))
    return S

def partA(out):
    rng = random.Random(20261130)
    tests = mism = 0
    for t in range(400):
        n = rng.randint(2, 6); p = rng.randint(1, 3); m = rng.randint(1, 7)
        S = rand_system(rng, n, p, m)
        bad, _ = t3_projection(S, n)
        for y in range(1 << n):
            pred_bad = any(flat_contains(F, y) for F in bad)
            ok, z = feasible_at(S, y)
            tests += 1
            if pred_bad == ok:
                mism += 1
            if ok and not check_lift(S, y, z):
                mism += 1
    out.append(f"Part A (T3 guard-intersection projection vs brute force): 400 systems, {tests} boundary points, mismatches={mism}")
    return mism

# ---------------------------------------------------------------- Part B: reductions
def rand_3cnf(rng, n, m):
    F = []
    for _ in range(m):
        vs = rng.sample(range(n), 3)
        F.append([(v, rng.randrange(2)) for v in vs])  # (var, sign) literal true iff y_v == sign
    return F

def sat_brute(F, n):
    for y in range(1 << n):
        if all(any((y >> v & 1) == s for v, s in C) for C in F):
            return True
    return False

def lit_false_guard(v, s):
    # literal (v,s) false  <=>  y_v = 1-s
    return eq(1 << v, 1 - s)

def H1(F, n):
    """coordinate-literal guards (codim 1), private circuits of size 3, constant RHS.
    clause j uses private bits 2j, 2j+1."""
    S = []
    for j, C in enumerate(F):
        (v1, s1), (v2, s2), (v3, s3) = C
        z1, z2 = 1 << (2 * j), 1 << (2 * j + 1)
        S.append(([lit_false_guard(v1, s1)], z1, (0, 0)))
        S.append(([lit_false_guard(v2, s2)], z2, (0, 0)))
        S.append(([lit_false_guard(v3, s3)], z1 | z2, (0, 1)))
    return S

def H2(F, n):
    """coordinate-literal guards, parallel-only private matroid (one private bit per clause),
    RHS an affine one-literal form."""
    S = []
    for j, C in enumerate(F):
        (v1, s1), (v2, s2), (v3, s3) = C
        z = 1 << j
        S.append(([lit_false_guard(v1, s1)], z, (0, 0)))
        # b2(y) = [literal 3 false] = y_v3 xor s3   (equals 1 iff y_v3 != s3)
        S.append(([lit_false_guard(v2, s2)], z, (1 << v3, s3)))
    return S

def rand_pos_nae(rng, n, m):
    return [rng.sample(range(n), 3) for _ in range(m)]

def nae_brute(F, n):
    for y in range(1 << n):
        if all(len({y >> v & 1 for v in C}) == 2 for C in F):
            return True
    return False

def H3(F, n):
    """affine (parity) hyperplane guards of codim 1, parallel-only, constant RHS.
    NAE(u,v,w) forbids u=v=w = {u+v=0} & {v+w=0}."""
    S = []
    for j, (u, v, w) in enumerate(F):
        z = 1 << j
        S.append(([eq((1 << u) | (1 << v), 0)], z, (0, 0)))
        S.append(([eq((1 << v) | (1 << w), 0)], z, (0, 1)))
    return S

# hypothesis checkers
def is_coord_literal_guard(G):
    return len(G) <= 1 and all(bin(m).count("1") == 1 for m, c in G)

def is_parity_guard_codim1(G):
    return len(G) <= 1

def private_rank_one(S):
    return all(a != 0 for (G, a, b) in S)

def parallel_only(S):
    """parallel classes of private vectors are linearly independent"""
    classes = sorted({a for (G, a, b) in S})
    ok, _ = consistent([])
    # rank of classes == number of classes
    piv = {}
    for a in classes:
        for pb in sorted(piv, reverse=True):
            if a >> pb & 1:
                a ^= piv[pb]
        if a == 0:
            return False
        piv[a.bit_length() - 1] = a
    return True

def const_rhs(S):
    return all(b[0] == 0 for (G, a, b) in S)

def partB(out):
    rng = random.Random(4207)
    res = {}
    for name, red, gen, ref, hyp in [
        ("H1 (3-SAT; literal guards, size-3 circuits, constant RHS)", H1, rand_3cnf, sat_brute,
         lambda S: all(is_coord_literal_guard(G) for G, a, b in S) and const_rhs(S) and private_rank_one(S) and not parallel_only(S)),
        ("H2 (3-SAT; literal guards, parallel-only, 1-literal affine RHS)", H2, rand_3cnf, sat_brute,
         lambda S: all(is_coord_literal_guard(G) for G, a, b in S) and parallel_only(S) and private_rank_one(S)),
        ("H3 (pos. NAE-3SAT; parity guards codim 1, parallel-only, constant RHS)", H3, rand_pos_nae, nae_brute,
         lambda S: all(is_parity_guard_codim1(G) for G, a, b in S) and parallel_only(S) and const_rhs(S) and private_rank_one(S)),
    ]:
        cnt = sats = mism = hypbad = liftbad = 0
        for t in range(300):
            n = rng.randint(3, 8)
            m = rng.randint(1, 4 * n) if t % 2 == 0 else rng.randint(4 * n, 8 * n)
            F = gen(rng, n, m)
            S = red(F, n)
            if not hyp(S):
                hypbad += 1
            ok, y, z = brute_exists(S, n)
            r = ref(F, n)
            cnt += 1; sats += r
            if ok != r:
                mism += 1
            if ok and not check_lift(S, y, z):
                liftbad += 1
            if ok:  # the public part of a GPR1 witness must satisfy the source formula
                if red is H3:
                    good = all(len({y >> v & 1 for v in C}) == 2 for C in F)
                else:
                    good = all(any((y >> v & 1) == s for v, s in C) for C in F)
                if not good:
                    mism += 1
        out.append(f"Part B {name}: {cnt} formulas ({sats} satisfiable, {cnt-sats} unsatisfiable), "
                   f"equivalence mismatches={mism}, hypothesis failures={hypbad}, lift failures={liftbad}")
        res[name] = mism + hypbad + liftbad
    return sum(res.values())

# ---------------------------------------------------------------- Part C: tractable T1 via 2-SAT
def two_sat(nv, clauses):
    """clauses: list of tuples of literals (v, val) meaning y_v == val; length 1 or 2 (empty => UNSAT).
    Returns assignment bitmask or None. Iterative Tarjan SCC on implication graph."""
    N = 2 * nv
    node = lambda v, val: 2 * v + val       # literal "y_v == val"
    neg = lambda x: x ^ 1
    adj = [[] for _ in range(N)]
    for C in clauses:
        if len(C) == 0:
            return None
        if len(C) == 1:
            a = node(*C[0]); adj[neg(a)].append(a)
        else:
            a, b = node(*C[0]), node(*C[1])
            adj[neg(a)].append(b); adj[neg(b)].append(a)
    index = [None] * N; low = [0] * N; onst = [False] * N; comp = [-1] * N
    st = []; idx = 0; c = 0
    for s in range(N):
        if index[s] is not None:
            continue
        work = [(s, 0)]
        while work:
            v, i = work.pop()
            if i == 0:
                index[v] = low[v] = idx; idx += 1; st.append(v); onst[v] = True
            recurse = False
            for j in range(i, len(adj[v])):
                w = adj[v][j]
                if index[w] is None:
                    work.append((v, j + 1)); work.append((w, 0)); recurse = True; break
                elif onst[w]:
                    low[v] = min(low[v], index[w])
            if recurse:
                continue
            if low[v] == index[v]:
                while True:
                    w = st.pop(); onst[w] = False; comp[w] = c
                    if w == v:
                        break
                c += 1
            if work:
                u = work[-1][0]
                low[u] = min(low[u], low[v])
    y = 0
    for v in range(nv):
        if comp[2 * v] == comp[2 * v + 1]:
            return None
        # Tarjan numbers SCCs in reverse topological order: choose literal with smaller comp id
        if comp[2 * v + 1] < comp[2 * v]:
            y |= 1 << v
    return y

def T1_solve(S, n):
    """Coordinate-literal guards (codim<=1), parallel-only private matroid, constant RHS.
    Bad set = union over same-class pairs with differing constants of G_i & G_j."""
    clauses = []
    by_class = {}
    for (G, a, b) in S:
        by_class.setdefault(a, []).append((G, b[1]))
    for a, L in by_class.items():
        zeros = [G for G, c in L if c == 0]
        ones = [G for G, c in L if c == 1]
        # to keep the clause list O(m^2) we list pairs; (a linear-size encoding via
        # "some active 0-row" / "some active 1-row" indicators is also possible)
        for G0 in zeros:
            for G1 in ones:
                cl = []
                trivial_true = False
                for G in (G0, G1):
                    for m, c in G:
                        v = m.bit_length() - 1
                        cl.append((v, 1 - c))  # clause literal: guard false  <=> y_v != c
                # forbid G0 & G1: clause = OR of negated guard literals
                # simplify duplicates / tautologies
                lits = set(cl)
                if any((v, 1 - val) in lits for v, val in lits):
                    continue  # G0 & G1 empty: never both active
                clauses.append(tuple(sorted(lits)))
    y = two_sat(n, clauses)
    if y is None:
        return False, None, None
    ok, z = feasible_at(S, y)
    return ok, y, z

def rand_T1(rng, n, p, m):
    S = []
    for _ in range(m):
        G = [] if rng.random() < 0.15 else [eq(1 << rng.randrange(n), rng.randrange(2))]
        a = 1 << rng.randrange(p)   # unit vectors -> independent parallel classes
        S.append((G, a, (0, rng.randrange(2))))
    return S

def partC(out):
    rng = random.Random(777)
    cnt = feas = mism = liftbad = 0
    for t in range(1500):
        n = rng.randint(1, 9); p = rng.randint(1, 4); m = rng.randint(1, 3 * n + 3)
        S = rand_T1(rng, n, p, m)
        assert parallel_only(S) and const_rhs(S) and all(is_coord_literal_guard(G) for G, a, b in S)
        okb, _, _ = brute_exists(S, n)
        ok, y, z = T1_solve(S, n)
        cnt += 1; feas += okb
        if ok != okb:
            mism += 1
        if ok and not check_lift(S, y, z):
            liftbad += 1
    out.append(f"Part C (T1 2-SAT solver vs brute force): {cnt} systems ({feas} feasible), mismatches={mism}, lift failures={liftbad}")
    return mism + liftbad

# ---------------------------------------------------------------- Part D: bank growth
def partD(out):
    rng = random.Random(99)
    out.append("Part D (global guard-intersection bank size on H3 instances; per-clause component output = 1 flat each):")
    for n in (6, 8, 10, 12):
        F = rand_pos_nae(rng, n, n)
        S = H3(F, n)
        bad, bank = t3_projection(S, n)
        out.append(f"  n={n:2d} clauses={len(F):2d} demands={len(S):2d}: global bank entries={bank}, output bad flats={len(bad)}, max codim={max(len(f) for f in bad)}")
    return 0

# ---------------------------------------------------------------- Part E: quartic formula
def partE(out):
    from fractions import Fraction as Fr
    bad = 0; cnt = 0
    for a in range(1, 9):
        for b in range(1, a + 1):
            for c in range(1, b + 1):
                for d in range(1, c + 1):
                    q = Fr(sum(abs(a*x1 + b*x2 + c*x3 + d*x4) * x1*x2*x3*x4
                               for x1, x2, x3, x4 in itertools.product((1, -1), repeat=4)), 16)
                    f = Fr(max(0, b + c - a - d) - max(0, b + c + d - a), 4)
                    cnt += 1
                    if q != f or ((q == 0) != (a >= b + c + d)):
                        bad += 1
    out.append(f"Part E (09:42 quartic Walsh coefficient of |aX1+bX2+cX3+dX4|, a>=b>=c>=d in 1..8): {cnt} quadruples, mismatches={bad} (formula gives the coefficient of +|B|; the eliminated term -|B| has the opposite sign)")
    return bad

if __name__ == "__main__":
    out = []
    tot = partA(out) + partB(out) + partC(out) + partD(out) + partE(out)
    out.append(f"TOTAL failures = {tot}")
    print("\n".join(out))
    sys.exit(1 if tot else 0)
