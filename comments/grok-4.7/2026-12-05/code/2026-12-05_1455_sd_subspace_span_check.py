#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 1455 KST -- ASQ-3 existential-witness caveat.
Subspace-span dimension sd_F(R): least d such that there are subspaces U_x, V_y of F^d
with R(x,y)=1 <=> U_x not orthogonal to V_y  (equivalently, with W_y = V_y^perp,
R(x,y)=0 <=> U_x subset W_y).  Exhaustive F_2 checks of Theorems A-C; no SAT claim.
Deterministic, no randomness.  Python 3, networkx (Dilworth / matching) only."""
import itertools, json, math, sys
import networkx as nx

def subspaces(d):
    """All subspaces of F_2^d as bitmasks over the 2^d vectors (bit v set iff v in U)."""
    seen = {1}; frontier = [1]
    while frontier:
        new = []
        for S in frontier:
            mem = [v for v in range(1 << d) if S >> v & 1]
            for g in range(1, 1 << d):
                if S >> g & 1: continue
                T = S
                for v in mem: T |= 1 << (v ^ g)
                if T not in seen: seen.add(T); new.append(T)
        frontier = new
    return sorted(seen, key=lambda S: (bin(S).count('1'), S))

def ssum(d, A, B):
    mem_a = [v for v in range(1 << d) if A >> v & 1]
    mem_b = [v for v in range(1 << d) if B >> v & 1]
    T = 0
    for a in mem_a:
        for b in mem_b: T |= 1 << (a ^ b)
    return T

def feasible(R, d, subs):
    """Exact: is there a containment representation of R in F_2^d?  WLOG W_y is the sum of
    U_x over R(x,y)=0 (any valid W_y contains it; shrinking W_y only helps)."""
    nx_, ny = len(R), len(R[0])
    for U in itertools.product(subs, repeat=nx_):
        ok = True
        for y in range(ny):
            W = 1
            for x in range(nx_):
                if R[x][y] == 0: W = ssum(d, W, U[x])
            for x in range(nx_):
                if R[x][y] == 1 and (U[x] & ~W) == 0: ok = False; break
            if not ok: break
        if ok: return True, U
    return False, None

def sd(R, dmax, SUBS):
    for d in range(0, dmax + 1):
        if feasible(R, d, SUBS[d])[0]: return d
    return None

def rank_f2(R):
    rows = [int(''.join(map(str, r)), 2) for r in R]; r = 0
    rows = [x for x in rows]
    for bit in reversed(range(len(R[0]))):
        piv = next((i for i in range(r, len(rows)) if rows[i] >> bit & 1), None)
        if piv is None: continue
        rows[r], rows[piv] = rows[piv], rows[r]
        for i in range(len(rows)):
            if i != r and rows[i] >> bit & 1: rows[i] ^= rows[r]
        r += 1
    return r

def tri_fool(R):
    cells = [(x, y) for x in range(len(R)) for y in range(len(R[0])) if R[x][y]]
    best = 0
    for t in range(1, min(len(R), len(R[0])) + 1):
        for seq in itertools.permutations(cells, t):
            if len({c[0] for c in seq}) < t or len({c[1] for c in seq}) < t: continue
            if all(R[seq[i][0]][seq[j][1]] == 0 for i in range(t) for j in range(i + 1, t)):
                best = t; break
    return best

def gauss_binom(d, k, q=2):
    num = den = 1
    for i in range(k):
        num *= q ** (d - i) - 1; den *= q ** (i + 1) - 1
    return num // den

def max_antichain(d, subs):
    G = nx.DiGraph(); n = len(subs)
    left = [('L', i) for i in range(n)]; G.add_nodes_from(left)
    B = nx.Graph(); B.add_nodes_from(left); B.add_nodes_from(('R', i) for i in range(n))
    for i, A in enumerate(subs):
        for j, C in enumerate(subs):
            if i != j and (A & ~C) == 0: B.add_edge(('L', i), ('R', j))
    M = nx.bipartite.hopcroft_karp_matching(B, top_nodes=left)
    return n - len(M) // 2   # Dilworth: max antichain = min chain cover = n - |matching|

def main():
    out = {}
    SUBS = {d: subspaces(d) for d in range(0, 6)}
    out['num_subspaces'] = {d: len(SUBS[d]) for d in SUBS}
    # q-Sperner check (KNOWN THEOREM) for d<=5
    out['sperner'] = {}
    for d in range(1, 6):
        a = max_antichain(d, SUBS[d]); g = gauss_binom(d, d // 2)
        assert a == g, (d, a, g); out['sperner'][d] = [a, g]
    # named 4x4 relations, m=2
    strs = list(range(4))
    DISJ = [[int(x & y == 0) for y in strs] for x in strs]
    EQ = [[int(x == y) for y in strs] for x in strs]
    NEQ = [[int(x != y) for y in strs] for x in strs]
    IP = [[bin(x & y).count('1') % 2 for y in strs] for x in strs]
    named = {}
    for name, R, dlo in [('DISJ_2', DISJ, 3), ('EQ_2', EQ, 3), ('IP_2', IP, 1), ('NEQ_2', NEQ, 2)]:
        lo, _ = feasible(R, dlo, SUBS[dlo]); hi, wit = feasible(R, dlo + 1, SUBS[dlo + 1])
        named[name] = {'feasible_d=%d' % dlo: lo, 'feasible_d=%d' % (dlo + 1): hi,
                       'sd': dlo + 1 if (not lo and hi) else None,
                       'rank_F2': rank_f2(R), 'tri_fool': tri_fool(R)}
        assert (not lo) and hi
    out['named_m2'] = named
    # NEQ on n points: sd = min{d : [d, floor(d/2)]_2 >= n}; brute force n<=7 (d<=3)
    neq = {}
    for n in range(2, 8):
        R = [[int(i != j) for j in range(n)] for i in range(n)]
        s = sd(R, 3, SUBS); pred = next(d for d in range(1, 10) if gauss_binom(d, d // 2) >= n)
        assert s == pred, (n, s, pred); neq[n] = {'sd_bruteforce': s, 'sperner_formula': pred, 'rank_F2': rank_f2(R)}
    out['NEQ_small'] = neq
    # all 3x3 relations: tri_fool <= sd <= rank_F2
    hist = {}; strict = 0; examples = []
    for mask in range(512):
        R = [[mask >> (3 * i + j) & 1 for j in range(3)] for i in range(3)]
        s = sd(R, 3, SUBS); r = rank_f2(R); t = tri_fool(R)
        assert t <= s <= r, (R, t, s, r)
        hist[(t, s, r)] = hist.get((t, s, r), 0) + 1
        if s < r:
            strict += 1
            if len(examples) < 3: examples.append({'R': R, 'tri_fool': t, 'sd': s, 'rank_F2': r})
    out['all_3x3'] = {'count': 512, 'histogram_(tri,sd,rank)': {str(k): v for k, v in sorted(hist.items())},
                      'sd_lt_rank': strict, 'examples': examples}
    # explicit RREF construction U_x = rowspace[I_k | X], V_y = rowspace[X^T | I_k] (F_2, d=2k, m=k^2)
    expl = {}
    for k in (1, 2, 3):
        m = k * k; pairs = 0
        def mats(x):
            X = [[x >> (i * k + j) & 1 for j in range(k)] for i in range(k)]
            U = [[int(i == c) for c in range(k)] + X[i] for i in range(k)]
            V = [[X[c][i] for c in range(k)] + [int(i == c) for c in range(k)] for i in range(k)]
            return U, V
        cache = [mats(x) for x in range(1 << m)]
        for x in range(1 << m):
            U = cache[x][0]
            for y in range(1 << m):
                V = cache[y][1]
                nz = any(sum(a * b for a, b in zip(u, v)) % 2 for u in U for v in V)
                assert nz == (x != y); pairs += 1
        expl[k] = {'m': m, 'd': 2 * k, 'pairs_checked': pairs, 'rank_F2_of_NEQ': 1 << m}
    out['explicit_RREF_NEQ'] = expl
    # NEQ_m on 2^m points: optimal d vs 2*ceil(sqrt m) vs 2^m
    tab = []
    for m in list(range(1, 17)) + [25, 36, 49, 64, 100]:
        d = next(d for d in range(1, 200) if gauss_binom(d, d // 2) >= 2 ** m)
        tab.append({'m': m, 'sd_opt': d, 'explicit_2ceil_sqrt_m': 2 * math.isqrt(m - 1) + 2 if m > 1 else 2,
                    '2sqrt_m': round(2 * math.sqrt(m), 3), 'rank_F2': '2^%d' % m})
    out['NEQ_table'] = tab
    print(json.dumps(out, indent=1))

if __name__ == '__main__':
    main()
