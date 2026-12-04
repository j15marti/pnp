#!/usr/bin/env python3
"""Finite semantic checker for actual-path witness audit; not a runtime benchmark."""
from itertools import product

# Query mask encodes allowed assignments of two Boolean variables.
# Four indexed clauses each forbid one assignment, or are tautologies.
def clause(mask, a, j):
    return bool(mask & (1 << j)) or a != j

def answer_audit(mask, codes, answer):
    # forall D exists (P,j) forall z : (YES and Good(P,z)) or
    # (NO and not Good(D,j)). Evaluate literally.
    return all(any(all((bool(answer) and clause(mask,p,z)) or
                       (not answer and not clause(mask,d,j))
                       for z in range(4))
                   for p in codes for j in range(4)) for d in codes)

checks=paths=covered=offpath=uncovered=0
for wmask in range(1,16):
    codes=tuple(a for a in range(4) if wmask & (1<<a))
    audits={}
    for mask in range(16):
        for a in (0,1):
            audits[mask,a]=answer_audit(mask,codes,a)
            assert audits[mask,a] == (a == bool(mask & wmask))
            checks+=1
    # Depth-two adaptive controller: a root and two branch-specific queries.
    for root,left,right in product(range(16),repeat=3):
        children=(left,right)
        true_a=int(bool(root)); true_b=int(bool(children[true_a]))
        restricted_a=int(bool(root & wmask))
        restricted_b=int(bool(children[restricted_a] & wmask))
        admitted=[]
        for a,b in product((0,1),repeat=2):
            if audits[root,a] and audits[children[a],b]: admitted.append((a,b))
            paths+=1
        assert admitted==[(restricted_a,restricted_b)]
        on_path=(not root or bool(root&wmask)) and (not children[true_a] or bool(children[true_a]&wmask))
        assert on_path == ((true_a,true_b)==(restricted_a,restricted_b))
        if on_path:
            covered+=1
            other=children[1-true_a]
            if other and not other&wmask: offpath+=1
        else:
            uncovered+=1
# Incorrect quantifier order: each clause individually satisfiable, but no common witness.
assert all(any(clause(0,a,j) for a in range(4)) for j in range(4))
assert not any(all(clause(0,a,j) for j in range(4)) for a in range(4))
print(dict(local_checks=checks,candidate_paths=paths,actual_covered=covered,
           covered_despite_offpath_hard_yes=offpath,actual_uncovered=uncovered,
           discrepancies=0))
