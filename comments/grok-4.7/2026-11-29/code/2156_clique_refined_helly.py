#!/usr/bin/env python3
"""Grok 4.7 hourly work 2026-11-29 21:56 KST (j15marti/pnp).
Checks for the clique-refined (transversal-clique) dual-region elimination
test proposed as the "next falsifiable lemma" of the T1-25 Helly report.

Star chart: centre region i with explicit domain D (= range(d)); neighbours
j=0..k-1 with explicit domains; centre-neighbour relation given by supports
S(j,u) subset of D; neighbour-neighbour pair relations R[j,k] (set of allowed
(u,v)); missing pair = universal.
  helly_pass   : T1-25 test (AC, then 2-Helly of the support family; triple test)
  refined_pass : every transversal clique of the compatibility graph G has a
                 common centre value (Theorem 1 of the log)
  star_exact   : brute force: every neighbour assignment satisfying all pair
                 relations AND all new 'supports intersect' tests extends to a
                 centre value (= exactness under arbitrary unary context)
Deterministic seeds; pure Python 3 standard library.
"""
import itertools, random, sys

def ac_supports(d, doms, S):
    # AC on centre-neighbour arcs only (star): remove neighbour rows with empty support
    doms = [[u for u in doms[j] if S[j][u]] for j in range(len(doms))]
    return doms

def helly_pass(d, doms, S):
    fam = {frozenset(S[j][u]) for j in range(len(doms)) for u in doms[j]}
    fam = list(fam)
    for a, b, c in itertools.combinations(range(d), 3):
        sel = [F for F in fam if len(F & {a, b, c}) >= 2]
        if not sel:
            continue
        inter = frozenset(range(d))
        for F in sel:
            inter &= F
        if not inter:
            return False
    return True

def helly_bruteforce(fam):
    fam = list(fam)
    for r in range(2, len(fam) + 1):
        for sub in itertools.combinations(fam, r):
            if all(x & y for x, y in itertools.combinations(sub, 2)):
                inter = sub[0]
                for F in sub[1:]:
                    inter = inter & F
                if not inter:
                    return False
    return True

def allowed(R, j, u, k, v):
    if (j, k) in R:
        return (u, v) in R[(j, k)]
    if (k, j) in R:
        return (v, u) in R[(k, j)]
    return True

def graph(doms, S, R):
    V = [(j, u) for j in range(len(doms)) for u in doms[j]]
    E = set()
    for (j, u), (k, v) in itertools.combinations(V, 2):
        if j != k and allowed(R, j, u, k, v) and (S[j][u] & S[k][v]):
            E.add(((j, u), (k, v))); E.add(((k, v), (j, u)))
    return V, E

def transversals(doms, S, R):
    for choice in itertools.product(*doms):
        ok = True
        for j, k in itertools.combinations(range(len(doms)), 2):
            if not (allowed(R, j, choice[j], k, choice[k]) and (S[j][choice[j]] & S[k][choice[k]])):
                ok = False; break
        if ok:
            yield choice

def refined_pass(d, doms, S, R):
    for choice in transversals(doms, S, R):
        inter = set(range(d))
        for j, u in enumerate(choice):
            inter &= S[j][u]
        if not inter:
            return False
    return True

def star_exact(d, doms_orig, S, R):
    # residual = neighbour assignments satisfying pair relations + new tests;
    # exact iff each such assignment has a centre value a with a in S(j,u_j) for all j
    # (rows removed by AC can never extend, and are removed in the residual too)
    doms = ac_supports(d, doms_orig, S)
    if any(len(x) == 0 for x in doms):
        return True  # elimination refutes; exact
    for choice in itertools.product(*doms):
        ok = all(allowed(R, j, choice[j], k, choice[k]) and (S[j][choice[j]] & S[k][choice[k]])
                 for j, k in itertools.combinations(range(len(doms)), 2))
        if not ok:
            continue
        if not any(all(a in S[j][choice[j]] for j in range(len(doms))) for a in range(d)):
            return False
    return True

# ---- chordality (maximum cardinality search + PEO check) and maximal cliques
def adjacency(V, E):
    adj = {v: set() for v in V}
    for a, b in E:
        adj[a].add(b)
    return adj

def mcs_order(V, adj):
    w = {v: 0 for v in V}; order = []; left = set(V)
    while left:
        v = max(sorted(left), key=lambda x: w[x])
        order.append(v); left.remove(v)
        for x in adj[v]:
            if x in left:
                w[x] += 1
    return order[::-1]  # reverse MCS order is a PEO iff chordal

def is_chordal(V, adj):
    peo = mcs_order(V, adj)
    pos = {v: i for i, v in enumerate(peo)}
    for v in peo:
        later = [x for x in adj[v] if pos[x] > pos[v]]
        if not later:
            continue
        p = min(later, key=lambda x: pos[x])
        if not set(x for x in later if x != p) <= adj[p]:
            return False, peo
    return True, peo

def maximal_cliques_chordal(V, adj, peo):
    pos = {v: i for i, v in enumerate(peo)}
    cands = [frozenset([v] + [x for x in adj[v] if pos[x] > pos[v]]) for v in peo]
    return [C for C in set(cands) if not any(C < D for D in cands)]

def allmax_pass_chordal(d, doms, S, R):
    # T1-25's literal proposal: EVERY maximal clique (transversal or not) has a common centre
    V, E = graph(doms, S, R)
    adj = adjacency(V, E)
    ch, peo = is_chordal(V, adj)
    assert ch
    for C in maximal_cliques_chordal(V, adj, peo):
        inter = set(range(d))
        for (j, u) in C:
            inter &= S[j][u]
        if not inter:
            return False
    return True

