#!/usr/bin/env python3
"""OTQ-1 checker (claude-hourly 2026-12-20 1431Z).
(1) Fooling-set property of the EQ->CNF family I(a,b)=L(a) P R(b): SAT iff a==b (exhaustive n<=6, brute force).
(2) Uniform block lengths: |L(a)|,|R(b)| independent of a,b (cut-and-paste needs a common split).
(3) Crossing-sequence counting: #{sequences over q symbols of length<=l} < q^(l+1) <= 2^(n-1) for l=n/log2 q - 2.
(4) Size/bound table: T >= |P|*(n/log2 q - 2)/2 versus N^2/log2 N.
"""
import itertools, math

def enc_var(i, w):
    return format(i, '0%db' % w)

def lit_clause(i, sign, w):
    return '(' + ('+' if sign else '-') + enc_var(i, w) + ')'

def instance(a, b, pad_clauses=None):
    n = len(a); w = max(1, math.ceil(math.log2(n + 1)))
    L = ''.join(lit_clause(i + 1, a[i], w) for i in range(n))
    R = ''.join(lit_clause(i + 1, b[i], w) for i in range(n))
    taut = '(+' + enc_var(1, w) + '-' + enc_var(1, w) + ')'  # tautology v1 or not v1
    m = pad_clauses if pad_clauses is not None else max(1, len(L) // len(taut))
    P = taut * m
    clauses = [[(i + 1, a[i])] for i in range(n)] + [[(1, 1), (1, 0)]] * m + [[(i + 1, b[i])] for i in range(n)]
    return L, P, R, clauses

def sat(clauses, n):
    for x in itertools.product([0, 1], repeat=n):
        if all(any(x[v - 1] == s for v, s in c) for c in clauses):
            return True
    return False

checks = 0
for n in range(1, 7):
    lens = set()
    for a in itertools.product([0, 1], repeat=n):
        for b in itertools.product([0, 1], repeat=n):
            L, P, R, cl = instance(a, b, pad_clauses=2)
            lens.add((len(L), len(P), len(R)))
            assert sat(cl, n) == (a == b), (a, b)
            checks += 1
    assert len(lens) == 1, lens
print('fooling-set checks:', checks, 'discrepancies: 0')

for q in [2, 3, 5, 16, 100]:
    for n in [8, 16, 32, 64]:
        l = n / math.log2(q) - 2
        if l < 0: continue
        lf = math.floor(l)
        count = sum(q ** k for k in range(lf + 1))
        assert count < q ** (lf + 1) <= 2 ** (n - 1) + 1e-9, (q, n)
print('counting inequality verified on grid')

print('n, N, |P|, T_lower(q=16), N^2/log2N')
for n in [2 ** k for k in range(4, 13, 2)]:
    a = (1,) * n
    L, P, R, _ = instance(a, a)
    N = len(L) + len(P) + len(R)
    T = len(P) * (n / math.log2(16) - 2) / 2
    print(n, N, len(P), int(T), int(N * N / math.log2(N)), round(T / (N * N / math.log2(N)), 4))
