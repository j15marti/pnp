#!/usr/bin/env python3
"""Grok 4.7 hourly run 2026-11-30 00:58 KST.
Checks for the ETH-tightness note on AFF-SEED effective rank (RLB-036 supplement).

Part A: independent re-implementation of the AFF-SEED fixed-effective-rank seed
        acquirer (union of <= r flexible-SCC closures) for explicit 2-CNF + XOR,
        differential test against brute force on random small charts.
Part B: the chain 3-COLORING -> multicolored clique (k = ceil(sqrt n) blocks)
        -> AFF-SEED abstract chart (negative 2-CNF + disjoint odd parity rows)
        -> padding with 2^k inert variables; check SAT/UNSAT equivalence with
        brute-force 3-colourability, effective rank r = k, and r <= log2 N'.
Deterministic seeds. Pure Python 3, no dependencies.
"""
import itertools, json, math, random, sys

# ---------- generic 2-CNF + XOR seed acquirer (Part A) ----------
def two_sat(n, clauses):
    """clauses: list of ((i,si),(j,sj)) literal = x_i if s=1 else not x_i. Returns assignment or None."""
    N = 2 * n
    adj = [[] for _ in range(N)]
    lit = lambda i, s: 2 * i + (0 if s else 1)  # node 2i = x_i true, 2i+1 = x_i false
    for (i, si), (j, sj) in clauses:
        adj[lit(i, 1 - si)].append(lit(j, sj))
        adj[lit(j, 1 - sj)].append(lit(i, si))
    # Kosaraju
    order, seen = [], [False] * N
    for s in range(N):
        if seen[s]: continue
        stack = [(s, 0)]; seen[s] = True
        while stack:
            v, k = stack.pop()
            if k < len(adj[v]):
                stack.append((v, k + 1)); w = adj[v][k]
                if not seen[w]: seen[w] = True; stack.append((w, 0))
            else: order.append(v)
    radj = [[] for _ in range(N)]
    for v in range(N):
        for w in adj[v]: radj[w].append(v)
    comp, c = [-1] * N, 0
    for s in reversed(order):
        if comp[s] >= 0: continue
        stack = [s]; comp[s] = c
        while stack:
            v = stack.pop()
            for w in radj[v]:
                if comp[w] < 0: comp[w] = c; stack.append(w)
        c += 1
    x = []
    for i in range(n):
        if comp[2 * i] == comp[2 * i + 1]: return None
        x.append(1 if comp[2 * i] > comp[2 * i + 1] else 0)
    return x

def sat_clause(x, cl):
    return any(x[i] == s for (i, s) in cl)

def seed_support(n, clauses, H):
    """H: list of column bitmasks (int) per variable. Returns dict syndrome->witness, effective rank r."""
    x0 = two_sat(n, clauses)
    if x0 is None: return {}, 0
    # rebased flip graph: flipping i forces flipping j  (d_i -> d_j) if clause becomes (not d_i or d_j)
    succ = [set() for _ in range(n)]; conflicts = []; forbidden = set()
    for cl in clauses:
        (i, si), (j, sj) = cl
        # literal true at x0?  literal l=(i,s) evaluated on flipped d: true iff x0[i]^d_i == s
        a = (x0[i] == si); b = (x0[j] == sj)   # literal true at baseline
        if i == j:
            if si == sj and a: forbidden.add(i)  # unit clause l (true at baseline) forbids flip
            continue  # tautology otherwise
        if a and b: conflicts.append((i, j))          # not(d_i and d_j)
        elif a and not b: succ[i].add(j)               # d_i -> d_j
        elif b and not a: succ[j].add(i)
        else: raise AssertionError('baseline violates clause')
    def closure(v):
        seen = {v}; st = [v]
        while st:
            u = st.pop()
            for w in succ[u]:
                if w not in seen: seen.add(w); st.append(w)
        return frozenset(seen)
    clo = [closure(v) for v in range(n)]
    def valid(D):
        if D & forbidden: return False
        return not any(i in D and j in D for i, j in conflicts)
    # SCCs = equal closures
    sccs = {}
    for v in range(n): sccs.setdefault(clo[v], []).append(v)
    flex = [C for C in sccs if valid(C)]
    lab = lambda D: 0 if not D else __import__('functools').reduce(lambda a, b: a ^ b, (H[v] for v in D), 0)
    # rank of flexible SCC labels
    labels = [lab(frozenset(sccs[C])) for C in flex]
    basis = []
    for g in labels:
        for b in basis: g = min(g, g ^ b)
        if g: basis.append(g)
    r = len(basis)
    base = lab(frozenset(i for i in range(n) if x0[i]))
    out = {}
    for j in range(r + 1):
        for S in itertools.combinations(flex, j):
            D = frozenset().union(*S) if S else frozenset()
            if not valid(D): continue
            t = base ^ lab(D)
            if t not in out: out[t] = [x0[i] ^ (1 if i in D else 0) for i in range(n)]
    return out, r

