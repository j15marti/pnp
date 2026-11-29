#!/usr/bin/env python3
"""Exact tiny controls for table union, nonlinear retention and deletion."""
from itertools import product
import json
from pathlib import Path


def main():
    joins, xor_alone_failures = 0, 0
    for left in range(16):
        for right in range(16):
            assert (left | right) == (left ^ right ^ (left & right))
            xor_alone_failures += (left ^ right) != (left | right)
            joins += 1
    support, even = [], []
    for a, b, c, d in product((0, 1), repeat=4):
        values = [a, b, c, d]
        if (a ^ b ^ c ^ d) == 0:
            even.append(values)
        if c == (a & b) and d == (a | b):
            assert (a ^ b ^ c ^ d) == 0
            support.append(values)
    assert len(support) == 4 and len(even) == 8
    # Removing literal a from (a OR b) strengthens the formula.
    original = [[a, b] for a, b in product((0, 1), repeat=2)
                if (a or b) and not b]
    literal_deleted = [[a, b] for a, b in product((0, 1), repeat=2)
                       if b and not b]
    assert original == [[1, 0]] and literal_deleted == []
    # Removing the constraint NOT b instead weakens the formula.
    clause_deleted = [[a, b] for a, b in product((0, 1), repeat=2) if a or b]
    assert all(row in clause_deleted for row in original)
    # One violating representative does not exclude a whole interface mode.
    mode = [[0, 0], [0, 1]]
    restored_support = [row for row in mode if row[1] == 1]
    assert restored_support == [[0, 1]]
    output = {"boolean_union_identities_checked": joins,
              "xor_alone_wrong_in_these_ordered_fiber_pairs": xor_alone_failures,
              "and_or_gate_support_abcd": support,
              "derived_affine_equation": "a XOR b XOR c XOR d = 0",
              "original_model_count": len(support), "affine_hull_model_count": len(even),
              "opposite_parity_conjunction_model_count": 0,
              "literal_deletion_unsound_refutation_example": {
                  "original": "(a OR b) AND NOT b", "models": original,
                  "literal_deleted": "b AND NOT b", "deleted_models": literal_deleted},
              "clause_deletion_relaxation_models": clause_deleted,
              "single_mode_representative_rejection_is_unsound": {
                  "relaxed_mode": mode, "restored_constraint": "b=1",
                  "surviving_support": restored_support}}
    target = Path(__file__).with_name("audit_mathematics.json")
    target.write_text(json.dumps(output, indent=2, sort_keys=True) + "\n")
    print(json.dumps(output, indent=2))


if __name__ == "__main__":
    main()
