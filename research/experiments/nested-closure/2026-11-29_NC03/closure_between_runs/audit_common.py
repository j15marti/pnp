#!/usr/bin/env python3
"""Independent exact-support, timeout, and guarded-fact audit for NC03."""
from __future__ import annotations

from collections import Counter
import hashlib
import json
from pathlib import Path
import time

from audit_oracle import accepts, audit_result, cases, models
from common_closure import (CommonClosureSolver, Frame, GlobalExpired, NodeState,
                            Problem, PROFILES, SliceExpired, gate_control)


def check_certificate(certificate):
    scope = tuple(certificate["scope"])
    clauses = certificate["clauses"]
    support = []
    for assignment in range(1 << len(scope)):
        values = {v: (assignment >> j) & 1 for j, v in enumerate(scope)}
        if all(any(values[abs(lit)] == int(lit > 0) for lit in clause)
               for clause in clauses):
            support.append(assignment)
    assert support == list(certificate["support"])
    scope_mask = sum(1 << (v - 1) for v in scope)
    for mask, rhs in certificate["derived_rows"]:
        assert not (mask & ~scope_mask)
        for assignment in support:
            parity = sum((assignment >> j) & 1 for j, v in enumerate(scope)
                         if (mask >> (v - 1)) & 1) % 2
            assert parity == rhs
    return len(support)