def brute_support(n, clauses, H):
    out = {}
    for m in range(1 << n):
        x = [(m >> i) & 1 for i in range(n)]
        if all(sat_clause(x, cl) for cl in clauses):
            t = 0
            for i in range(n):
                if x[i]: t ^= H[i]
            out.setdefault(t, x)
    return out

def partA(trials=400, seed=20261130):
    rng = random.Random(seed); stats = dict(charts=0, disagreements=0, witness_fail=0, max_rank=0, targets=0)
    for _ in range(trials):
        n = rng.randint(3, 11); m = rng.randint(0, 2 * n); rows = rng.randint(1, 5)
        clauses = []
        for _ in range(m):
            i, j = rng.randrange(n), rng.randrange(n)
            clauses.append(((i, rng.randint(0, 1)), (j, rng.randint(0, 1))))
        H = [rng.randrange(1 << rows) for _ in range(n)]
        S, r = seed_support(n, clauses, H); B = brute_support(n, clauses, H)
        stats['charts'] += 1; stats['max_rank'] = max(stats['max_rank'], r); stats['targets'] += len(B)
        if set(S) != set(B): stats['disagreements'] += 1
        for t, x in S.items():
            tt = 0
            for i in range(n):
                if x[i]: tt ^= H[i]
            if tt != t or not all(sat_clause(x, cl) for cl in clauses): stats['witness_fail'] += 1
    return stats

# ---------- Part B: 3COL -> MCC -> AFF-SEED chart ----------
def three_colourable(n, E):
    for col in itertools.product(range(3), repeat=n):
        if all(col[u] != col[v] for u, v in E): return True
    return False

def mcc_from_3col(n, E):
    k = max(1, math.ceil(math.sqrt(n)))
    blocks = [list(range(b, n, k)) for b in range(k)]  # round-robin blocks, sizes <= ceil(n/k)
    blocks = [b for b in blocks if b]
    k = len(blocks)
    Eset = set(map(frozenset, E))
    verts = []  # (block index, dict colouring)
    for bi, B in enumerate(blocks):
        for col in itertools.product(range(3), repeat=len(B)):
            c = dict(zip(B, col))
            if all(not (frozenset((u, v)) in Eset and c[u] == c[v]) for u in B for v in B if u < v):
                verts.append((bi, c))
    def adjacent(a, b):
        (ba, ca), (bb, cb) = a, b
        if ba == bb: return False
        return all(not (frozenset((u, v)) in Eset and ca[u] == cb[v]) for u in ca for v in cb)
    return k, verts, adjacent

def affseed_chart(k, verts, adjacent, pad=True):
    V = len(verts)
    clauses = []
    for a in range(V):
        for b in range(a + 1, V):
            if verts[a][0] == verts[b][0] or not adjacent(verts[a], verts[b]):
                clauses.append(((a, 0), (b, 0)))  # not x_a or not x_b
    H = [1 << verts[a][0] for a in range(V)]
    npad = (1 << k) if pad else 0
    H += [0] * npad  # inert padding variables: label 0, no clauses
    nvar = V + npad
    # explicit sparse binary-indexed encoding length (bits): each clause 2 indices + 2 signs,
    # each parity incidence 1 var index + 1 row index, plus header
    w = max(1, math.ceil(math.log2(nvar + 1)))
    Nbits = len(clauses) * (2 * w + 2) + V * (w + max(1, math.ceil(math.log2(k + 1)))) + nvar + 64
    return nvar, clauses, H, (1 << k) - 1, Nbits

