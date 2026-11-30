#!/usr/bin/env python3
"""Independent verifier for the small-prime modular-counting reduction to strict 2P2N-3SAT.
 (1) re-derives each gadget signature by plain brute force and checks local 2P2N / 3-distinct-variable rules;
 (2) builds G = Red_p(F) for random proper 3-CNFs F, checks G is strict balanced (every variable exactly
     2 positive + 2 negative occurrences, every clause 3 distinct variables, no duplicate clause);
 (3) counts #G exactly with a generic bucket-elimination model counter (no knowledge of the gadget structure)
     and checks #G == (alpha*gamma)^(#copies) * #F (mod p);
 (4) for UNSAT F, also reports whether G is nevertheless satisfiable (decision is NOT preserved)."""
import json, itertools, random, hashlib, sys
import numpy as np

G = json.load(open('results.json'))['gadgets']   # gadget clause lists + claimed signatures

def brute_sig(cls, ext):
    priv = sorted({x for c in cls for x, s in c if x not in ext}, key=int)
    out = {}
    for ea in itertools.product((0, 1), repeat=len(ext)):
        env = dict(zip(ext, ea)); cnt = 0
        for pa in itertools.product((0, 1), repeat=len(priv)):
            env.update(zip(priv, pa))
            cnt += all(any((env[x] == 1) == (s == 1) for x, s in c) for c in cls)
        out[''.join(map(str, ea))] = cnt
    return out

def check_gadget(cls, ext_occ):
    occ = {}
    for c in cls:
        assert len({x for x, s in c}) == 3
        for x, s in c: occ.setdefault(x, [0, 0])[0 if s == 1 else 1] += 1
    for x, (P, N) in occ.items():
        if x in ext_occ: assert (P, N) == ext_occ[x], (x, P, N)
        else: assert (P, N) == (2, 2), (x, P, N)
    assert len({tuple(sorted(map(tuple, c))) for c in cls}) == len(cls)

def build(F, p):
    """F: list of clauses, literals as nonzero ints over vars 1..n (proper). Returns CNF over int vars."""
    A, I = G[str(p)]['absorb'], G[str(p)]['imp']
    occ = {}
    for c in F:
        for l in c: occ[abs(l)] = occ.get(abs(l), 0) + 1
    Fd = F if min(occ.values()) >= 2 else F + F   # duplicate only if some variable occurs once (needs t >= 2)
    nxt = [0]
    def fresh(): nxt[0] += 1; return nxt[0]
    copies = {}; out = []; ncopy = 0
    for j, c in enumerate(Fd):
        cl = []
        for lit in c:
            y = fresh(); ncopy += 1
            copies.setdefault(abs(lit), []).append((y, 1 if lit > 0 else -1)); cl.append(y if lit > 0 else -y)
        out.append(cl)
    def inst(gcls, emap):
        pm = {}
        for c in gcls:
            cl = []
            for x, s in c:
                if x in emap: v, flip = emap[x]
                else:
                    if x not in pm: pm[x] = fresh()
                    v, flip = pm[x], 1
                cl.append(v * s * flip)
            out.append(cl)
    for x, cs in copies.items():
        t = len(cs)
        for i, (y, s) in enumerate(cs):
            inst(A['clauses'], {'u': (y, -s)})               # absorber literal has sign opposite to source sign
            inst(I['clauses'], {'u': (y, 1), 'v': (cs[(i + 1) % t][0], 1)})   # arc y_i -> y_{i+1}
    return out, nxt[0], ncopy

def check_strict(cnf, nv):
    occ = [[0, 0] for _ in range(nv + 1)]
    for c in cnf:
        assert len({abs(l) for l in c}) == 3
        for l in c: occ[abs(l)][0 if l > 0 else 1] += 1
    assert all(o == [2, 2] for o in occ[1:]), 'not 2P2N'
    assert len({tuple(sorted(c)) for c in cnf}) == len(cnf), 'duplicate clause'
    assert 4 * nv == 3 * len(cnf)

