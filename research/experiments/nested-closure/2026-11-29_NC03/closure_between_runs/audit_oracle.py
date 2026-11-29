#!/usr/bin/env python3
"""Independent truth-table audit helpers for the NC02 timeout experiment.

The evaluator deliberately does not call either solver's evaluate/brute methods.
"""
from __future__ import annotations

from itertools import product
import random


def accepts(problem, values):
    for clause in problem.clauses:
        if not any(bool(values[abs(literal)]) == (literal > 0)
                   for literal in clause):
            return False
    for mask, right in problem.xors:
        parity = 0
        for variable in range(1, problem.n + 1):
            if (mask >> (variable - 1)) & 1:
                parity ^= values[variable]
        if parity != right:
            return False
    return True


def models(problem):
    return [dict(enumerate(values, 1))
            for values in product((0, 1), repeat=problem.n)
            if accepts(problem, dict(enumerate(values, 1)))]


def audit_result(problem, result):
    support = models(problem)
    status = result["status"]
    assert status in {"SAT", "UNSAT", "UNKNOWN"}, result
    if status == "SAT":
        witness = {int(v): value for v, value in result["model"].items()}
        witness = {v: witness.get(v, 0) for v in range(1, problem.n + 1)}
        assert accepts(problem, witness), ("invalid_sat_witness", result)
        assert support
    elif status == "UNSAT":
        assert not support, ("false_unsat", result, support)
    else:
        facts = {int(v): value for v, value in (result.get("forced") or {}).items()}
        for assignment in support:
            assert all(assignment[v] == value for v, value in facts.items()), (
                "unknown_conditional_fact_leak", result, assignment)
    return {"status": status, "exact_model_count": len(support),
            "unknown_forced_facts": len(result.get("forced") or {}) if status == "UNKNOWN" else 0}


def cases(Problem):
    out = [
        ("opposite_units", Problem.make(1, [(1,), (-1,)])),
        ("relation_feedback_unsat", Problem.make(3, [(1, 2), (-2, -3)], [(3, 0), (6, 0)])),
        ("symmetric_unknown_fact_leak", Problem.make(6, [(-1, 2), (1, -2),
            (3, 4, 5, 6), (-3, -4, -5, -6)])),
        ("odd_xor_not_complement_invariant", Problem.make(3, [], [(7, 0)])),
        ("even_xor_complement_invariant", Problem.make(4, [], [(15, 1)])),
        ("mixed_components_sat", Problem.make(6, [(1,), (2, 3), (-2, -3)], [(56, 1)])),
        ("mixed_components_unknown", Problem.make(6, [(1,), (2, 3), (-2, -3),
            (4, 5, 6)])),
    ]
    rng = random.Random(2911202602)
    for index in range(48):
        n = 4 + index % 4
        clauses, rows = [], []
        for _ in range(n + index % (3 * n)):
            scope = rng.sample(range(1, n + 1), min(3, n))
            clause = tuple(v if rng.randrange(2) else -v for v in scope)
            clauses.append(clause)
            if index % 4 == 0:
                clauses.append(tuple(-v for v in clause))
        if index % 3 == 0:
            scope = rng.sample(range(1, n + 1), 2 if index % 4 == 0 else 3)
            rows.append((sum(1 << (v - 1) for v in scope), rng.randrange(2)))
        out.append((f"seeded_mixed_{index:02}", Problem.make(n, clauses, rows)))
    return out