def multicoloured_clique_exists(k, verts, adjacent):
    byb = [[v for v in verts if v[0] == b] for b in range(k)]
    def rec(i, chosen):
        if i == k: return True
        return any(all(adjacent(v, c) for c in chosen) and rec(i + 1, chosen + [v]) for v in byb[i])
    return rec(0, [])

def solve_chart_direct(nvar, clauses, H, target, k):
    """Exact decision for this subclass using the seed theorem specialised: flexible SCCs are singletons
    (no implications); every witness uses <= r=k seeds. Search over cliques of the compatibility graph."""
    conf = {}
    for (a, _), (b, _) in clauses: conf.setdefault(a, set()).add(b); conf.setdefault(b, set()).add(a)
    lab_vars = [v for v in range(nvar) if H[v]]
    def rec(cands, acc, used):
        if acc == target: return True
        if used == k: return False
        for idx, v in enumerate(cands):
            if acc & H[v]: continue  # a second vertex of the same colour would cancel parity: a minimal witness never needs it
            nc = [w for w in cands[idx + 1:] if w not in conf.get(v, ())]
            if rec(nc, acc ^ H[v], used + 1): return True
        return False
    return rec(lab_vars, 0, 0)

def partB(trials=120, seed=7):
    rng = random.Random(seed); rows = []; mism = 0
    for t in range(trials):
        n = rng.randint(3, 9); p = rng.choice([0.3, 0.45, 0.6, 0.75])
        E = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < p]
        col = three_colourable(n, E)
        k, verts, adj = mcc_from_3col(n, E)
        mcc = multicoloured_clique_exists(k, verts, adj)
        nvar, clauses, H, target, Nbits = affseed_chart(k, verts, adj)
        # effective rank: no implications, baseline 0, every singleton flexible -> rank of labels
        basis = []
        for g in H:
            for b in basis: g = min(g, g ^ b)
            if g: basis.append(g)
        r = len(basis)
        chart = solve_chart_direct(nvar, clauses, H, target, k)
        ok = (col == mcc == chart) and r == k and r <= math.log2(Nbits)
        if not ok: mism += 1
        rows.append(dict(n=n, m=len(E), k=k, V=len(verts), nvar=nvar, clauses=len(clauses), Nbits=Nbits,
                         log2N=round(math.log2(Nbits), 2), r=r, colourable=col, mcc=mcc, chart=chart, ok=ok))
    return rows, mism

def partB_small_generic(seed=11, trials=40):
    """Cross-check the chart decision with the generic seed acquirer (Part A code) on tiny instances (no padding)."""
    rng = random.Random(seed); bad = 0; done = 0
    for _ in range(trials):
        n = rng.randint(3, 5); p = rng.choice([0.4, 0.7, 0.9])
        E = [(u, v) for u in range(n) for v in range(u + 1, n) if rng.random() < p]
        k, verts, adj = mcc_from_3col(n, E)
        nvar, clauses, H, target, _ = affseed_chart(k, verts, adj, pad=False)
        if nvar > 40: continue
        S, r = seed_support(nvar, clauses, H)
        done += 1
        if (target in S) != three_colourable(n, E) or r != k: bad += 1
    return dict(instances=done, mismatches=bad)

if __name__ == '__main__':
    A = partA()
    rows, mism = partB()
    G = partB_small_generic()
    res = dict(partA_seed_theorem_differential=A, partB_mismatches=mism, partB_instances=len(rows),
               partB_colourable=sum(r['colourable'] for r in rows), partB_generic_crosscheck=G,
               partB_max_V=max(r['V'] for r in rows), partB_max_Nbits=max(r['Nbits'] for r in rows),
               partB_rows=rows)
    json.dump(res, open('0058_eth_rank_tightness_results.json', 'w'), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != 'partB_rows'}, indent=1))
    print('sample rows:'); [print(r) for r in rows[:8]]
