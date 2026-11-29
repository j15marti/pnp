#!/usr/bin/env python3
"""Independent NC02 verdict, conditional-fact and actual-clock audit."""
from __future__ import annotations

from collections import Counter
import hashlib
import json
from pathlib import Path
import time

from audit_oracle import audit_result, cases
from timeout_nested import (Frame, GlobalExpired, Problem, PROFILES, Result,
                            SliceExpired, SwitchingSolver)


class ClockExercise(SwitchingSolver):
    """Synthetic scheduler workload, not a SAT reasoning method."""

    def attempt(self, state, depth, level):
        if level == 0:
            return self.solve_inner(state.current, 0, 1)
        started = time.perf_counter()
        while time.perf_counter() - started < 0.0013:
            self.tick(kind="synthetic_clock_checks")
        return Result("UNKNOWN", {}, "completed_synthetic_workload")


def main():
    audit_started = time.perf_counter()
    directory = Path(__file__).parent
    engine = directory / "timeout_nested.py"
    source_hash = hashlib.sha256(engine.read_bytes()).hexdigest()
    rows = []
    configs = [
        {"schedule": "fixed", "fixed_profile": 0, "quantum_kind": "work", "quantum": 32},
        {"schedule": "fixed", "fixed_profile": 2, "quantum_kind": "work", "quantum": 32},
        {"schedule": "local", "quantum_kind": "work", "quantum": 32},
        {"schedule": "local", "quantum_kind": "wall", "quantum": 0.0001},
    ]
    for name, p in cases(Problem):
        for index, config in enumerate(configs):
            result = SwitchingSolver(work_cap=30_000, global_seconds=0.2,
                                     event_limit=100, **config).solve(p, 2 if index >= 2 else 0)
            checked = audit_result(p, result)
            assert sum(result["exclusive_work_by_lane"].values()) == result["stats"]["charged_work"]
            rows.append({"case": name, "config": index, **checked,
                         "reason": result["reason"],
                         "charged_work": result["stats"]["charged_work"],
                         "slice_timeouts": result["stats"].get("slice_timeouts", 0),
                         "first_nested_timeout": result["first_nested_timeout"]})

    # Direct deadline ownership and precedence checks use deliberately
    # expired real perf_counter deadlines, not a simulated clock.
    solver = SwitchingSolver(global_seconds=0)
    solver.start = time.perf_counter()
    now = time.perf_counter()
    solver.frames = [Frame(11, 0, PROFILES[0], 0, now, None, now - 1, 0),
                     Frame(12, 1, PROFILES[1], 0, now, None, now - 1, 0)]
    try:
        solver.tick()
        raise AssertionError("expired ancestor ignored")
    except SliceExpired as expired:
        assert expired.owner == 11 and expired.reason == "wall_slice"
    solver.frames[0].deadline = now + 1
    try:
        solver.tick()
        raise AssertionError("expired child ignored")
    except SliceExpired as expired:
        assert expired.owner == 12 and expired.reason == "wall_slice"
    solver.global_deadline = now - 1
    try:
        solver.tick()
        raise AssertionError("expired global deadline ignored")
    except GlobalExpired as expired:
        assert expired.reason == "global_wall_cap"

    # Every descendant uses the very same inherited counter.
    capped = SwitchingSolver(schedule="local", work_cap=1, global_seconds=0,
                             quantum_kind="work", quantum=1).solve(
                                 Problem.make(3, [(1, 2, 3)]), 2)
    assert capped["status"] == "UNKNOWN" and capped["reason"] == "global_work_cap"
    assert capped["stats"]["charged_work"] == 2

    # Exercise true local wall-clock switching under an active ancestor.
    clock = ClockExercise(schedule="local", work_cap=1_000_000,
                          global_seconds=1.0, quantum_kind="wall",
                          quantum=0.001, event_limit=2000).solve(
                              Problem.make(3, [(1, 2, 3)]), 1)
    assert clock["first_nested_timeout"] is not None
    assert clock["first_nested_timeout"]["cause"] == "wall_slice"
    assert clock["first_nested_timeout"]["level"] > 0
    switch = clock["first_nested_switch"]
    assert switch is not None
    assert switch["from"]["state"] == switch["to"]["state"]
    assert switch["from"]["lane"] != switch["to"]["lane"]
    assert switch["from"]["level"] == switch["to"]["level"] > 0
    assert switch["from"]["cause"] == "wall_slice"
    assert clock["stats"].get("geometric_retry_rounds", 0) > 0
    assert clock["status"] == "UNKNOWN" and clock["reason"] == "all_lanes_stalled"
    assert sum(clock["exclusive_work_by_lane"].values()) == clock["stats"]["charged_work"]
    end_hash = hashlib.sha256(engine.read_bytes()).hexdigest()
    report = {"scope": "Independent small exact controls and scheduler mechanics; synthetic clock workload is not a SAT technique",
              "engine_sha256_at_start": source_hash, "engine_sha256_at_end": end_hash,
              "source_unchanged_during_run": source_hash == end_hash,
              "instances": len(cases(Problem)), "comparisons": len(rows),
              "statuses": dict(Counter(row["status"] for row in rows)),
              "wrong_decisions": 0, "unknown_fact_leaks": 0,
              "aggregate_oracle_solver_selected_work": sum(row["charged_work"] for row in rows),
              "mechanics_selected_work": solver.stats["charged_work"] + capped["stats"]["charged_work"] + clock["stats"]["charged_work"],
              "aggregate_selected_work": sum(row["charged_work"] for row in rows) + solver.stats["charged_work"] + capped["stats"]["charged_work"] + clock["stats"]["charged_work"],
              "audit_elapsed_seconds": time.perf_counter() - audit_started,
              "accounting_scope": "Selected-work total includes all220 oracle solver runs, three direct deadline checks, one global-cap check, and synthetic clock exerciser. Truth-table enumeration and Python bookkeeping are in elapsed time but outside these selected-operation counters.",
              "deadline_owner_and_global_precedence": "PASS",
              "single_global_cap": "PASS", "exclusive_work_sum": "PASS",
              "clock_nested_switch_and_geometric_restart": {
                  "result": "PASS", "elapsed_seconds": clock["elapsed_seconds"],
                  "charged_work": clock["stats"]["charged_work"],
                  "first_nested_timeout": clock["first_nested_timeout"],
                  "first_nested_switch": switch,
                  "event_totals": clock["event_totals"],
                  "exclusive_work_by_lane": clock["exclusive_work_by_lane"]},
              "rows": rows}
    output = directory / "audit_results.json"
    output.write_text(json.dumps(report, indent=2, sort_keys=True) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k != "rows"}, indent=2))


if __name__ == "__main__":
    main()
