#!/usr/bin/env python3
"""WCB-1 checker (Grok 4.7, 2026-12-05 1149 KST).
(1) Exhaustive gadget semantics: the 6-vertex block G = {v,u1,u2,u3,w,z} with
      (w<u1 OR w<u3), (z>v OR z>u2), (z>v OR z>w), (z<u2 OR z<w)
    has, over ALL assignments in {1..6}^6 (ties allowed), port projection
    exactly  {u1>v OR u2>v OR u3>v};  every pattern with some port above v
    completes inside heights 6.
(2) Reduction 3-CNF phi -> windmill instance W(phi) (one cut vertex v, one
    gadget block per clause, v-clauses (v>p OR v>q) on complementary
    occurrence ports).  For random phi, compare SAT(phi) with numerical
    feasibility of W(phi) at height 6 and at unbounded height (x = #vertices),
    each decided by an independent CNF order encoding solved with PySAT.
"""
import itertools, random, sys
from pysat.solvers import Minisat22
from pysat.formula import IDPool

GADGET = [('w','<','u1','u3'), ('z','>','v','u2'), ('z','>','v','w'), ('z','<','u2','w')]

def holds(cl, val):
    p, d, a, b = cl
    if d == '>': return val[p] > val[a] or val[p] > val[b]
    return val[p] < val[a] or val[p] < val[b]

def check_gadget():
    names = ['v','u1','u2','u3','w','z']
    proj = {}
    for vals in itertools.product(range(1, 7), repeat=6):
        val = dict(zip(names, vals))
        if all(holds(c, val) for c in GADGET):
            key = tuple((val[u] > val['v']) for u in ('u1','u2','u3'))
            proj[key] = proj.get(key, 0) + 1
    allkeys = list(itertools.product([False, True], repeat=3))
    feasible = sorted(k for k in allkeys if k in proj)
    ok = feasible == sorted(k for k in allkeys if any(k))
    print('gadget: feasible above-v port patterns =', feasible)
    print('gadget: projection == OR3(port > v):', ok)
    return ok

def build(phi):
    """phi: list of clauses, each a tuple of 3 nonzero ints (DIMACS literals)."""
    cls = []
    occ = []  # (port name, literal)
    for j, c in enumerate(phi):
        ren = {'v': 'v', 'u1': f'u{j}_1', 'u2': f'u{j}_2', 'u3': f'u{j}_3', 'w': f'w{j}', 'z': f'z{j}'}
        for p, d, a, b in GADGET:
            cls.append((ren[p], d, ren[a], ren[b]))
        for i, lit in enumerate(c):
            occ.append((ren[f'u{i+1}'], lit))
    for (p, lp), (q, lq) in itertools.combinations(occ, 2):
        if lp == -lq:
            cls.append(('v', '>', p, q))
    verts = sorted({x for c in cls for x in (c[0], c[2], c[3])} | {o[0] for o in occ})
    return verts, cls

def numeric_feasible(verts, cls, h):
    pool = IDPool(); S = Minisat22()
    ge = lambda x, k: pool.id(('ge', x, k))  # val(x) >= k, k = 2..h
    for x in verts:
        for k in range(2, h):
            S.add_clause([-ge(x, k + 1), ge(x, k)])
    def GE(x, k):  # returns literal or True/False
        if k <= 1: return True
        if k > h: return False
        return ge(x, k)
    def gt(a, b):  # aux literal g -> a > b
        g = pool.id(('gt', a, b))
        for k in range(1, h + 1):  # b>=k -> a>=k+1
            lb, la = GE(b, k), GE(a, k + 1)
            cl = [-g]
            if lb is True: pass
            elif lb is False: continue
            else: cl.append(-lb)
            if la is True: continue
            elif la is False: pass
            else: cl.append(la)
            S.add_clause(cl)
        return g
    for p, d, a, b in cls:
        if d == '>': S.add_clause([gt(p, a), gt(p, b)])
        else: S.add_clause([gt(a, p), gt(b, p)])
    r = S.solve(); S.delete(); return r

def cnf_sat(phi):
    S = Minisat22(bootstrap_with=[list(c) for c in phi]); r = S.solve(); S.delete(); return r

def rand_phi(n, m, rng):
    phi = []
    while len(phi) < m:
        vs = rng.sample(range(1, n + 1), 3)
        phi.append(tuple(v if rng.random() < 0.5 else -v for v in vs))
    return phi

def main():
    ok = check_gadget()
    rng = random.Random(2026120511)
    stats = {'sat': 0, 'unsat': 0, 'mismatch6': 0, 'mismatchU': 0}
    maxV = 0
    for t in range(300):
        n = rng.randint(4, 10); m = max(1, round(rng.uniform(1.0, 7.0) * n))
        phi = rand_phi(n, m, rng)
        s = cnf_sat(phi)
        verts, cls = build(phi); maxV = max(maxV, len(verts))
        f6 = numeric_feasible(verts, cls, 6)
        fU = numeric_feasible(verts, cls, len(verts))
        stats['sat' if s else 'unsat'] += 1
        stats['mismatch6'] += (f6 != s); stats['mismatchU'] += (fU != s)
    # hand-made UNSAT: all 8 sign patterns on 3 variables
    phi = [tuple(s * v for s, v in zip(sg, (1, 2, 3))) for sg in itertools.product([1, -1], repeat=3)]
    verts, cls = build(phi)
    full8 = (cnf_sat(phi), numeric_feasible(verts, cls, 6), numeric_feasible(verts, cls, len(verts)))
    print('random instances:', stats, 'max vertices', maxV)
    print('all-8-clauses UNSAT control (phi, h=6, unbounded):', full8)
    print('ALL OK' if ok and stats['mismatch6'] == 0 and stats['mismatchU'] == 0 and full8 == (False, False, False) else 'FAILURE')

if __name__ == '__main__':
    main()
