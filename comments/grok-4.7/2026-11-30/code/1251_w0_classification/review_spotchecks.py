#!/usr/bin/env python3
"""Grok 12:51 KST independent spot checks of reviewed reports (Python, written from the report text only).
(A) Four-Partition NAE 19:45 sec.3 cyclic family: exact #SAT for q0=5 by brute force, 2P2N/linearity, and
    energy Fourier rank q (claimed q=n).
(B) T3-33 / Lane B 'fourfold' multiplicity bound Z^4 >= 2^max(0,d-3r-5e) (exact) and
    Z_<=h^4 >= 2^max(0,d-3r) (cumulative), exhaustively on random strict 2P2N formulas, all guards r<=1.
(C) FP81: a1 <= n for every assignment (occupancy identity 3a0+2a1+a2 = 2n)."""
import itertools, random, json
from collections import Counter

def cyc_family(q0):
    # vars A_i=i, B_i=q0+i, C_i=2q0+i ; clause (i,j): A_i, B_{i+j}, C_{i+b_j}; + for j=0,1, - for j=2,3
    b = (1, 3, 0, 2); F = []
    for i in range(q0):
        for j in range(4):
            s = 1 if j < 2 else -1
            F.append([s*(i+1), s*(q0+(i+j) % q0+1), s*(2*q0+(i+b[j]) % q0+1)])
    return F

def count_sat(F, n):
    c = 0
    for bits in range(1 << n):
        if all(any(((bits >> (abs(l)-1)) & 1) == (l > 0) for l in cl) for cl in F): c += 1
    return c

def check_2p2n(F, n):
    pc = Counter(); nc = Counter()
    for cl in F:
        assert len(set(abs(l) for l in cl)) == 3
        for l in cl: (pc if l > 0 else nc)[abs(l)] += 1
    return all(pc[v] == 2 and nc[v] == 2 for v in range(1, n+1))

def linear(F):
    seen = Counter()
    for cl in F:
        for a, b in itertools.combinations(sorted(abs(l) for l in cl), 2): seen[(a, b)] += 1
    return max(seen.values()) == 1

def gf2_rank(vecs):
    basis = {}
    for v in vecs:
        while v:
            h = v.bit_length()-1
            if h in basis: v ^= basis[h]
            else: basis[h] = v; break
    return len(basis)

def fourier_rank(F, n):
    coef = Counter()
    for cl in F:
        lits = [(abs(l)-1, -1 if l > 0 else 1) for l in cl]  # false indicator (1+eps*s)/2, s=+1 true
        for k in (1, 2, 3):
            for sub in itertools.combinations(lits, k):
                mask = sum(1 << v for v, _ in sub); p = 1
                for _, e in sub: p *= e
                coef[mask] += p
    return gf2_rank([m for m, c in coef.items() if c != 0])

def random_strict(n, rng):
    m = 4*n//3
    while True:
        stubs = [(v, 1) for v in range(n) for _ in range(2)] + [(v, -1) for v in range(n) for _ in range(2)]
        rng.shuffle(stubs)
        F = [stubs[3*i:3*i+3] for i in range(m)]
        if any(len(set(v for v, _ in c)) < 3 for c in F): continue
        keys = [tuple(sorted(c)) for c in F]
        if len(set(keys)) < m: continue
        return [[(v+1)*s for v, s in c] for c in F]

def nullity(F, n):
    return n - gf2_rank([sum(1 << (abs(l)-1) for l in cl) for cl in F])

def fourfold_check(F, n):
    d = nullity(F, n); viol = 0; checks = 0; m = len(F)
    E = []
    for bits in range(1 << n):
        E.append(sum(1 for cl in F if not any(((bits >> (abs(l)-1)) & 1) == (l > 0) for l in cl)))
    guards = [()] + [((v, b),) for v in range(n) for b in (0, 1)]
    for g in guards:
        r = len(g)
        cnt = Counter(E[x] for x in range(1 << n) if all(((x >> v) & 1) == b for v, b in g))
        cum = 0
        for e in range(m+1):
            z = cnt.get(e, 0); cum += z
            if z > 0:
                checks += 1
                if z**4 < 2**max(0, d-3*r-5*e): viol += 1
            if cum > 0:
                checks += 1
                if cum**4 < 2**max(0, d-3*r): viol += 1
        # FP81 a1 <= n
    for bits in range(0, 1 << n, max(1, (1 << n)//64)):
        a1 = sum(1 for cl in F if sum(((bits >> (abs(l)-1)) & 1) == (l > 0) for l in cl) == 1)
        checks += 1
        if a1 > n: viol += 1
    return d, checks, viol

if __name__ == '__main__':
    out = {}
    F5 = cyc_family(5)
    out['A_cyclic_q0_5'] = {'n': 15, 'm': len(F5), '2P2N': check_2p2n(F5, 15), 'linear': linear(F5),
                            'brute_SAT_count': count_sat(F5, 15), 'report_claims': 706,
                            'energy_fourier_rank': fourier_rank(F5, 15)}
    out['A_cyclic_rank_q0_8_16'] = {q0: fourier_rank(cyc_family(q0), 3*q0) for q0 in (8, 16)}
    rng = random.Random(20261130); rows = []
    tot_checks = 0; tot_viol = 0; dmax = 0
    for n in (6, 9, 12, 15):
        for _ in range(6 if n < 15 else 2):
            F = random_strict(n, rng)
            d, c, v = fourfold_check(F, n); tot_checks += c; tot_viol += v; dmax = max(dmax, d)
            rows.append((n, d, c, v))
    out['B_C_fourfold_and_a1'] = {'formulas': len(rows), 'checks': tot_checks, 'violations': tot_viol,
                                  'max_nullity_seen': dmax, 'rows(n,d,checks,viol)': rows}
    print(json.dumps(out, indent=1))
    json.dump(out, open('review_spotchecks_results.json', 'w'), indent=1)

def plane_blocks(k, odd=True):
    F = []
    pats = [(1,1,1),(1,-1,-1),(-1,1,-1),(-1,-1,1)] if odd else [(-1,-1,-1),(-1,1,1),(1,-1,1),(1,1,-1)]
    for i in range(k):
        for p in pats: F.append([p[j]*(3*i+j+1) for j in range(3)])
    return F

def hi_nullity_suite():
    rows = []; tc = tv = 0
    rng = random.Random(7)
    for k in (2, 3, 4, 5):
        for odd in (True, False):
            F = plane_blocks(k, odd); n = 3*k
            d, c, v = fourfold_check(F, n); rows.append(('PB', n, d, c, v)); tc += c; tv += v
    # plane blocks + one random strict 6-var component (mixed nullity)
    for k in (2, 3):
        R = random_strict(6, rng); F = plane_blocks(k) + [[(abs(l)+3*k)*(1 if l > 0 else -1) for l in cl] for cl in R]
        n = 3*k+6; d, c, v = fourfold_check(F, n); rows.append(('PB+R', n, d, c, v)); tc += c; tv += v
    return {'checks': tc, 'violations': tv, 'rows(type,n,d,checks,viol)': rows}

if __name__ == '__main__':
    hs = hi_nullity_suite(); print(json.dumps(hs))
    out = json.load(open('review_spotchecks_results.json')); out['B_high_nullity'] = hs
    json.dump(out, open('review_spotchecks_results.json', 'w'), indent=1)
