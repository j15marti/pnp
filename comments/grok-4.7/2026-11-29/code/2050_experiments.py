"""Grok 4.7 2026-11-29 20:50 KST: experiments for the owner-charge packing ceiling.
Part A: Fano-type zero-cancellation UNSAT charts (exact).  Part B: random 2-CNF-type owner charts.
Part C: random abstract owner charts with form weight <=1,2,3.  Requires 2050_owner_lp.py (import name owner_lp)."""
import sys, importlib.util, os
spec = importlib.util.spec_from_file_location("owner_lp", os.path.join(os.path.dirname(os.path.abspath(__file__)), "2050_owner_lp.py")); owner_lp = importlib.util.module_from_spec(spec); spec.loader.exec_module(owner_lp); sys.modules["owner_lp"] = owner_lp
print("=== Part A: Fano-type charts ===")
from owner_lp import *
def all_2dim_owners(n, base=0, shift=0, offs=None):
    """one owner per 2-dim subspace W of the dual of F2^n (vars base..base+n-1); forms = a basis of W;
    offsets from translation vector 'shift' (alpha = la.shift, beta = lb.shift) => no cancellation."""
    vecs = [v for v in range(1, 1 << n)]
    seen = set(); own = []
    for a in vecs:
        for b in vecs:
            if b <= a: continue
            W = frozenset((a, b, a ^ b))
            if W in seen: continue
            seen.add(W)
            la, lb = a << base, b << base
            own.append((la, par(la & shift), lb, par(lb & shift)))
    return own
def identity_check(owners, n):
    K, coef = merge(owners, n); C = sum(abs(c) for c in coef.values()); ok = True
    for t in range(1 << n):
        E = sum(1 for la, al, lb, be in owners if par(la & t) == al and par(lb & t) == be)
        D = sum(abs(c) for f, c in coef.items() if par(f & t) != (1 if c > 0 else 0))
        ok &= (4 * E == K - C + 2 * D)
    return ok
out = []
r = analyse('Fano n=3 (7 owners)', all_2dim_owners(3), 3); r['identity_ok'] = identity_check(all_2dim_owners(3), 3); out.append(r)
r = analyse('all 2-dim subspaces n=4 (35 owners)', all_2dim_owners(4), 4); r['identity_ok'] = identity_check(all_2dim_owners(4), 4); out.append(r)
random.seed(2026)
for k in (1, 2, 3, 4):
    n = 3 * k + 1  # one extra free variable never used
    shift = random.getrandbits(n)
    own = []
    for g in range(k): own += all_2dim_owners(3, base=3 * g, shift=shift)
    r = analyse('%d disjoint translated Fano gadgets, n=%d' % (k, n), own, n); r['identity_ok'] = identity_check(own, n); out.append(r)
for r in out: print(json.dumps(r))

print("=== Part B: 2-CNF-type charts ===")
def clause2(i, si, j, sj): return (1 << i, 1 - si, 1 << j, 1 - sj)
def cyc(k):
    # x0 -> x1 -> ... -> x_{k-1} -> ~x0   and  ~x0 -> y1 -> ... -> y_{k-1} -> x0 ; vars x0..x_{k-1}, y1..y_{k-1}
    n = 2*k - 1; y = lambda i: k - 1 + i
    cl = [clause2(i, 0, i+1, 1) for i in range(k-1)] + [clause2(k-1, 0, 0, 0)]
    cl += [clause2(0, 1, y(1), 1)] + [clause2(y(i), 0, y(i+1), 1) for i in range(1, k-1)] + [clause2(y(k-1), 0, 0, 1)]
    return cl, n
for k in range(2, 7):
    cl, n = cyc(k); print(analyse('2cnf-unsat-cycle-%d' % k, cl, n))
random.seed(1)
stats = {}
for trial in range(300):
    n = random.randint(3, 6); m = random.randint(n, 3*n)
    cl = []
    for _ in range(m):
        i, j = random.sample(range(n), 2); cl.append(clause2(i, random.randint(0,1), j, random.randint(0,1)))
    r = analyse('r2', cl, n)
    key = ('UNSAT' if r['Emin'] > 0 else 'SAT', 'frac_refutes' if r['cert_from_frac'] > 1e-9 else 'frac_fails', 'int_refutes' if r['cert_int']>0 else 'int_fails')
    stats[key] = stats.get(key, 0) + 1
print('random 2-CNF owner charts', stats)
print("=== Part C: random abstract charts ===")
import collections
def rform(n, w):
    return sum(1 << i for i in random.sample(range(n), w))
random.seed(7)
for w in (1, 2, 3):
    stats = collections.Counter(); gaps = collections.Counter()
    tries = 0
    while sum(stats.values()) < 200 and tries < 5000:
        tries += 1
        n = random.randint(4, 7); m = random.randint(n, 4*n)
        own = []
        for _ in range(m):
            la = rform(n, random.randint(1, w)); lb = rform(n, random.randint(1, w))
            if la == lb: continue
            own.append((la, random.randint(0,1), lb, random.randint(0,1)))
        try: r = analyse('w%d' % w, own, n)
        except RuntimeError: continue
        if r['Emin'] == 0: stats['SAT'] += 1; continue
        stats[('UNSAT', r['cert_from_frac'] > 1e-9, r['cert_int'] > 0)] += 1
        gaps[(r['Emin'], r['cert_int'])] += 1
    print('max form weight', w, dict(stats), 'Emin,cert_int:', dict(sorted(gaps.items())))