def main():
    started = time.perf_counter()
    directory = Path(__file__).parent
    source = directory / "common_closure.py"
    before = hashlib.sha256(source.read_bytes()).hexdigest()
    suite = cases(Problem)[:53] + [("AND_OR_even", gate_control(False)),
                                  ("AND_OR_odd", gate_control(True))]
    configs = [
        {"tables": False, "schedule": "local", "quantum_kind": "work", "quantum": 100},
        {"tables": True, "schedule": "local", "quantum_kind": "work", "quantum": 100},
        {"tables": True, "schedule": "local", "quantum_kind": "wall", "quantum": 0.0002},
        {"tables": True, "schedule": "fixed", "fixed_profile": 2,
         "quantum_kind": "work", "quantum": 100},
    ]
    rows, certificates_checked = [], 0
    for name, problem in suite:
        for index, config in enumerate(configs):
            solver = CommonClosureSolver(work_cap=50_000, global_seconds=0.2,
                                         event_limit=80, **config)
            result = solver.solve(problem, 0 if index == 3 else 2)
            checked = audit_result(problem, result)
            assert sum(result["exclusive_work_by_lane"].values()) == result["stats"]["charged_work"]
            for certificate in result["table_certificates"]:
                check_certificate(certificate)
                certificates_checked += 1
            rows.append({"case": name, "config": index, **checked,
                         "reason": result["reason"],
                         "charged_work": result["stats"]["charged_work"]})

    # The exact table derives the new row from CNF alone, before consulting
    # the opposite input XOR. Its nonlinear source clauses remain intact.
    even = gate_control(False)
    solver = CommonClosureSolver(tables=True, global_seconds=0)
    reduced, facts, status, reason = solver.common_close(even)
    assert status == "UNKNOWN" and not facts
    assert reduced.clauses == even.clauses and len(reduced.clauses) == 6
    assert len(models(reduced)) == 4
    assert any((15, 0) in tuple(c["derived_rows"])
               for c in solver.table_certificates.values())
    even_work = solver.stats["charged_work"]

    # An interrupted table has no completed support, no affine equation,
    # and no completed cache entry to share.
    interrupted = CommonClosureSolver(tables=True, work_cap=16, global_seconds=0)
    try:
        interrupted.exact_affine_table((1, 2, 3, 4), even.clauses)
        raise AssertionError("tiny budget should interrupt table")
    except GlobalExpired as exc:
        assert exc.reason == "global_work_cap"
    assert 0 < interrupted.stats["table_assignment_visits"] < 16
    assert not interrupted.table_cache
    assert not interrupted.table_pass_cache
    assert not interrupted.table_certificates

    # A complete common stage may overrun a LOCAL slice. It saves its
    # exact result before that local timeout is observed.
    protected = CommonClosureSolver(tables=True, global_seconds=0)
    protected.start = time.perf_counter()
    now = time.perf_counter()
    protected.frames = [Frame(991, 0, PROFILES[0], 0, now, None, now - 1, 0)]
    odd = gate_control(True)
    state = NodeState(odd, odd, ident=17)
    terminal = protected.apply_common(state, "audit_expired_local_slice")
    assert terminal.status == "UNSAT"
    assert protected.decision_cache[odd.key()].status == "UNSAT"
    assert protected.stats["common_exit_past_local_slice"] >= 1
    try:
        protected.tick()
        raise AssertionError("deferred local expiry must still fire")
    except SliceExpired as exc:
        assert exc.owner == 991

    # Global caps stay active even in the protected common stage.
    global_work = CommonClosureSolver(tables=True, work_cap=1, global_seconds=0)
    try:
        global_work.common_close(even)
        raise AssertionError("global work cap was ignored")
    except GlobalExpired as exc:
        assert exc.reason == "global_work_cap"
    assert global_work.common_active == 0 and not global_work.common_cache
    assert global_work.stats["common_stages_aborted_by_global_budget"] == 1
    global_wall = CommonClosureSolver(tables=True, global_seconds=0)
    global_wall.global_deadline = time.perf_counter() - 1
    try:
        global_wall.common_close(even)
        raise AssertionError("global wall cap was ignored")
    except GlobalExpired as exc:
        assert exc.reason == "global_wall_cap"
    assert global_wall.common_active == 0 and not global_wall.common_cache

    # Independent clause-deletion diagnostic. This is not a physical E/B
    # edge rewrite. A relaxed SAT witness is never accepted without checking
    # the restored source formula.
    deletion_rows = []
    for name, problem in suite:
        if not problem.clauses:
            continue
        relaxed = Problem.make(problem.n, problem.clauses[1:], problem.xors)
        result = CommonClosureSolver(tables=True, work_cap=30_000,
                                     global_seconds=0.2).solve(relaxed, 0)
        audit_result(relaxed, result)
        rejected = False
        source_result = {"status": "UNKNOWN", "forced": {}, "model": None}
        if result["status"] == "UNSAT":
            source_result["status"] = "UNSAT"
        elif result["status"] == "SAT":
            witness = {int(v): value for v, value in result["model"].items()}
            if accepts(problem, witness):
                source_result = {"status": "SAT", "model": witness}
            else:
                rejected = True
        else:
            source_result["forced"] = result.get("forced") or {}
        audit_result(problem, source_result)
        deletion_rows.append({"case": name, "relaxation_status": result["status"],
                              "source_status_after_check": source_result["status"],
                              "relaxed_witness_rejected": rejected,
                              "charged_work": result["stats"]["charged_work"]})
    assert any(row["relaxed_witness_rejected"] for row in deletion_rows)
    after = hashlib.sha256(source.read_bytes()).hexdigest()
    assert before == after, "engine changed during audit"
    mechanics = sum(s.stats["charged_work"] for s in
                    (solver, interrupted, protected, global_work, global_wall))
    oracle_work = sum(row["charged_work"] for row in rows)
    deletion_work = sum(row["charged_work"] for row in deletion_rows)
    output = {
        "engine_sha256": before, "source_unchanged_during_audit": True,
        "instances": len(suite), "comparisons": len(rows),
        "statuses": dict(Counter(row["status"] for row in rows)),
        "wrong_decisions": 0, "unknown_fact_leaks": 0,
        "complete_local_certificates_checked": certificates_checked,
        "nonlinear_original_retention": "PASS",
        "interrupted_table_no_partial_fact_export": "PASS",
        "protected_common_local_expiry_and_retained_terminal": "PASS",
        "protected_common_global_work_and_wall_caps": "PASS",
        "clause_deletion_diagnostic": {
            "scope": "Drop one whole CNF clause only; no physical edge deletion claim",
            "cases": len(deletion_rows),
            "invalid_relaxed_sat_witnesses_rejected": sum(row["relaxed_witness_rejected"] for row in deletion_rows),
            "source_statuses": dict(Counter(row["source_status_after_check"] for row in deletion_rows)),
            "rows": deletion_rows},
        "selected_work": {"oracle_solver_runs": oracle_work, "mechanics": mechanics,
                          "clause_deletion_runs": deletion_work,
                          "total": oracle_work + mechanics + deletion_work},
        "audit_elapsed_seconds": time.perf_counter() - started,
        "accounting_scope": "Selected counters cover all solver/helper calls including rejected relaxations. Independent truth-table and certificate checks and Python bookkeeping are measured in elapsed time, not these selected-operation counters.",
        "rows": rows}
    target = directory / "audit_results.json"
    target.write_text(json.dumps(output, indent=2, sort_keys=True) + "\n")
    display = {k: v for k, v in output.items() if k not in ("rows", "clause_deletion_diagnostic")}
    display["clause_deletion_diagnostic"] = {k: v for k, v in output["clause_deletion_diagnostic"].items() if k != "rows"}
    print(json.dumps(display, indent=2))


if __name__ == "__main__":
    main()
