#!/usr/bin/env python3
"""Independent replay (collab run): evaluate eps(x) = #clauses with an even number
of true literals, directly from DIMACS literals (no GF(2) matrix), and also via the
GF(2) form wt(Ax+c) to cross-check the identity. Also the exact first-moment check.
Usage: python3 -I replay_eps.py RANDOM-3CNF-40.cnf 1087955037667
"""
import sys, hashlib, json
from fractions import Fraction
from math import comb

path, xbits = sys.argv[1], int(sys.argv[2])
raw = open(path, 'rb').read()
clauses, n, m = [], None, None
for line in raw.decode().splitlines():
    t = line.split()
    if not t or t[0] in ('c', '%'):
        continue
    if t[0] == 'p':
        n, m = int(t[2]), int(t[3]); continue
    lits = [int(v) for v in t if v != '0']
    clauses.append(lits)
assert len(clauses) == m and all(len(c) == 3 and len({abs(l) for l in c}) == 3 for c in clauses)
val = lambda v: (xbits >> (v - 1)) & 1
tcount = [sum(1 for l in c if (val(abs(l)) == 1) == (l > 0)) for c in clauses]
eps_direct = sum(1 for t in tcount if t % 2 == 0)
# GF(2) form: (Ax+c)_j = sum x + 1 + negparity
eps_lin = sum((sum(val(abs(l)) for l in c) + 1 + sum(l < 0 for l in c)) & 1 for c in clauses)
hist = {k: tcount.count(k) for k in range(4)}
# first moment under uniform c: E#{x: eps<=r} = 2^n * sum_{i<=r} C(m,i) / 2^m (exact, since Ax+c uniform for each x)
def E(r):
    return Fraction(2**n * sum(comb(m, i) for i in range(r + 1)), 2**m)
fm = {r: float(E(r)) for r in range(40, 50)}
rstar = min(r for r in range(m + 1) if E(r) >= 1)
out = dict(file_sha256=hashlib.sha256(raw).hexdigest(), n=n, m=m, x=xbits,
           eps_direct=eps_direct, eps_gf2=eps_lin, true_literal_histogram=hist,
           satisfies_F=all(t > 0 for t in tcount),
           first_moment_E_le_r=fm, smallest_r_with_E_ge_1=rstar,
           E44_lt_1=E(44) < 1, E45_ge_1=E(45) >= 1)
print(json.dumps(out, indent=1))
