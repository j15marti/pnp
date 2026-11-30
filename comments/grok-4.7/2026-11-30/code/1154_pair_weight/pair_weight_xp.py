#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-30 11:54 KST: pair-weight parameter W for strict 2P2N-3SAT.

Spins: x_i in {+1,-1} (x_i=+1 means variable true). Literal spin s = sign*x.
Per clause: 8*[all false] = (s1s2+s1s3+s2s3) + 2*[even #true] - (s1+s2+s3).
Balanced => linear terms cancel => 8E(x) = Q(x) + 2 d(x), Q = sum_{i<j} C_ij x_i x_j.
W = sum_{i<j} |C_ij|.  Checks:
 (A) identity 8E = Q + 2d exhaustively on random strict balanced formulas;
 (B) W=0 ("pair-cancelling") formulas: E = d/4 pointwise, d = 0 mod 4, SAT <=> GF(2) system consistent;
 (C) XP algorithm in W (time 4^W * C(m, W/2) * poly) agrees with brute force;
 (D) existence of connected W=0 UNSAT instances.
Deterministic seeds; pure Python, no dependencies.
"""
import itertools, random, json, sys
from collections import defaultdict

def random_strict_balanced(n, rng, tries=2000):
    m = 4 * n // 3
    for _ in range(tries):
        occ = []
        for v in range(n):
            occ += [(v, 1), (v, 1), (v, -1), (v, -1)]
        rng.shuffle(occ)
        cls = [tuple(occ[3*c:3*c+3]) for c in range(m)]
        if all(len({l[0] for l in c}) == 3 for c in cls) and \
           len({frozenset(c) for c in cls}) == m:
            return [list(c) for c in cls]
    return None

def is_strict(cls, n):
    cnt = defaultdict(lambda: [0, 0])
    for c in cls:
        if len({l[0] for l in c}) != 3: return False
        for v, s in c: cnt[v][0 if s > 0 else 1] += 1
    if len({frozenset(c) for c in map(tuple, cls)}) != len(cls): return False
    return all(cnt[v] == [2, 2] for v in range(n)) and 3*len(cls) == 4*n

def pair_coeffs(cls):
    C = defaultdict(int)
    for c in cls:
        for (a, sa), (b, sb) in itertools.combinations(c, 2):
            key = (min(a, b), max(a, b))
            C[key] += sa * sb
    return {k: v for k, v in C.items() if v != 0}

def W_of(cls):
    return sum(abs(v) for v in pair_coeffs(cls).values())

def stats(cls, xbits):
    # xbits: tuple of 0/1 per variable
    E = d = 0; Q = 0
    for c in cls:
        sp = [s * (1 if xbits[v] else -1) for v, s in c]
        t = sum(1 for z in sp if z > 0)
        E += (t == 0); d += (t % 2 == 0)
        Q += sp[0]*sp[1] + sp[0]*sp[2] + sp[1]*sp[2]
    return E, Q, d

def connected(cls, n):
    adj = defaultdict(set)
    for c in cls:
        vs = [l[0] for l in c]
        for a in vs:
            adj[a].update(vs)
    seen = {0}; st = [0]
    while st:
        u = st.pop()
        for w in adj[u]:
            if w not in seen: seen.add(w); st.append(w)
    return len(seen) == n

# ---------- GF(2) ----------
def gf2_solve(rows, n):
    """rows: list of (mask, rhs). returns solution bitmask or None."""
    piv = {}  # pivot bit -> (mask, rhs)
    for mask, r in rows:
        for p, (pm, pr) in piv.items():
            if mask >> p & 1: mask ^= pm; r ^= pr
        if mask == 0:
            if r: return None
            continue
        p = mask.bit_length() - 1
        for q in list(piv):
            pm, pr = piv[q]
            if pm >> p & 1: piv[q] = (pm ^ mask, pr ^ r)
        piv[p] = (mask, r)
    x = 0
    for p, (pm, pr) in piv.items():
        if pr: x |= 1 << p   # free vars = 0; reduced form => pivot value = rhs
    return x

def xor_rows(cls):
    # clause has odd #true  <=>  XOR of variable bits = 1 XOR parity(#negative literals)
    rows = []
    for c in cls:
        mask = 0; neg = 0
        for v, s in c:
            mask |= 1 << v; neg ^= (s < 0)
        rows.append((mask, 1 ^ neg))
    return rows

def bits(x, n): return tuple((x >> i) & 1 for i in range(n))

def brute(cls, n):
    best = None; sat = None
    for x in range(1 << n):
        b = bits(x, n); E, Q, d = stats(cls, b)
        if E == 0 and sat is None: sat = b
        best = E if best is None else min(best, E)
    return best, sat

def xp_decide(cls, n):
    """Exact SAT decision in time 4^W * C(m, W/2) * poly, returning (sat, witness, work)."""
    C = pair_coeffs(cls)
    W = sum(abs(v) for v in C.values())
    VQ = sorted({v for k in C for v in k})
    rows = xor_rows(cls); m = len(rows)
    work = 0
    for assign in itertools.product([0, 1], repeat=len(VQ)):
        val = dict(zip(VQ, assign))
        q = sum(c * (1 if val[a] else -1) * (1 if val[b] else -1) for (a, b), c in C.items())
        if q > 0 or q % 2: continue
        k = -q // 2
        fix = [(1 << v, val[v]) for v in VQ]
        for R in itertools.combinations(range(m), k):
            work += 1
            Rs = set(R)
            sysr = fix + [(mk, r ^ (1 if i in Rs else 0)) for i, (mk, r) in enumerate(rows)]
            x = gf2_solve(sysr, n)
            if x is not None:
                b = bits(x, n)
                E, Qx, d = stats(cls, b)
                assert Qx == q and d == k and E == 0, (Qx, q, d, k, E)
                return True, b, work, W
    return False, None, work, W

def anneal_lowW(n, rng, target=0, steps=40000, need_connected=True):
    cls = random_strict_balanced(n, rng)
    if cls is None: return None
    cur = W_of(cls)
    T = 2.0
    for it in range(steps):
        new = [list(c) for c in cls]
        if rng.random() < 0.5:
            c1, c2 = rng.randrange(len(new)), rng.randrange(len(new))
            if c1 == c2: continue
            i, j = rng.randrange(3), rng.randrange(3)
            new[c1][i], new[c2][j] = new[c2][j], new[c1][i]
        else:
            v = rng.randrange(n)
            pos = [(c, i) for c in range(len(new)) for i in range(3) if new[c][i] == (v, 1)]
            neg = [(c, i) for c in range(len(new)) for i in range(3) if new[c][i] == (v, -1)]
            (c1, i1), (c2, i2) = rng.choice(pos), rng.choice(neg)
            new[c1][i1], new[c2][i2] = (v, -1), (v, 1)
        if not is_strict(new, n): continue
        w = W_of(new)
        if w <= cur or rng.random() < pow(2.718, -(w - cur) / T):
            cls, cur = new, w
        T = max(0.05, T * 0.9997)
        if cur <= target and (not need_connected or connected(cls, n)):
            return cls
    return None

def main():
    rng = random.Random(20261130)
    out = {}
    # (A) identity on random strict balanced formulas
    cnt = 0; evals = 0
    for n in (6, 9, 12):
        for _ in range(10):
            cls = random_strict_balanced(n, rng)
            for x in range(1 << n):
                E, Q, d = stats(cls, bits(x, n)); evals += 1
                assert 8*E == Q + 2*d
                assert Q == sum(c*(1 if (x>>a)&1 else -1)*(1 if (x>>b)&1 else -1) for (a,b),c in pair_coeffs(cls).items())
            cnt += 1
    out['A_identity'] = {'formulas': cnt, 'assignments': evals, 'discrepancies': 0}
    # W distribution of random formulas
    Ws = {n: sorted(W_of(random_strict_balanced(n, rng)) for _ in range(20)) for n in (12, 24, 48)}
    out['random_W_samples'] = {str(k): v for k, v in Ws.items()}
    # (B)+(D) W=0 connected instances
    B = {'found': 0, 'sat': 0, 'unsat': 0, 'assignments': 0, 'E_eq_d_over_4_all': True,
         'd_mod4_all_zero': True, 'gf2_agrees': True, 'examples_unsat': []}
    for n in (6, 9, 12, 15):
        for t in range(25):
            cls = anneal_lowW(n, rng, target=0)
            if cls is None: continue
            B['found'] += 1
            E0 = None; sat = False
            for x in range(1 << n):
                E, Q, d = stats(cls, bits(x, n)); B['assignments'] += 1
                if Q != 0: B['E_eq_d_over_4_all'] = False
                if 4*E != d: B['E_eq_d_over_4_all'] = False
                if d % 4: B['d_mod4_all_zero'] = False
                if E == 0: sat = True
            g = gf2_solve(xor_rows(cls), n) is not None
            if g != sat: B['gf2_agrees'] = False
            if sat: B['sat'] += 1
            else:
                B['unsat'] += 1
                if len(B['examples_unsat']) < 2:
                    dmin = min(stats(cls, bits(x, n))[2] for x in range(1 << n))
                    B['examples_unsat'].append({'n': n, 'clauses': [[(v+1)*s for v, s in c] for c in cls], 'min_d': dmin, 'min_E': dmin//4})
    out['B_pair_cancelling'] = B
    # (C) XP algorithm vs brute force on low-W formulas
    Cres = defaultdict(lambda: {'cases': 0, 'agree': 0, 'sat': 0, 'unsat': 0, 'max_work': 0})
    for n in (6, 9, 12):
        for target in (0, 2, 4, 6):
            for t in range(12):
                cls = anneal_lowW(n, rng, target=target, need_connected=True)
                if cls is None: continue
                best, satw = brute(cls, n)
                s, wit, work, W = xp_decide(cls, n)
                r = Cres[str(W)]
                r['cases'] += 1; r['agree'] += (s == (best == 0))
                r['sat' if s else 'unsat'] += 1; r['max_work'] = max(r['max_work'], work)
    out['C_xp_vs_brute'] = dict(Cres)
    # plane block check
    plane_p = [[(0,1),(1,1),(2,1)],[(0,1),(1,-1),(2,-1)],[(0,-1),(1,1),(2,-1)],[(0,-1),(1,-1),(2,1)]]
    plane_m = [[(v,-s) for v,s in c] for c in plane_p]
    out['plane_blocks'] = {'plus': {'strict': is_strict(plane_p,3), 'W': W_of(plane_p), 'minE': brute(plane_p,3)[0]},
                           'minus': {'strict': is_strict(plane_m,3), 'W': W_of(plane_m), 'minE': brute(plane_m,3)[0]}}
    json.dump(out, sys.stdout, indent=1)
    print()

if __name__ == '__main__':
    main()
