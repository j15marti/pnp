#!/usr/bin/env python3
"""BOT-2a checker (claude-hourly 2026-12-21 20:31Z). Exact.
P1 (key step, independent of parents): for h=(0,0,0) and every f foreign to h (f!=h, f∩h nonempty),
   no Boolean phi has y_h = phi(y_f, x_h) on all unique-perfect-matching tensors M and M∪{t}
   (y = indicator of the unique perfect matching).  Hence an output reading a foreign y_f cannot
   read x_h as its partner, so h cannot be a B2 triple (x_h read only by y_h).  n = 3, 4.
P2 also checks phi(x_f, x_h) (x-signal variant) for completeness.
P3: recurrence I(n)/n^3 at n=400 with b_n = b1 + min(b2, n^3/2), for b1 = beta1*n^3.
"""
import itertools, sys
from fractions import Fraction as Fr
fails = 0
def perms(n): return list(itertools.permutations(range(n)))
for n in (3, 4):
    P = perms(n)
    Ms = [frozenset((i, a[i], b[i]) for i in range(n)) for a in P for b in P]
    T = list(itertools.product(range(n), repeat=3))
    # unique-PM tensors: M itself and M ∪ {t}, t not in M (uniqueness fact, GDZ-1 §4)
    h = (0, 0, 0)
    foreign = [f for f in T if f != h and any(f[i] == h[i] for i in range(3))]
    for kind in ("y", "x"):
        bad = 0
        for f in foreign:
            table = {}; ok = True
            for M in Ms:
                for t in [None] + [t for t in T if t not in M]:
                    X = M | {t} if t else M
                    sf = (f in M) if kind == "y" else (f in X)
                    key = (sf, h in X); val = h in M
                    if table.setdefault(key, val) != val: ok = False; break
                if not ok: break
            if ok: bad += 1; print(f"P{1 if kind=='y' else 2} FAIL n={n} f={f} consistent phi", table)
        fails += bad
        print(f"P{1 if kind=='y' else 2} n={n}: {len(foreign)} foreign f, consistent phi(s_f,x_h) found: {bad}")
for beta1 in [Fr(0), Fr(1,4), Fr(1,2), Fr(1)]:
    I = Fr(0); nm = 400
    for n in range(4, nm + 1):
        A = 4*n*n - 11*n + 7; B = 3*n*n - 7*n + 3
        bn = min(beta1*n**3 + Fr(n**3, 2), n**3 - n*n)
        I += ((n**3 - n*n - bn)*A + bn*B) / (2*n**3)
    beta = min(beta1 + Fr(1, 2), Fr(1))
    print(f"P3 beta1={beta1}: I/n^3(n={nm})={float(I/nm**3):.4f} limit (4-beta)/6={float((4-beta)/6):.4f}")
print("TOTAL FAILURES:", fails); sys.exit(1 if fails else 0)
