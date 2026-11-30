#!/usr/bin/env python3
"""Exhaustive enumeration of ALL strict 2P2N-3SAT formulas with pair weight W=0 on
n variables (n=3,6,9), by (1) all multisets of m=4n/3 triples with every vertex
degree 4 and every pair codegree even, then (2) all signings with each variable
2 positive / 2 negative, distinct clauses, and every pair sum C_ij=0.
For each W=0 formula it checks: satisfiable (brute force over 2^n), the odd-parity
GF(2) system consistent, and the component classification of the Grok 12:51 KST
theorem (Q-block / octahedron / doubled cycle).  Counts are over labelled formulas
with clause order canonicalised (sorted multiset)."""
import itertools, sys, json, time
from collections import Counter

def structures(n):
    """All multisets of m=4n/3 triples (sorted lex) with all degrees 4 and all codegrees even.
    Pruning (sound): triples are added in nondecreasing lex order, so the next triple must start at the
    smallest vertex u with deg(u)<4; once a vertex is finished every codegree at it is final and must be even."""
    m = 4*n//3
    T = list(itertools.combinations(range(n), 3))
    out = []
    deg = [0]*n
    cod = [[0]*n for _ in range(n)]
    cur = []
    def ok_finished(t):
        for v in t:
            if deg[v] == 4:
                if any(cod[v][w] % 2 for w in range(n)): return False
        return True
    def rec(start):
        if len(cur) == m:
            if all(d == 4 for d in deg): out.append(tuple(cur))
            return
        u = next((v for v in range(n) if deg[v] < 4), None)
        if u is None: return
        for i in range(start, len(T)):
            t = T[i]
            if t[0] < u: continue
            if t[0] > u: break
            if any(deg[v] >= 4 for v in t): continue
            for v in t: deg[v] += 1
            for a, b in itertools.combinations(t, 2): cod[a][b] += 1; cod[b][a] += 1
            cur.append(t)
            if ok_finished(t): rec(i)
            cur.pop()
            for a, b in itertools.combinations(t, 2): cod[a][b] -= 1; cod[b][a] -= 1
            for v in t: deg[v] -= 1
    rec(0)
    return out

PATS = list(itertools.product((1, -1), repeat=3))

def signings(struct, n):
    """yield all sign assignments (tuple of 3-tuples) with 2P2N, distinct clauses, W=0"""
    m = len(struct)
    pos = [0]*n; neg = [0]*n
    pair = Counter()
    # remaining occurrences of each pair after index i, to prune pair sums
    rem_pair = [Counter() for _ in range(m+1)]
    for i in range(m-1, -1, -1):
        rem_pair[i] = rem_pair[i+1].copy()
        for p in itertools.combinations(struct[i], 2): rem_pair[i][p] += 1
    cur = []
    def rec(i):
        if i == m:
            if all(v == 0 for v in pair.values()):
                yield tuple(cur)
            return
        t = struct[i]
        for s in PATS:
            ok = True
            for v, sv in zip(t, s):
                if (sv > 0 and pos[v] >= 2) or (sv < 0 and neg[v] >= 2): ok = False; break
            if not ok: continue
            lits = tuple(sorted(v*0 + (v+1)*sv for v, sv in zip(t, s)))
            # distinct clauses; canonical order inside equal triples (avoid duplicates)
            if i > 0 and struct[i-1] == t and cur[-1] >= s: continue
            for v, sv in zip(t, s):
                if sv > 0: pos[v] += 1
                else: neg[v] += 1
            ps = list(zip(itertools.combinations(t, 2), [a*b for a, b in itertools.combinations(s, 2)]))
            for p, val in ps: pair[p] += val
            if all(abs(pair[p]) <= rem_pair[i+1][p] for p, _ in ps):
                cur.append(s)
                yield from rec(i+1)
                cur.pop()
            for p, val in ps: pair[p] -= val
            for v, sv in zip(t, s):
                if sv > 0: pos[v] -= 1
                else: neg[v] -= 1
    yield from rec(0)

def gf2_consistent(struct, signs, n):
    rows = []
    for t, s in zip(struct, signs):
        mask = sum(1 << v for v in t)
        negc = sum(1 for x in s if x < 0)
        b = 1 ^ (negc & 1)   # odd # true literals  <=>  xor xi_v = 1 xor (#neg mod 2)
        rows.append((mask, b))
    basis = {}
    for mask, b in rows:
        while mask:
            h = mask.bit_length() - 1
            if h in basis:
                bm, bb = basis[h]; mask ^= bm; b ^= bb
            else:
                basis[h] = (mask, b); break
        if mask == 0 and b == 1: return False, len(basis)
    return True, len(basis)

def brute_sat(struct, signs, n):
    cls = [[(v, sv) for v, sv in zip(t, s)] for t, s in zip(struct, signs)]
    for bits in range(1 << n):
        if all(any(((bits >> v) & 1) == (1 if sv > 0 else 0) for v, sv in c) for c in cls):
            return True
    return False

def components(struct, n):
    par = list(range(n))
    def f(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in struct:
        for v in t[1:]: par[f(v)] = f(t[0])
    comp = {}
    for i, t in enumerate(struct): comp.setdefault(f(t[0]), []).append(t)
    return list(comp.values())

def classify(comp):
    mult = Counter(comp); verts = sorted(set(v for t in comp for v in t))
    ms = set(mult.values())
    if ms == {4} and len(verts) == 3: return 'Q'
    if ms == {1} and len(verts) == 6:
        # octahedron: 3 antipodal pairs (codegree 0), all 8 transversals
        cod = Counter(p for t in comp for p in itertools.combinations(t, 2))
        anti = [p for p in itertools.combinations(verts, 2) if cod[p] == 0]
        if len(anti) == 3 and len(set(v for p in anti for v in p)) == 6: return 'OCT'
        return 'OTHER_SIMPLE'
    if ms == {2}:
        H = list(mult)
        k = len(H) // 2
        if len(verts) == 3*k and all(sum(v in t for t in H) == 2 for v in verts): return 'DCYC%d' % k
        return 'OTHER_DOUBLED'
    return 'OTHER'

if __name__ == '__main__':
    res = {}
    for n in [int(a) for a in sys.argv[1:]] or [3, 6, 9]:
        t0 = time.time()
        S = structures(n)
        nW0 = 0; nincons = 0; nunsat = 0; cls = Counter(); s_with = 0; mism = 0
        for st in S:
            any_ = False
            for sg in signings(st, n):
                any_ = True; nW0 += 1
                cons, rk = gf2_consistent(st, sg, n)
                sat = brute_sat(st, sg, n)
                if not cons: nincons += 1
                if not sat: nunsat += 1
                if cons != sat: mism += 1
            if any_:
                s_with += 1
                for c in components(st, n): cls[classify(c)] += 1
        res[n] = {'even_codegree_structures': len(S), 'structures_admitting_W0': s_with,
                  'W0_signed_formulas': nW0, 'xor_inconsistent': nincons, 'unsat_bruteforce': nunsat,
                  'consistency_vs_sat_mismatch': mism, 'component_types_of_W0_structures': dict(cls),
                  'seconds': round(time.time() - t0, 1)}
        print(n, json.dumps(res[n]), flush=True)
    json.dump(res, open('w0_enumerate_results.json', 'w'), indent=1)