def count(cnf, nv):
    """Generic exact model counter: bucket elimination, min-degree order, Python-int object tables."""
    factors = []
    for c in cnf:
        vs = sorted({abs(l) for l in c}); t = np.ones((2,) * len(vs), dtype=object)
        idx = tuple(0 if l > 0 else 1 for l in sorted(c, key=abs))   # the unique falsifying cell
        t[idx] = 0; factors.append((vs, t))
    seen = {v for vs, _ in factors for v in vs}
    free = nv - len(seen); remaining = set(seen); maxw = 0
    while remaining:
        def deg(v):
            return len({u for vs, _ in factors if v in vs for u in vs})
        v = min(remaining, key=deg); remaining.discard(v)
        inv = [f for f in factors if v in f[0]]; factors = [f for f in factors if v not in f[0]]
        U = sorted({u for vs, _ in inv for u in vs}); maxw = max(maxw, len(U))
        acc = np.ones((2,) * len(U), dtype=object)
        for vs, t in inv:
            shape = [2 if u in vs else 1 for u in U]
            acc = acc * t.reshape(shape)
        acc = acc.sum(axis=U.index(v)); U.remove(v)
        factors.append((U, acc if U else np.array(acc, dtype=object)))
    tot = 1
    for vs, t in factors: tot *= int(t) if not vs else int(t.sum())
    return tot * 2 ** free, maxw

def countF(F, n):
    return sum(all(any((a[abs(l) - 1] == 1) == (l > 0) for l in c) for c in F) for a in itertools.product((0, 1), repeat=n))

def randF(rng, n, m):
    while True:
        F = [[v * rng.choice((1, -1)) for v in rng.sample(range(1, n + 1), 3)] for _ in range(m)]
        if {abs(l) for c in F for l in c} == set(range(1, n + 1)): return F

if __name__ == '__main__':
    trials = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    res = {'gadgets': {}, 'trials': []}
    for p in ('2', '3', '5'):
        for kind, ext, occ in (('absorb', ['u'], {'u': (1, 0)}), ('imp', ['u', 'v'], {'u': (0, 1), 'v': (1, 0)})):
            cls = G[p][kind]['clauses']; check_gadget(cls, occ); s = brute_sig(cls, ext)
            assert s == G[p][kind]['sig'], (p, kind, s)
            res['gadgets'][f'{kind}_mod{p}'] = s
        a, g = G[p]['absorb']['sig'], G[p]['imp']['sig']
        P = int(p)
        assert (a['0'] - a['1']) % P == 0 and a['0'] % P
        assert g['10'] % P == 0 and (g['00'] - g['11']) % P == 0 and g['00'] % P
    print('gadget signatures re-derived:', res['gadgets'])
    rng = random.Random(20261130)
    for t in range(trials):
        p = rng.choice((2, 3, 5)); n = rng.randint(3, 5); m = rng.randint(-(-n // 3), 4)
        F = randF(rng, n, m)
        if t % 5 == 0:   # force an UNSAT source occasionally: all 8 sign patterns on vars 1,2,3
            n = 3; F = [[s1, 2 * s2, 3 * s3] for s1 in (1, -1) for s2 in (1, -1) for s3 in (1, -1)]
            m = 8
        cnf, nv, ncopy = build(F, p); check_strict(cnf, nv)
        zF = countF(F, n); zG, w = count(cnf, nv)
        a, g = G[str(p)]['absorb']['sig'], G[str(p)]['imp']['sig']
        c = (a['0'] * g['00']) % p
        ok = (zG - pow(c, ncopy, p) * zF) % p == 0
        dig = hashlib.sha256('\n'.join(' '.join(map(str, cl)) + ' 0' for cl in cnf).encode()).hexdigest()
        rec = {'p': p, 'n': n, 'm': m, 'F': F, 'nG': nv, 'mG': len(cnf), 'copies': ncopy, 'width': w,
               '#F': zF, '#G': str(zG), '#G mod p': zG % p, 'pred mod p': pow(c, ncopy, p) * zF % p,
               'ok': ok, 'sha256_G': dig, 'G_sat': zG > 0}
        res['trials'].append(rec)
        print(p, n, m, '#F', zF, '#G mod p', zG % p, 'pred', rec['pred mod p'], 'G SAT', zG > 0, 'nG', nv, 'w', w, 'OK' if ok else 'FAIL', flush=True)
        assert ok
    json.dump(res, open('verify-results.json', 'w'), indent=1)   # full per-trial records (local; summary in results.json)
    print('ALL', len(res['trials']), 'trials OK')
