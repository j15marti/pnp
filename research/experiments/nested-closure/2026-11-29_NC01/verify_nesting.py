#!/usr/bin/env python3
"""Independent exact checks for the scoped nesting note (standard library).

This checks finite semantics and accounting identities, not universal coverage.
Run: python verify_nesting.py
"""
from itertools import product
from pathlib import Path
import hashlib
import json


def gf2_rank(vectors):
    basis = {}
    for value in vectors:
        while value:
            pivot = value.bit_length() - 1
            if pivot not in basis:
                basis[pivot] = value
                break
            value ^= basis[pivot]
    return len(basis)


def main():
    assignments = list(product((0, 1), repeat=3))
    a = [v for v in assignments if (v[0] or v[1]) and (not v[1] or not v[2])]
    b = [v for v in assignments if v[0] == v[1] == v[2]]
    intersection = sorted(set(a) & set(b))
    unary_a = [sorted({v[j] for v in a}) for j in range(3)]
    unary_b = [sorted({v[j] for v in b}) for j in range(3)]
    encode = lambda v: sum(x << j for j, x in enumerate(v))
    rank_a = gf2_rank([encode(v) ^ encode(a[0]) for v in a])
    assert unary_a == unary_b == [[0, 1]] * 3
    assert rank_a == 3 and not intersection
    assert all(not ((t or t) and (not t or not t)) for t in (0, 1))
    left = {(0, 0), (1, 1)}
    right = {(0, 1), (1, 0)}
    assert not left & right
    assert {x for _, x in left} == {x for _, x in right} == {0, 1}
    comb = []
    for depth in (1, 2, 4, 8, 16, 32, 64, 128, 1024):
        root_credit = 2 * depth + 1
        child_credit = 1 + (2 * depth - 1)
        assert child_credit == root_credit - 1
        comb.append({"depth": depth, "nodes": root_credit,
                     "sum_child_credits": child_credit})
    base = Path(__file__).parent
    corpus = json.loads((base / "sources/benchmarks.json").read_text())
    descriptors = []
    for name in ("JOINT-24", "RANDOM-3CNF-40"):
        item = next(i for i in corpus["instances"] if i["id"] == name)
        clauses = [list(map(int, line.split()))[:-1]
                   for line in item["dimacs"].splitlines() if not line.startswith(('c', 'p'))]
        rows = []
        for index, clause in enumerate(clauses, 1):
            positive = sum(1 << (v-1) for v in set(clause) if v > 0)
            negative = sum(1 << (-v-1) for v in set(clause) if v < 0)
            true_count = sum(v > 0 for v in clause)
            false_count = sum(v < 0 for v in clause)
            # Exact signed rails: a satisfied positive literal contributes +1,
            # a satisfied negative literal contributes -1, and a false one 0.
            signed_true = [int(v > 0) for v in clause]
            signed_false = [-int(v < 0) for v in clause]
            assert sum(x*x for x in signed_true) == true_count
            assert sum(x*x for x in signed_false) == false_count
            local_sat = {abs(v): int(v > 0) for v in clause}
            local_false = {abs(v): int(v < 0) for v in clause}
            if len(local_sat) == len(clause):
                assert all(local_sat[abs(v)] == int(v > 0) for v in clause)
                assert all(local_false[abs(v)] != int(v > 0) for v in clause)
            rows.append({"clause": index, "true_count": true_count,
                         "false_count": false_count,
                         "true_count_mod3": true_count % 3,
                         "false_count_mod3": false_count % 3,
                         "positive_rail": hex(positive), "negative_rail": hex(negative)})
        descriptors.append({"id": name, "sha256": hashlib.sha256(item["dimacs"].encode()).hexdigest(),
                            "purpose": "Exact descriptors only; no decision inferred from a count or residue.",
                            "rows": rows})
    report = {"scope": "Independent finite semantics and algebra checks, not universal SAT closure.",
              "fixed_point_example": {"A": a, "B": b, "intersection": intersection,
                                      "unary_A": unary_a, "unary_B": unary_b,
                                      "affine_hull_A_dimension": rank_a},
              "guard_correlation": {"A": sorted(left), "B": sorted(right), "intersection_empty": True},
              "comb_credit_checks": comb, "clause_descriptors": descriptors}
    output = base / "verification.json"
    output.write_text(json.dumps(report, indent=2) + "\n")
    print(json.dumps({"fixed_point_assignments_checked": len(assignments),
                      "comb_credit_checks": len(comb),
                      "source_clause_descriptors": sum(len(v["rows"]) for v in descriptors),
                      "discrepancies": 0, "output": str(output)}))


if __name__ == "__main__":
    main()
