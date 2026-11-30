#!/usr/bin/env python3
"""Grok 4.7 run 2026-11-30 KST: does balancing commute with criticalization (MU preservation)?
Checks (all exact, SAT calls via PySAT/CaDiCaL-Minisat):
 A. tiny counterexample: naive equality-cycle (Tovey) occurrence splitting destroys MU.
 B. randomized: equality-cycle splitting vs one-way occurrence split (GL1), shared doubling (L2'),
    private chain split on random MU sources.
 C. RLB-089 unsplit cyclic criticalization: SAT-equivalence + MU-when-UNSAT replay on random sources.
 D. Monotone Exact-22 strict 2P2N lift (pinned check.py, commit 1e6a34bef3, copied verbatim as
    me22_lift_pinned.py) applied to MU sources: is the balanced target MU?  Is the BKS seed MU?
 E. the 15M taut-filler clauses of that lift are all redundant (Lemma: free private gadgets).
 S. `python3 mu_balance.py search 1`: annealing search for UNSAT/MU strict 2P2N at n=9,12,15.
Run: python3 mu_balance.py > part_ABCDE.json ; python3 mu_balance.py search 1 > part_S.json
"""
import random, json, itertools, hashlib, sys, time, math
from collections import Counter
from pysat.solvers import Minisat22
sys.path.insert(0, '.')
import me22_lift_pinned as ME

def sat(F, assum=()):
    with Minisat22(bootstrap_with=[list(c) for c in F]) as s:
        return s.solve(assumptions=list(assum))

def necessary(F):
    """list of booleans: clause i necessary (F - C_i satisfiable)."""
    return [sat(F[:i] + F[i+1:]) for i in range(len(F))]

def is_mu(F):
    return (not sat(F)) and all(necessary(F))

def nvars(F):
    return max(abs(l) for c in F for l in c)

def mu_core(F):
    """deletion-based MU extraction (F unsat)."""
    G = list(F); i = 0
    while i < len(G):
        H = G[:i] + G[i+1:]
        if not sat(H): G = H
        else: i += 1
    return G

def rand_mu(rng, n, m, k=3):
    while True:
        F = [tuple(v * rng.choice((1, -1)) for v in rng.sample(range(1, n+1), k)) for _ in range(m)]
        if not sat(F):
            G = mu_core(F)
            # relabel occurring vars densely
            vs = sorted({abs(l) for c in G for l in c}); r = {v: i+1 for i, v in enumerate(vs)}
            return [tuple(r[abs(l)] * (1 if l > 0 else -1) for l in c) for c in G]

def occurrences(F, x):
    return [(ci, li) for ci, c in enumerate(F) for li, l in enumerate(c) if abs(l) == x]

def cycle_split(F, x, order=None):
    """replace each occurrence of x by fresh copy; add implication cycle copy_i -> copy_{i+1}."""
    F = [list(c) for c in F]; nxt = nvars(F) + 1
    occ = occurrences(F, x)
    if order is not None: occ = [occ[i] for i in order]
    copies = []
    for ci, li in occ:
        s = 1 if F[ci][li] > 0 else -1
        F[ci][li] = s * nxt; copies.append(nxt); nxt += 1
    k = len(copies)
    for i in range(k):
        F.append([-copies[i], copies[(i+1) % k]])
    return [tuple(c) for c in F]

def gl1(F, lit, S):
    """generalized one-way split: replace literal lit in clauses S by fresh t, add (-t v lit)."""
    F = [list(c) for c in F]; t = nvars(F) + 1
    for ci in S:
        F[ci] = [t if l == lit else l for l in F[ci]]
    F.append([-t, lit])
    return [tuple(c) for c in F]

def shared_double(F, T):
    """L2': replace each clause in T by (D v y),(D v -y) with one fresh y."""
    y = nvars(F) + 1; out = []
    for i, c in enumerate(F):
        if i in T: out += [tuple(c) + (y,), tuple(c) + (-y,)]
        else: out.append(tuple(c))
    return out

def chain_split(F, ci, cut):
    """split clause ci = A v B as (A v z),(-z v B)."""
    z = nvars(F) + 1; c = list(F[ci])
    return [tuple(d) for i, d in enumerate(F) if i != ci] + [tuple(c[:cut] + [z]), tuple([-z] + c[cut:])]

def cyclic_crit(F):
    """RLB-089 unsplit cyclic selector criticalization (X01-61 audited form)."""
    n = nvars(F); m = len(F); z = [n + 1 + i for i in range(m)]; G = []
    for i, C in enumerate(F):
        G.append((z[i],) + tuple(C))
        for l in C:
            G.append((z[i], -z[(i+1) % m], -l))
    G.append(tuple(-zi for zi in z))
    return G


def lit_masks(n):
    N = 1 << n; full = (1 << N) - 1; masks = {}
    for v in range(1, n+1):
        m = 0
        for x in range(N):
            if (x >> (v-1)) & 1: m |= 1 << x
        masks[v] = m; masks[-v] = full ^ m
    return masks, full

