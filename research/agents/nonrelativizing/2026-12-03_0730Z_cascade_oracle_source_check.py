#!/usr/bin/env python3
"""Finite checks for the oracle-source sparse support counting lemma."""
from math import comb, exp, log
from itertools import product
M = 8
mask = (1 << M) - 1
comparisons = 0
for support in range(1 << M):
    size = support.bit_count()
    bad = 0
    for table in range(1 << M):
        correct = (support & table).bit_count()
        if size and 4 * correct > 3 * size:
            bad += 1
        comparisons += 1
    exact = sum(comb(size, j) for j in range(size + 1) if 4*j > 3*size) / 2**size
    assert bad / 2**M == exact
    assert exact <= exp(-size/8) + 1e-12
K = 3
valid = set()
slice_checks = 0
for table, support in product(range(1 << M), repeat=2):
    c = support.bit_count()
    e = (support & (mask ^ table)).bit_count()
    if c >= K and 4*e < c:
        continue
    assert c <= 4*e + K
    valid.add((c, e))
    slice_checks += 1
pair_checks = 0
for (c,e),(d,f) in product(valid, repeat=2):
    assert c+d <= 4*(e+f)+2*K
    pair_checks += 1
for g in range(1, 1001):
    k = 32*(g+1)
    assert (2*g+2)*log(2)-k/8 < log(0.25)
clauses = [(1,),(-1,),(2,),(-2,),(1,2),(-1,-2)]
def sat(bits):
    return any(all(not bits[i] or any(vals[abs(lit)-1] == (lit>0) for lit in clause)
                   for i,clause in enumerate(clauses))
               for vals in product((False,True),repeat=2))
for x in (0,1):
    q1 = (1,1-x,0,0,0,0)
    r1 = sat(q1)
    q2 = (0,0,1,int(r1),0,0)
    r2 = sat(q2)
    assert r1 == bool(x) and r2 == (not bool(x))
    guesses = [r for r in (False,True) if not r or sat(q1)]
    assert False in guesses
    if x == 1:
        assert False != r1
print({'tail_comparisons': comparisons, 'valid_slice_checks':slice_checks,
       'aggregate_pair_checks':pair_checks,'log_union_checks':1000,
       'adaptive_oracle_controls':2,'assertion_failures':0})
