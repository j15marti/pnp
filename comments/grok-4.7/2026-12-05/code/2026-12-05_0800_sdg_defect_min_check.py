#!/usr/bin/env python3
"""Grok 4.7 hourly run 2026-12-05 KST: checks for SDG-DEF-1/2 (minimum ABI-SDG-2 lift defect).

Vectors in F_2^n are Python ints (bitmasks). A plane family is a list of 2-dim
subspaces, each given by its 3 nonzero vectors. A basis choice picks 2 of the 3
vectors in each plane. Defect e = (#distinct chosen vectors) - rank(chosen).
Claims checked:
  (A) rank(chosen) = dim(sum of planes) for every basis choice;
  (B) e_min = |Vec| - dim(sum) - alpha(Gamma), Gamma = 2-section (vectors adjacent
      iff they lie in a common plane);
  (C) graph gadget G -> F_G (direct brute force |E|<=3, formula all labeled graphs n<=5) has e_min(F_G) = |E| - alpha(G), and for every basis
      choice S, I(S) = (excluded vectors among e_v) is independent with
      |I(S)| >= |E| - e(S)  (L-reduction inequality);
  (D) ABI-SDG-2 LPB control example has e_min = 1 with 4 chosen vectors.
"""
import itertools, random

def rank(vecs):
    basis = []  # simple xor basis
    for v in vecs:
        for b in basis:
            v = min(v, v ^ b)
        if v:
            basis.append(v)
    return len(basis)

def plane(a, b):
    assert a and b and a != b
    return (a, b, a ^ b)

def defect(choice):
    s = set(choice)
    return len(s) - rank(list(s)), len(s)

def brute_emin(planes):
    best = None
    W = rank([v for p in planes for v in p])
    for pick in itertools.product(range(3), repeat=len(planes)):
        chosen = []
        for p, k in zip(planes, pick):
            chosen += [p[j] for j in range(3) if j != k]
        s = set(chosen)
        r = rank(list(s))
        assert r == W, "claim (A) fails"
        e = len(s) - r
        best = e if best is None else min(best, e)
    return best

def mis(adj, verts):
    # exact maximum independent set size by branching
    verts = set(verts)
    def rec(vs):
        if not vs:
            return 0
        v = max(vs, key=lambda x: len(adj[x] & vs))
        if len(adj[v] & vs) == 0:
            return 1 + rec(vs - {v})
        if len(adj[v] & vs) <= 1:
            return 1 + rec(vs - {v} - adj[v])
        return max(rec(vs - {v}), 1 + rec(vs - {v} - adj[v]))
    return rec(frozenset(verts))

def gamma(planes):
    adj = {}
    for p in planes:
        for v in p:
            adj.setdefault(v, set())
        for a, b in itertools.combinations(p, 2):
            adj[a].add(b); adj[b].add(a)
    return adj

def formula_emin(planes):
    adj = gamma(planes)
    W = rank([v for p in planes for v in p])
    return len(adj) - W - mis({k: frozenset(v) for k, v in adj.items()}, adj.keys())

def gadget(n, edges):
    """F_G: plane <e_u,e_v> per edge, plus two planes <e_u+e_v, f_{uv,i}> with fresh f."""
    planes = []
    nxt = n
    for (u, v) in edges:
        w = (1 << u) | (1 << v)
        planes.append(plane(1 << u, 1 << v))
        for _ in range(2):
            f = 1 << nxt; nxt += 1
            planes.append(plane(w, f))
    return planes

def graph_alpha(n, edges):
    adj = {i: set() for i in range(n)}
    for u, v in edges:
        adj[u].add(v); adj[v].add(u)
    # alpha of G restricted to non-isolated vertices (isolated vertices carry no vector)
    return mis({k: frozenset(v) for k, v in adj.items()}, [i for i in range(n) if adj[i]])

def main():
    rng = random.Random(20261205)
    out = {}
    # (A),(B) random families
    mism = 0; tested = 0
    for _ in range(1200):
        n = rng.choice([3, 4, 5])
        m = rng.randint(1, 7)
        planes = []
        seen = set()
        while len(planes) < m:
            a = rng.randrange(1, 1 << n); b = rng.randrange(1, 1 << n)
            if a == b: continue
            p = plane(a, b); key = frozenset(p)
            if key in seen: continue
            seen.add(key); planes.append(p)
        tested += 1
        if brute_emin(planes) != formula_emin(planes):
            mism += 1
    out['random_families'] = tested; out['random_formula_mismatch'] = mism
    # (C) gadget: direct brute force for |E|<=4, formula for all graphs n<=5
    direct = 0; direct_mis = 0; lred_fail = 0
    form = 0; form_mis = 0
    for n in range(1, 6):
        allpairs = list(itertools.combinations(range(n), 2))
        for mask in range(1 << len(allpairs)):
            edges = [allpairs[i] for i in range(len(allpairs)) if mask >> i & 1]
            if not edges: continue
            planes = gadget(n, edges)
            target = len(edges) - graph_alpha(n, edges)
            form += 1
            if formula_emin(planes) != target: form_mis += 1
            if len(edges) <= 3:
                direct += 1
                adjG = {i: set() for i in range(n)}
                for u, v in edges: adjG[u].add(v); adjG[v].add(u)
                best = None
                for pick in itertools.product(range(3), repeat=len(planes)):
                    chosen = []
                    for p, k in zip(planes, pick):
                        chosen += [p[j] for j in range(3) if j != k]
                    s = set(chosen)
                    e = len(s) - rank(list(s))
                    best = e if best is None else min(best, e)
                    I = [x for x in range(n) if (1 << x) not in s and adjG[x]]
                    indep = all(b not in adjG[a] for a, b in itertools.combinations(I, 2))
                    if not indep or len(I) < len(edges) - e:
                        lred_fail += 1
                if best != target: direct_mis += 1
    out.update(gadget_direct=direct, gadget_direct_mismatch=direct_mis,
               lreduction_fail=lred_fail, gadget_formula=form,
               gadget_formula_mismatch=form_mis)
    # (D) LPB control example
    e1, e2, e3 = 1, 2, 4
    lpb = [plane(e1, e2), plane(e1, e3), plane(e1, e2 ^ e3)]
    best = min((defect([p[j] for p, k in zip(lpb, pick) for j in range(3) if j != k]))
               for pick in itertools.product(range(3), repeat=3))
    out['lpb_example_(emin,l)'] = best
    # cubic example: K4 (cubic) and Petersen via formula
    k4 = list(itertools.combinations(range(4), 2))
    out['K4_emin'] = formula_emin(gadget(4, k4))
    pet = [(i, (i+1) % 5) for i in range(5)] + [(5+i, 5+(i+2) % 5) for i in range(5)] + [(i, i+5) for i in range(5)]
    out['Petersen_emin_vs_E_minus_alpha'] = (formula_emin(gadget(10, pet)), 15 - graph_alpha(10, pet))
    print(out)

if __name__ == '__main__':
    main()
