#!/usr/bin/env python3
"""Finite checker for K4-QCF: two-rail frontier and local universal validation.
No SAT solver, oracle, asymptotic claim or timing inference. Each rail has
one existential and one universal bit: exists u forall v matrix[u,v].
"""
from itertools import product
from math import comb
from random import Random


def q2(matrix):
    return any(all(matrix[2*u+v] for v in range(2)) for u in range(2))


def local_check(matrix, claim):
    # Unified prefix forall j exists u forall v. For a true rail, j is
    # unused; for a false rail j is the first universal challenge.
    return all(any(all(bool(matrix[2*u+v]) if claim else not matrix[2*j+u]
                       for v in range(2)) for u in range(2)) for j in range(2))


def output(rails):
    a, b = rails
    return 0 if a and not b else 1 if b and not a else None


def volume(c,e):
    return sum(comb(c,j) for j in range(e+1))


def violates(pred, f, ell, slack):
    c=sum(x is not None for x in pred)
    e=sum(x is not None and x != y for x,y in zip(pred,f))
    return (volume(c,e) << (ell+slack)) <= (1<<c)


def main():
    matrices=list(product((0,1),repeat=4))
    local=0
    for matrix in matrices:
        for claim in (0,1):
            assert local_check(matrix,claim)==(q2(matrix)==bool(claim))
            local+=1
    # Exhaust all 2-input decoders with arbitrary matrices for both rails.
    # Validate each claimed rail table with the selected-index condition.
    # Cache exact local validity: each individual rail was checked above.
    valid={mat:tuple(local_check(mat,b) for b in (0,1)) for mat in matrices}
    checks=decoders=0
    for rail_mats in product(matrices,repeat=4):
        actual=tuple(int(q2(a)) for a in rail_mats)
        for claim in product((0,1),repeat=4):
            accepted=all(valid[a][b] for a,b in zip(rail_mats,claim))
            assert accepted==(claim==actual)
            checks+=1
        decoders+=1
    # Check counting identity for arbitrary ternary predictions.
    counts=0
    for D in range(1,7):
        all_f=list(product((0,1),repeat=D))
        for pred in product((None,0,1),repeat=D):
            c=sum(a is not None for a in pred)
            for ell in range(3):
                for B in (0,1,2):
                    bad=sum(violates(pred,f,ell,B) for f in all_f)
                    assert bad*(1<<(ell+B)) <= (1<<D)
                    counts+=1
    # Balance certificate: every fixed-coordinate assignment certifying
    # L<=weight<=D-L must fix >=L zeros and >=L ones.
    balance=0
    for D in range(1,9):
        for partial in product((None,0,1),repeat=D):
            z=partial.count(0); o=partial.count(1); u=partial.count(None)
            for L in range(D//2+1):
                all_balanced=all(L<=o+i<=D-L for i in range(u+1))
                assert all_balanced==(o>=L and z>=L)
                balance+=1
    # Lexicographic condition: exists F of requested bit, good F, and
    # every lex-earlier table is bad. Nonempty random good sets plus all
    # nonempty good sets on two-bit tables.
    rng=Random(403)
    lex=0
    for D in (2,4,8):
        tables=list(product((0,1),repeat=D))
        good_sets=[{f for i,f in enumerate(tables) if mask>>i&1}
                   for mask in range(1,1<<len(tables))] if D==2 else [set(rng.sample(tables,rng.randint(1,len(tables)))) for _ in range(100)]
        for G in good_sets:
            first=min(G)
            for i in range(D):
                for b in (0,1):
                    ans=any(f[i]==b and f in G and all(g>=f or g not in G for g in tables) for f in tables)
                    assert ans==(first[i]==b)
                    lex+=1
    print(dict(local_quantifier_checks=local, two_input_decoders=decoders,
               rail_table_checks=checks, counting_checks=counts,
               balance_certificate_checks=balance, lex_selection_checks=lex,
               discrepancies=0))

if __name__=='__main__': main()