def count_sat(F, M, full):
    ok = full
    for c in F:
        ok &= M[c[0]] | M[c[1]] | M[c[2]]
    return bin(ok).count('1')

def valid(F):
    return all(len({abs(l) for l in c}) == 3 for c in F) and len({tuple(sorted(c)) for c in F}) == len(F)

def random_balanced(n, rng):
    while True:
        slots = [v for v in range(1, n+1) for _ in range(2)] + [-v for v in range(1, n+1) for _ in range(2)]
        rng.shuffle(slots)
        F = [tuple(slots[3*i:3*i+3]) for i in range(len(slots)//3)]
        if valid(F): return F

def sat_drop(F, drop=None):
    with Minisat22(bootstrap_with=[list(c) for i, c in enumerate(F) if i != drop]) as s:
        return s.solve()

def anneal(n, rng, steps, M, full):
    F = random_balanced(n, rng); cur = count_sat(F, M, full); T = 3.0
    for it in range(steps):
        G = [list(c) for c in F]
        i, j = rng.sample(range(len(G)), 2); a, b = rng.randrange(3), rng.randrange(3)
        if (G[i][a] > 0) != (G[j][b] > 0): continue
        G[i][a], G[j][b] = G[j][b], G[i][a]
        G = [tuple(c) for c in G]
        if not valid(G): continue
        new = count_sat(G, M, full)
        if new <= cur or rng.random() < math.exp((cur - new) / T):
            F, cur = G, new
        T = max(0.05, T * 0.999)
        if cur == 0: return F, it
    return None, steps


def search_main(seed=1):
    """Part S: annealing search for UNSAT/MU strict 2P2N formulas at n=9,12,15 (no nonexistence claim)."""
    rng = random.Random(seed); out = {}
    for n, restarts, steps in [(9, 400, 6000), (12, 200, 12000), (15, 60, 20000)]:
        M, full = lit_masks(n); found = []; t = time.time()
        for r in range(restarts):
            F, it = anneal(n, rng, steps, M, full)
            if F is None: continue
            nec = [sat_drop(F, i) for i in range(len(F))]
            raw = ('p cnf %d %d\n' % (n, len(F)) + ''.join(' '.join(map(str, c)) + ' 0\n' for c in F)).encode()
            found.append(dict(restart=r, steps=it, necessary=sum(nec), m=len(F), MU=all(nec),
                              sha256=hashlib.sha256(raw).hexdigest(), clauses=F))
        out[n] = dict(restarts=restarts, steps_per_restart=steps, unsat_found=len(found),
                      mu_found=sum(f['MU'] for f in found), first=found[0] if found else None,
                      seconds=round(time.time() - t, 1))
    return out

def filler_check():
    """Part E: in the pinned lift, the 15M taut-filler clauses (indices M..16M-1) are all redundant."""
    rng = random.Random(77); res = []
    while len(res) < 3:
        n = rng.randint(4, 6); m = rng.randint(5*n, 7*n)
        F = rand_mu(rng, n, m, 3)
        if len(F) > 14 or len(set(tuple(sorted(c)) for c in F)) != len(F): continue
        H, section, info = ME.lift(F); M = info['m'] // 34
        fill = range(M, M + 15*M); nec = necessary(H)
        assert all(section[abs(l)][0] == 'c' or i < M for i in fill for l in H[i][1:])
        res.append(dict(M=M, filler_clauses=15*M, fillers_all_redundant=all(not nec[i] for i in fill),
                        redundant_total=sum(not x for x in nec)))
    return res

def main():
    t0 = time.time(); R = {}
    # ---------- A. tiny counterexample ----------
    F = [(1, 2), (-1, 2), (-2,)]          # x=1, y=2
    A = dict(source=F, source_MU=is_mu(F))
    G = cycle_split(F, 1)                  # copies 3 (pos occ), 4 (neg occ); cycle 3->4->3
    A['cycle_target'] = G; A['cycle_target_UNSAT'] = not sat(G)
    A['cycle_target_necessary'] = necessary(G); A['cycle_target_MU'] = is_mu(G)
    H = gl1(gl1(F, 1, [0]), -1, [1])
    A['gl1_target'] = H; A['gl1_target_MU'] = is_mu(H)
    R['A_tiny'] = A
    # ---------- B. randomized MU-preservation tests ----------
    rng = random.Random(20261130)
    B = dict(sources=0, cycle_tests=0, cycle_MU_kept=0, cycle_fail_var_1P1N=0, cycle_1P1N_tests=0,
             gl1_tests=0, gl1_MU_kept=0, dbl_tests=0, dbl_MU_kept=0, chain_tests=0, chain_MU_kept=0,
             cycle_best_order_tests=0, cycle_best_order_MU_kept=0)
    for trial in range(120):
        n = rng.randint(4, 7); m = rng.randint(4*n, 6*n)
        F = rand_mu(rng, n, m, 3 if trial % 3 else 2 + (trial % 2))
        assert is_mu(F); B['sources'] += 1
        xs = sorted({abs(l) for c in F for l in c})
        x = rng.choice(xs)
        G = cycle_split(F, x); ok = is_mu(G)
        B['cycle_tests'] += 1; B['cycle_MU_kept'] += ok
        occ = occurrences(F, x); npos = sum(F[ci][li] > 0 for ci, li in occ)
        if npos == 1 and len(occ) == 2:
            B['cycle_1P1N_tests'] += 1; B['cycle_fail_var_1P1N'] += (not ok)
        # exhaustive over cyclic orders for small occurrence counts
        if len(occ) <= 5:
            anyok = False
            for perm in itertools.permutations(range(1, len(occ))):
                if is_mu(cycle_split(F, x, (0,) + perm)): anyok = True; break
            B['cycle_best_order_tests'] += 1; B['cycle_best_order_MU_kept'] += anyok
        # GL1 with random literal and random nonempty subset of its occurrences
        lit = rng.choice([l for c in F for l in c])
        S = [ci for ci, c in enumerate(F) if lit in c]
        S = rng.sample(S, rng.randint(1, len(S)))
        H = gl1(F, lit, S); assert not sat(H)
        B['gl1_tests'] += 1; B['gl1_MU_kept'] += is_mu(H)
        T = set(rng.sample(range(len(F)), rng.randint(1, min(3, len(F)))))
        D = shared_double(F, T); B['dbl_tests'] += 1; B['dbl_MU_kept'] += is_mu(D)
        wide = [i for i, c in enumerate(F) if len(c) >= 2]
        ci = rng.choice(wide); cut = rng.randint(1, len(F[ci]) - 1)
        C = chain_split(F, ci, cut); B['chain_tests'] += 1; B['chain_MU_kept'] += is_mu(C)
    R['B_random'] = B
    # ---------- C. RLB-089 cyclic criticalization replay ----------
    C = dict(tests=0, sat_equiv=0, unsat_sources=0, unsat_target_MU=0, unsat_sources_nonMU=0,
             count_formula_ok=0)
    for trial in range(80):
        n = rng.randint(4, 8); m = rng.randint(3*n, 6*n)
        F = [tuple(v * rng.choice((1, -1)) for v in rng.sample(range(1, n+1), 3)) for _ in range(m)]
        G = cyclic_crit(F); C['tests'] += 1
        s1, s2 = sat(F), sat(G); C['sat_equiv'] += (s1 == s2)
        L = sum(len(c) for c in F)
        C['count_formula_ok'] += (len(G) == m + L + 1 and sum(len(c) for c in G) == 2*m + 4*L)
        if not s1:
            C['unsat_sources'] += 1; C['unsat_sources_nonMU'] += (not is_mu(F))
            C['unsat_target_MU'] += is_mu(G)
    R['C_rlb089_replay'] = C
    # ---------- D. Monotone Exact-22 balanced lift vs MU ----------
    D = dict()
    seed = ME.seed(); D['bks_seed_n_m'] = (nvars(seed), len(seed))
    D['bks_seed_UNSAT'] = not sat(seed)
    nec = necessary(seed); D['bks_seed_necessary_count'] = sum(nec)
    D['bks_seed_MU'] = (not sat(seed)) and all(nec)
    core = mu_core(seed); D['bks_seed_MU_core_size'] = len(core)
    cnt = Counter(l for c in core for l in c)
    D['bks_seed_core_literal_counts'] = sorted(Counter(cnt.values()).items())
    # MU sources that satisfy the lift's input convention (proper exact width 3, distinct clauses)
    lifts = []
    rng2 = random.Random(77)
    tries = 0
    while len(lifts) < 6 and tries < 4000:
        tries += 1
        n = rng2.randint(4, 6); m = rng2.randint(5*n, 7*n)
        F = rand_mu(rng2, n, m, 3)
        if len(F) > 14 or len(set(tuple(sorted(c)) for c in F)) != len(F): continue
        H, section, info = ME.lift(F)
        nec = necessary(H)
        unnecessary_kinds = Counter()
        for i, ok in enumerate(nec):
            if not ok:
                kinds = tuple(sorted({section[abs(l)][0] for l in H[i]}))
                unnecessary_kinds[''.join(kinds)] += 1
        lifts.append(dict(source_m=len(F), source_n=nvars(F), source_MU=is_mu(F), target_n=info['n'],
                          target_m=info['m'], target_UNSAT=not sat(H), target_necessary=sum(nec),
                          target_MU=all(nec) and not sat(H), unnecessary_by_varkinds=dict(unnecessary_kinds),
                          target_sha256=info['sha256']))
    D['lift_on_MU_sources'] = lifts
    R['D_me22_lift'] = D
    R['E_filler_check'] = filler_check()
    R['seconds'] = round(time.time() - t0, 2)
    print(json.dumps(R, indent=1, default=str))

if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'search':
        print(json.dumps(search_main(int(sys.argv[2]) if len(sys.argv) > 2 else 1), indent=1, default=str))
    else:
        main()
