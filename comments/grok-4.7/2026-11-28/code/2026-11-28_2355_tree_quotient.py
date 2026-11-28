#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-28 23:55 KST: laminar safety and tree-simultaneous
optimum of certified affine quotients (follow-up to T3-15 fixed-cut optimum).
Pure Python, GF(2) vectors as int bitmasks. Deterministic seed."""
import random, itertools
random.seed(20261128)

def basis(vecs):
    b = {}  # pivot -> vec
    for v in vecs:
        for p in sorted(b, reverse=True):
            if v >> p & 1: v ^= b[p]
        if v:
            p = v.bit_length() - 1
            for q in list(b):
                if b[q] >> p & 1: b[q] ^= v
            b[p] = v
    return list(b.values())
def rank(vecs): return len(basis(vecs))
def inter(A, B):
    """basis of span(A) ∩ span(B) via Zassenhaus-like kernel trick."""
    A = basis(A); B = basis(B)
    # solve sum a_i x_i = sum b_j y_j ; enumerate via kernel of [A;B]
    rows = [(v, 1 << i) for i, v in enumerate(A + B)]
    piv = {}
    ker = []
    for v, t in rows:
        for p in sorted(piv, reverse=True):
            if v >> p & 1: v ^= piv[p][0]; t ^= piv[p][1]
        if v:
            piv[v.bit_length() - 1] = (v, t)
        else:
            ker.append(t)
    out = []
    for t in ker:
        w = 0
        for i, a in enumerate(A):
            if t >> i & 1: w ^= a
        out.append(w)
    return basis(out)
def dim_quot_inter(A, B, M):
    """dim( pi(span A) ∩ pi(span B) ) in W/span(M)."""
    return rank(inter(A + M, B + M)) - rank(M)

def U(blocks, X): return [v for i in X for v in blocks[i]]
def lam(blocks, X, M=()):
    m = len(blocks); Xc = [i for i in range(m) if i not in X]
    return dim_quot_inter(U(blocks, X), U(blocks, Xc), list(M))
def J(blocks, X, L):
    m = len(blocks); Xc = [i for i in range(m) if i not in X]
    return inter(L, inter(U(blocks, X), U(blocks, Xc)))
def subspaces(B):
    """all subspaces of span(B) (as bases), small dims only."""
    B = basis(B); elems = set()
    for mask in range(1 << len(B)):
        w = 0
        for i, b in enumerate(B):
            if mask >> i & 1: w ^= b
        elems.add(w)
    seen = set(); out = []
    elems = sorted(elems)
    def rec(cur, start):
        key = frozenset(span(cur))
        if key in seen: return
        seen.add(key); out.append(list(cur))
        for e in elems[start:]:
            if e and e not in key: rec(cur + [e], 1)
    rec([], 1)
    return out
def span(B):
    s = {0}
    for b in B: s |= {x ^ b for x in s}
    return s

def random_tree_cuts(m):
    """random rooted binary tree over leaves 0..m-1; return laminar list of
    nontrivial edge-cuts (as frozensets of leaves below the edge), plus leaves."""
    nodes = [frozenset([i]) for i in range(m)]
    cuts = list(nodes)
    while len(nodes) > 1:
        random.shuffle(nodes)
        a = nodes.pop(); b = nodes.pop(); c = a | b
        nodes.append(c)
        if len(c) < m: cuts.append(c)
    return list(dict.fromkeys(cuts))

def rand_instance(h, m, dmax, ldim):
    blocks = [[random.getrandbits(h) for _ in range(random.randint(1, dmax))] for _ in range(m)]
    allv = [v for b in blocks for v in b]
    W = basis(allv)
    # L = random subspace of W
    L = []
    for _ in range(ldim):
        w = 0
        for b in W:
            if random.random() < 0.5: w ^= b
        L.append(w)
    return blocks, basis(L)

def crossing(X, Y, m):
    X = set(X); Y = set(Y); Xc = set(range(m)) - X; Yc = set(range(m)) - Y
    return all([X & Y, X & Yc, Xc & Y, Xc & Yc])

def main():
    print("== Example D (explicit, crossing cut increases) ==")
    a, b, c = 1, 2, 4
    blocks = [[a], [b], [c], [a ^ b ^ c]]
    A = [0, 1]; Ld = [a ^ b]
    for X in ([0, 1], [0, 2], [0, 3]):
        print("cut", X, "| lambda before", lam(blocks, X), "after quotient by a+b", lam(blocks, X, Ld))
    print("J_A =", J(blocks, A, Ld), "(a+b = 3)")
    for leaf in range(4):
        print("leaf", leaf, "before", lam(blocks, [leaf]), "after", lam(blocks, [leaf], Ld))

    print("\n== Theorem A/B randomized check ==")
    stats = dict(inst=0, cuts=0, tree_ok=0, bf_cuts=0, bf_ok=0, Lneg=0, Lsub=0,
                 cross=0, cross_inc=0, laminar_neg=0, idem_ok=0)
    for it in range(600):
        h = random.randint(4, 8); m = random.randint(4, 8)
        blocks, L = rand_instance(h, m, 3, random.randint(1, 4))
        cuts = random_tree_cuts(m)
        MT = basis([v for X in cuts for v in J(blocks, sorted(X), L)])
        stats['inst'] += 1
        small = len(L) <= 3
        subs = subspaces(L) if small else None
        for X in cuts:
            X = sorted(X)
            stats['cuts'] += 1
            l0 = lam(blocks, X); jd = len(J(blocks, X, L))
            g = l0 - lam(blocks, X, MT)
            if g == jd: stats['tree_ok'] += 1
            gL = l0 - lam(blocks, X, L)
            if gL < 0: stats['Lneg'] += 1
            if gL < jd: stats['Lsub'] += 1
            if small:
                stats['bf_cuts'] += 1
                best = max(l0 - lam(blocks, X, M) for M in subs)
                if best == jd: stats['bf_ok'] += 1
            # idempotence: after quotient by MT, no further gain from any M in L
            if l0 - lam(blocks, X, MT + L) <= jd: stats['idem_ok'] += 1
        # crossing / laminar behaviour of a single J_A, over all bipartitions
        Aset = sorted(random.choice([c for c in cuts if 1 < len(c) < m - 1] or cuts))
        JA = J(blocks, Aset, L)
        if JA:
            for r in range(1, m):
                for X in itertools.combinations(range(m), r):
                    if 0 not in X: continue
                    g = lam(blocks, X) - lam(blocks, X, JA)
                    if crossing(X, Aset, m):
                        stats['cross'] += 1
                        if g < 0: stats['cross_inc'] += 1
                    elif g < 0: stats['laminar_neg'] += 1
    print(stats)

    print("\n== Is f_L(X) = lambda(X) - dim(L ∩ U_X ∩ U_Xc) submodular? ==")
    viol = 0; tested = 0; first = None; lamviol = 0
    for it in range(400):
        h = random.randint(3, 6); m = random.randint(3, 6)
        blocks, L = rand_instance(h, m, 2, random.randint(1, 3))
        f = {}; lf = {}
        for mask in range(1 << m):
            X = [i for i in range(m) if mask >> i & 1]
            f[mask] = lam(blocks, X) - len(J(blocks, X, L)); lf[mask] = lam(blocks, X)
        full = (1 << m) - 1
        for x in range(1 << m):
            for y in range(1 << m):
                tested += 1
                if f[x] + f[y] < f[x & y] + f[x | y]:
                    viol += 1
                    if first is None: first = (blocks, L, x, y, f[x], f[y], f[x & y], f[x | y])
                if lf[x] + lf[y] < lf[x & y] + lf[x | y]: lamviol += 1
    print("pairs tested", tested, "violations of submodularity for f_L", viol, "| for lambda (control)", lamviol)
    print("first violation (blocks, L, X, Y, f(X), f(Y), f(X&Y), f(X|Y)):", first)

if __name__ == "__main__":
    main()