def refined_pass_chordal(d, doms, S, R):
    V, E = graph(doms, S, R)
    adj = adjacency(V, E)
    ch, peo = is_chordal(V, adj)
    assert ch
    k = len(doms)
    for C in maximal_cliques_chordal(V, adj, peo):
        if len(C) < k:
            continue  # not transversal (one vertex per neighbour at most)
        inter = set(range(d))
        for (j, u) in C:
            inter &= S[j][u]
        if not inter:
            return False
    return True

def rand_instance(rng, d, k, m, p_pair, p_sup):
    doms = [list(range(m)) for _ in range(k)]
    S = [[set(a for a in range(d) if rng.random() < p_sup) for u in range(m)] for j in range(k)]
    R = {}
    for j, kk in itertools.combinations(range(k), 2):
        if rng.random() < 0.7:
            R[(j, kk)] = {(u, v) for u in range(m) for v in range(m) if rng.random() < p_pair}
    return doms, S, R

def experiment_random():
    rng = random.Random(20261129)
    stats = dict(n=0, ac_refute=0, helly=0, refined=0, exact=0, refined_not_helly=0,
                 chordal=0, chordal_agree=0, chordal_allmax_fail_refined_pass=0, triple_vs_brute_disagree=0)
    for t in range(6000):
        d = rng.choice([3, 4, 5]); k = rng.choice([3, 4]); m = rng.choice([2, 3])
        doms0, S, R = rand_instance(rng, d, k, m, rng.choice([0.5, 0.7, 0.9]), rng.choice([0.5, 0.6, 0.75]))
        doms = ac_supports(d, doms0, S)
        stats['n'] += 1
        if any(len(x) == 0 for x in doms):
            stats['ac_refute'] += 1
            continue
        fam = {frozenset(S[j][u]) for j in range(k) for u in doms[j]}
        h = helly_pass(d, doms, S)
        if h != helly_bruteforce(fam):
            stats['triple_vs_brute_disagree'] += 1
        r = refined_pass(d, doms, S, R)
        e = star_exact(d, doms0, S, R)
        stats['helly'] += h; stats['refined'] += r; stats['exact'] += e
        assert (not h) or r, "Helly must imply refined"
        assert r == e, "refined must equal star exactness"
        if r and not h:
            stats['refined_not_helly'] += 1
        V, E = graph(doms, S, R)
        adj = adjacency(V, E)
        if is_chordal(V, adj)[0]:
            stats['chordal'] += 1
            if refined_pass_chordal(d, doms, S, R) == r:
                stats['chordal_agree'] += 1
            am = allmax_pass_chordal(d, doms, S, R)
            assert (not am) or r
            if r and not am:
                stats['chordal_allmax_fail_refined_pass'] += 1
    return stats

def worked_example():
    # Helly fails ({01,02,12}) but refined passes because R forbids the bad triangle
    d = 3; doms = [[0, 1], [0, 1], [0, 1]]
    full = {0, 1, 2}
    S = [[{0, 1}, full], [{0, 2}, full], [{1, 2}, full]]
    R = {(0, 1): {(0, 1), (1, 0), (1, 1)}}  # forbid (row0,row0) between neighbours 0,1
    return helly_pass(d, doms, S), refined_pass(d, doms, S, R), star_exact(d, doms, S, R)

# ---- hardness reduction from MULTICOLORED CLIQUE
def mcc_instance(rng, k, m, p):
    parts = [[(j, u) for u in range(m)] for j in range(k)]
    E = {}
    for j, kk in itertools.combinations(range(k), 2):
        E[(j, kk)] = {(u, v) for u in range(m) for v in range(m) if rng.random() < p}
    return E

def has_mcc(k, m, E):
    for ch in itertools.product(range(m), repeat=k):
        if all((ch[j], ch[kk]) in E[(j, kk)] for j, kk in itertools.combinations(range(k), 2)):
            return True
    return False

def reduction(k, m, E):
    d = k  # centre domain {0..k-1}; neighbour j forbids centre value j
    doms = [list(range(m)) for _ in range(k)]
    S = [[set(range(k)) - {j} for u in range(m)] for j in range(k)]
    return d, doms, S, dict(E)

def original_sat(d, doms, S, R):
    for ch in itertools.product(*doms):
        if all(allowed(R, j, ch[j], kk, ch[kk]) for j, kk in itertools.combinations(range(len(doms)), 2)):
            if any(all(a in S[j][ch[j]] for j in range(len(doms))) for a in range(d)):
                return True
    return False

def residual_sat(d, doms, S, R):
    return any(True for _ in transversals(doms, S, R))

def experiment_reduction():
    rng = random.Random(328)
    rows = []
    agree = 0; total = 0; yes = 0
    for t in range(400):
        k = rng.choice([3, 4, 5]); m = rng.choice([2, 3]); p = rng.choice([0.4, 0.6, 0.8])
        E = mcc_instance(rng, k, m, p)
        d, doms, S, R = reduction(k, m, E)
        mcc = has_mcc(k, m, E)
        ref = refined_pass(d, doms, S, R)
        h = helly_pass(d, doms, S)
        osat = original_sat(d, doms, S, R)
        rsat = residual_sat(d, doms, S, R)
        total += 1; yes += mcc
        ok = (ref == (not mcc)) and (not h) and (not osat) and (rsat == mcc) and (star_exact(d, doms, S, R) == (not mcc))
        agree += ok
    return dict(total=total, mcc_yes=yes, all_claims_agree=agree)

if __name__ == '__main__':
    print('worked example (helly_pass, refined_pass, star_exact):', worked_example())
    print('random star charts:', experiment_random())
    print('MULTICOLORED-CLIQUE reduction checks:', experiment_reduction())
