#!/usr/bin/env python3
"""Targeted final-version audit of inherited child tactic ordering."""
from __future__ import annotations

from collections import Counter
import hashlib
import json
from pathlib import Path

from audit_oracle import audit_result, cases
from audit_timeout import ClockExercise
from timeout_nested import Problem, SwitchingSolver


def main():
    directory = Path(__file__).parent
    engine = directory / "timeout_nested.py"
    before = hashlib.sha256(engine.read_bytes()).hexdigest()
    rows = []
    for name, problem in cases(Problem):
        for kind, quantum in (("work", 32), ("wall", 0.0001)):
            result = SwitchingSolver(schedule="local", start_policy="inherit",
                                     quantum_kind=kind, quantum=quantum,
                                     work_cap=30_000, global_seconds=0.2).solve(problem, 2)
            checked = audit_result(problem, result)
            assert sum(result["exclusive_work_by_lane"].values()) == result["stats"]["charged_work"]
            rows.append({"case": name, "quantum_kind": kind, **checked,
                         "reason": result["reason"],
                         "charged_work": result["stats"]["charged_work"]})
    clock = ClockExercise(schedule="local", start_policy="inherit",
                          work_cap=1_000_000, global_seconds=1.0,
                          quantum_kind="wall", quantum=0.001,
                          event_limit=2000).solve(Problem.make(3, [(1, 2, 3)]), 1)
    switch = clock["first_nested_switch"]
    assert switch is not None
    assert switch["from"]["cause"] == "wall_slice"
    assert switch["from"]["state"] == switch["to"]["state"]
    assert switch["from"]["lane"] != switch["to"]["lane"]
    assert switch["from"]["level"] == switch["to"]["level"] > 0
    assert clock["reason"] == "all_lanes_stalled"
    assert clock["stats"]["geometric_retry_rounds"] > 0
    after = hashlib.sha256(engine.read_bytes()).hexdigest()
    assert before == after
    report = {"scope": "Only new inherited child tactic ordering, with independent complete-model oracle",
              "engine_sha256": before, "engine_unchanged_during_run": True,
              "instances": len(cases(Problem)), "comparisons": len(rows),
              "statuses": dict(Counter(r["status"] for r in rows)),
              "wrong_decisions": 0, "unknown_fact_leaks": 0,
              "aggregate_selected_work": sum(r["charged_work"] for r in rows),
              "synthetic_clock_exercise": {"note": "Scheduler mechanics test, not a SAT reasoning method",
                  "first_nested_switch": switch, "charged_work": clock["stats"]["charged_work"],
                  "elapsed_seconds": clock["elapsed_seconds"],
                  "geometric_retry_rounds": clock["stats"]["geometric_retry_rounds"]},
              "rows": rows}
    (directory / "audit_inherit_results.json").write_text(
        json.dumps(report, indent=2, sort_keys=True) + "\n")
    print(json.dumps({k: v for k, v in report.items() if k != "rows"}, indent=2))


if __name__ == "__main__":
    main()
