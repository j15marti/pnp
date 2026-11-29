#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-29 18:48 KST.
Affine hull of the union of guarded binary relaxations (UCAC 01:00 construction),
plus the support/dimension bound  dim E <= min_j (|A_j| + |V2_j|)  and
supp(E) subset of  cap_j (A_j u V2_j).
Bit convention for equations: int a, bit v (0..n-1) = coefficient of x_v, bit n = rhs.
"""
import random, sys, json, itertools

def gen3cnf(n, m, rng):
    F = []
    for _ in range(m):
        vs = rng.sample(range(1, n+1), 3)
        F.append(tuple(v if rng.random() < 0.5 else -v for v in vs))
    return F

def unit_prop(F, assign):
    """assign: dict var->bool. Returns (assign', ok)."""
    a = dict(assign)
    changed = True
    while changed:
        changed = False
        for c in F:
            sat = False; unk = []
            for l in c:
                v = abs(l)
                if v in a:
                    if a[v] == (l > 0): sat = True; break
                else: unk.append(l)
            if sat: continue
            if not unk: return a, False
            if len(unk) == 1:
                l = unk[0]; a[abs(l)] = (l > 0); changed = True
    return a, True

def residual_binaries(F, a):
    B = []
    for c in F:
        if any(abs(l) in a and a[abs(l)] == (l > 0) for l in c): continue
        unk = [l for l in c if abs(l) not in a]
        if len(unk) == 2: B.append(tuple(sorted(unk, key=abs)))
        elif len(unk) < 2: raise RuntimeError("UP not closed")
    return sorted(set(B))

def lit(l): return 2*(abs(l)-1) + (0 if l > 0 else 1)
def neg(i): return i ^ 1

def two_sat(n, B):
    """Returns None if UNSAT, else (model dict for vars in B, forced dict, classes list of var-lists [flexible, size>=1])."""
    V2 = sorted({abs(l) for c in B for l in c})
    adj = {}
    nodes = set()
    for v in V2: nodes.add(lit(v)); nodes.add(lit(-v))
    for x, y in B:   # x or y : -x -> y, -y -> x
        adj.setdefault(lit(-x), []).append(lit(y))
        adj.setdefault(lit(-y), []).append(lit(x))
    # iterative Tarjan
    index = {}; low = {}; onst = set(); st = []; comp = {}; cnt = [0]; nc = [0]
    for s in sorted(nodes):
        if s in index: continue
        work = [(s, 0)]; index[s] = low[s] = cnt[0]; cnt[0] += 1; st.append(s); onst.add(s)
        while work:
            u, i = work[-1]
            nb = adj.get(u, [])
            if i < len(nb):
                work[-1] = (u, i+1); w = nb[i]
                if w not in index:
                    index[w] = low[w] = cnt[0]; cnt[0] += 1; st.append(w); onst.add(w); work.append((w, 0))
                elif w in onst: low[u] = min(low[u], index[w])
            else:
                work.pop()
                if work: low[work[-1][0]] = min(low[work[-1][0]], low[u])
                if low[u] == index[u]:
                    while True:
                        w = st.pop(); onst.discard(w); comp[w] = nc[0]
                        if w == u: break
                    nc[0] += 1
    for v in V2:
        if comp[lit(v)] == comp[lit(-v)]: return None
    model = {v: comp[lit(v)] < comp[lit(-v)] for v in V2}  # Tarjan numbers sinks first
    # forced: literal l forced true iff neg(l) reaches l
    def reach(s):
        seen = {s}; q = [s]
        while q:
            u = q.pop()
            for w in adj.get(u, []):
                if w not in seen: seen.add(w); q.append(w)
        return seen
    forced = {}
    for v in V2:
        if lit(v) in reach(lit(-v)): forced[v] = True
        elif lit(-v) in reach(lit(v)): forced[v] = False
    cls = {}
    for v in V2:
        if v in forced: continue
        key = min(comp[lit(v)], comp[lit(-v)])
        cls.setdefault(key, []).append(v)
    return model, forced, list(cls.values())

def leaf_data(n, F, guard_assign):
    a, ok = unit_prop(F, guard_assign)
    if not ok: return None
    B = residual_binaries(F, a)
    r = two_sat(n, B)
    if r is None: return None
    model, forced, classes = r
    x = [0]*n
    for v, b in a.items(): x[v-1] = int(b)
    for v, b in model.items(): x[v-1] = int(b)
    D = [sum(1 << (v-1) for v in P) for P in classes]
    inB = set(model)  # V2_j
    singles_out = [v for v in range(1, n+1) if v not in a and v not in inB]
    for v in singles_out: D.append(1 << (v-1))
    xint = sum(1 << i for i in range(n) if x[i])
    A = set(a)
    return dict(x=xint, D=D, A=A, V2=inB, b=len(B), forced2=forced, classes=classes, U=cyclic_vertices(B))

def cyclic_vertices(B):
    """Vertices of connected components of the (multi)graph with one edge per binary clause
    that contain a cycle (#edges >= #vertices).  Lemma 2': supp(E_j) subset A_j u U_j."""
    par = {}
    def f(u):
        while par.setdefault(u, u) != u:
            par[u] = par[par[u]]; u = par[u]
        return u
    for x, y in B: par[f(abs(x))] = f(abs(y))
    ne = {}; nv = {}
    for x, y in B: r = f(abs(x)); ne[r] = ne.get(r, 0) + 1
    for v in list(par): r = f(v); nv[r] = nv.get(r, 0) + 1
    return {v for v in par if ne.get(f(v), 0) >= nv[f(v)]}

def dot(u, w): return bin(u & w).count('1') & 1

def leaf_eq_basis(n, L):
    """Basis of E_j (equations valid on aff(Sol(B_j)))."""
    x = L['x']; basis = []
    free = 0
    for d in L['D']: free |= d
    for v in range(n):
        if not (free >> v) & 1:
            basis.append((1 << v) | (((x >> v) & 1) << n))
    for P in L['classes']:
        if len(P) >= 2:
            v0 = P[0]-1
            for w in P[1:]:
                w -= 1
                basis.append((1 << v0) | (1 << w) | ((((x >> v0) ^ (x >> w)) & 1) << n))
    return basis

def kernel_combos(vecs, sigs):
    """Return basis of {sum c_i vecs_i : sum c_i sigs_i = 0}."""
    rows = [(s, v) for s, v in zip(sigs, vecs)]
    out = []; piv = {}  # pivot bit -> (sig, vec)
    for s, v in rows:
        while s:
            p = s.bit_length()-1
            if p in piv: ps, pv = piv[p]; s ^= ps; v ^= pv
            else: piv[p] = (s, v); break
        if s == 0: out.append(v)
    return out

def reduce_basis(vecs):
    piv = {}
    for v in vecs:
        while v:
            p = v.bit_length()-1
            if p in piv: v ^= piv[p]
            else: piv[p] = v; break
    # full reduce
    keys = sorted(piv)
    for p in keys:
        for q in keys:
            if q != p and (piv[q] >> p) & 1: piv[q] ^= piv[p]
    return [piv[p] for p in sorted(piv, reverse=True)]

def union_equations(n, leaves):
    if not leaves: return None  # empty cover: 0=1
    leaves = sorted(leaves, key=lambda L: len(leaf_eq_basis(n, L)))
    E = reduce_basis(leaf_eq_basis(n, leaves[0]))
    for L in leaves[1:]:
        pt = L['x'] | (1 << n)
        sigs = []
        for a in E:
            s = 0
            for k, d in enumerate(L['D']):
                if a & d and dot(a, d): s |= 1 << k
            if dot(a, pt): s |= 1 << len(L['D'])
            sigs.append(s)
        E = reduce_basis(kernel_combos(E, sigs))
        if not E: break
    return E

def frontier(n, F, depth, order):
    leaves = []; closed = 0; nodes = 0
    for bits in itertools.product([False, True], repeat=depth):
        g = {order[i]: bits[i] for i in range(depth)}
        L = leaf_data(n, F, g); nodes += 1
        if L is None: closed += 1
        else: leaves.append(L)
    return leaves, closed

def stats(n, F, depth, order):
    leaves, closed = frontier(n, F, depth, order)
    if not leaves:
        return dict(depth=depth, live=0, closed=closed, dimE='EMPTY(0=1)')
    E = union_equations(n, leaves)
    bound = min(len(L['A']) + len(L['V2']) for L in leaves)
    inter = set(range(1, n+1))
    for L in leaves: inter &= (L['A'] | L['V2'])
    cinter = set(range(1, n+1))
    for L in leaves: cinter &= (L['A'] | L['U'])
    for L in leaves:  # Lemma 2' per leaf: every variable outside A_j u U_j is a flexible singleton
        Ds = set(L['D'])
        for v in L['V2']:
            if v not in L['U']:
                assert (1 << (v-1)) in Ds, ('Lemma2 violated', v)
    supp = 0
    for a in E: supp |= a & ((1 << n) - 1)
    suppset = {v+1 for v in range(n) if (supp >> v) & 1}
    assert len(E) <= bound, (len(E), bound)
    assert suppset <= inter
    assert suppset <= cinter
    maxw = max([bin(a & ((1 << n)-1)).count('1') for a in E] or [0])
    return dict(depth=depth, live=len(leaves), closed=closed, dimE=len(E),
                bound_min_A_plus_V2=bound, inter_size=len(inter), cyc_inter_size=len(cinter), supp_union=len(suppset),
                max_basis_weight=maxw, mean_b=round(sum(L['b'] for L in leaves)/len(leaves), 1))

def occ_order(n, F):
    cnt = [0]*(n+1)
    for c in F:
        for l in c: cnt[abs(l)] += 1
    return sorted(range(1, n+1), key=lambda v: (-cnt[v], v))

# ---------------- brute-force cross-checks ----------------
def brute_check(trials, rng):
    """(i) lemma aff(Sol(B)) = x+span(D) for random small 2CNF;
       (ii) union-of-relaxation equation space equals brute force for small 3CNF frontiers."""
    ok2 = 0
    for _ in range(trials):
        n = rng.randint(2, 9); m = rng.randint(0, 2*n)
        B = sorted({tuple(sorted((v if rng.random()<.5 else -v for v in rng.sample(range(1,n+1),2)), key=abs)) for _ in range(m)})
        sols = [s for s in range(1 << n) if all(any(((s >> (abs(l)-1)) & 1) == (l > 0) for l in c) for c in B)]
        r = two_sat(n, B)
        if not sols:
            assert r is None; ok2 += 1; continue
        assert r is not None
        L = leaf_data(n, B, {})
        Eb = reduce_basis(leaf_eq_basis(n, L))
        # brute: equations valid on all sols
        brute = [a for a in range(1 << (n+1)) if all(dot(a, s | (1 << n)) == 0 for s in sols)]
        assert len(brute) == 1 << len(Eb), (n, B, len(brute), len(Eb))
        for a in Eb: assert all(dot(a, s | (1 << n)) == 0 for s in sols)
        ok2 += 1
    ok3 = 0
    for _ in range(trials // 4):
        n = rng.randint(6, 12); F = gen3cnf(n, int(4.26*n), rng); d = rng.randint(0, 3)
        order = occ_order(n, F)
        leaves, closed = frontier(n, F, d, order)
        U = set()
        for bits in itertools.product([False, True], repeat=d):
            g = {order[i]: bits[i] for i in range(d)}
            a, ok = unit_prop(F, g)
            if not ok: continue
            B = residual_binaries(F, a)
            for s in range(1 << n):
                if all(((s >> (v-1)) & 1) == int(b) for v, b in a.items()) and \
                   all(any(((s >> (abs(l)-1)) & 1) == (l > 0) for l in c) for c in B):
                    U.add(s)
        E = union_equations(n, leaves)
        if not U:
            assert not leaves; ok3 += 1; continue
        brute_dim = 0
        # dimension of equation space = n+1 - rank of lifted points
        piv = {}
        for s in U:
            v = s | (1 << n)
            while v:
                p = v.bit_length()-1
                if p in piv: v ^= piv[p]
                else: piv[p] = v; break
        assert len(E) == n + 1 - len(piv), (len(E), n+1-len(piv))
        for a in E: assert all(dot(a, s | (1 << n)) == 0 for s in U)
        ok3 += 1
    return ok2, ok3

def alternating_control(m):
    """2m-cycle alternating matchings with guard g = variable 2m+1 (UCAC control)."""
    n = 2*m + 1; g = n; F = []
    M0 = [(2*i+1, 2*i+2) for i in range(m)]
    M1 = [(2*i+2, (2*i+3) if 2*i+3 <= 2*m else 1) for i in range(m)]
    for (u, v) in M0:  # g=0 -> u=v : (g or -u or v),(g or u or -v)
        F += [(g, -u, v), (g, u, -v)]
    for (u, v) in M1:  # g=1 -> u=v
        F += [(-g, -u, v), (-g, u, -v)]
    leaves, closed = frontier(n, F, 1, [g])
    E = union_equations(n, leaves)
    bound = min(len(L['A']) + len(L['V2']) for L in leaves)
    nontriv = [a for a in E]
    return dict(m=m, n=n, live=len(leaves), dimE=len(E), bound=bound,
                weights=sorted(bin(a & ((1 << n)-1)).count('1') for a in E))

if __name__ == '__main__':
    rng = random.Random(20261129)
    out = {}
    ok2, ok3 = brute_check(400, rng)
    out['brute'] = dict(twoCNF_lemma_instances=ok2, frontier_union_instances=ok3)
    print('brute-force checks passed:', ok2, ok3, flush=True)
    out['alternating'] = [alternating_control(m) for m in (2, 4, 8, 16, 64)]
    for r in out['alternating']: print('ALT', r, flush=True)
    out['random'] = []
    for alpha in (4.26, 5.0):
        for n in (50, 100, 200, 400, 800):
            for seed in range(3):
                r2 = random.Random(1000*n + seed + int(alpha*100))
                F = gen3cnf(n, int(alpha*n), r2)
                order = occ_order(n, F)
                for d in (0, 2, 4, 6, 8):
                    s = stats(n, F, d, order); s.update(alpha=alpha, n=n, seed=seed)
                    out['random'].append(s); print('RND', s, flush=True)
    json.dump(out, open('affine_frontier_support_results.json', 'w'), indent=1)
