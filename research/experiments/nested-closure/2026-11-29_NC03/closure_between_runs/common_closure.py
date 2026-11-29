#!/usr/bin/env python3
"""NC03: paid common Gaussian/forced closure between nested technique runs.

Imports frozen NC02 and NC01 from sibling directories.  Local clause tables
are exact conjunctions; their affine consequences supplement, never replace,
the original nonlinear constraints.  Python 3.10+, standard library only.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from itertools import combinations
import hashlib
import json
from pathlib import Path
import random
import sys
import time

BASE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE / "timeout_nesting"))
from timeout_nested import (Frame, GlobalExpired, NodeState, PROFILES, Profile,
                            SliceExpired, SwitchingSolver, nc01_baseline)
from nested_closure import (Problem, Result, bits, brute, chain, evaluate,
                            from_dimacs, random_problem)


class CommonTerminal(Exception):
    def __init__(self, state, result):
        self.state = state
        self.result = result


class CommonClosureSolver(SwitchingSolver):
    def __init__(self, *, tables=True, table_scope=5, table_candidates=12, **kwargs):
        super().__init__(**kwargs)
        self.tables = tables
        self.table_scope = table_scope
        self.table_candidates = table_candidates
        self.common_active = 0
        self.common_cache = {}
        self.table_pass_cache = {}
        self.table_cache = {}
        self.table_certificates = {}
        self.common_seen_entries = 0

    def tick(self, amount=1, kind="work"):
        self.stats["charged_work"] += amount
        if kind != "work":
            self.stats[kind] += amount
        bucket = "common" if self.common_active else (
            self.profile.name if self.frames else "dispatcher")
        self.mode_work[bucket] += amount
        now = time.perf_counter()
        current = self.stats["charged_work"]
        if current > self.limit:
            raise GlobalExpired("global_work_cap")
        if self.global_deadline is not None and now >= self.global_deadline:
            raise GlobalExpired("global_wall_cap")
        if self.common_active:
            # Common closure is paid by the global budget.  Local expiry is
            # deferred until this completed closure has been retained.
            self.stats["protected_common_checks"] += 1
            return
        for frame in self.frames:
            work_expired = frame.work_end is not None and current > frame.work_end
            time_expired = frame.deadline is not None and now >= frame.deadline
            if work_expired or time_expired:
                raise SliceExpired(frame.ident,
                    "work_slice" if work_expired else "wall_slice",
                    max(0, current - frame.work_end) if frame.work_end is not None else 0,
                    max(0.0, now - frame.deadline) if frame.deadline is not None else 0.0)

    def candidate_scopes(self, p):
        scopes = set()
        for c in p.clauses:
            self.tick(len(c), "table_scope_literal_reads")
            if 2 <= len(c) <= self.table_scope:
                scopes.add(tuple(abs(v) for v in c))
        ordered = sorted(scopes)
        self.tick(len(ordered) * max(1, len(ordered).bit_length()),
                  "table_scope_sort_allowance")
        by_variable = defaultdict(list)
        for i, scope in enumerate(ordered):
            for v in scope:
                self.tick(kind="table_scope_index_entries")
                by_variable[v].append(i)
        overlap = Counter()
        for ids in by_variable.values():
            for a, b in combinations(ids, 2):
                self.tick(kind="table_pair_discovery")
                overlap[a, b] += 1
        pairs = []
        for (a, b), common in overlap.items():
            self.tick(kind="table_pair_admissions")
            if common >= 2:
                union = tuple(sorted(set(ordered[a]) | set(ordered[b])))
                if len(union) <= self.table_scope:
                    pairs.append((-common, len(union), union))
        self.tick(len(pairs) * max(1, len(pairs).bit_length()),
                  "table_pair_sort_allowance")
        candidates = []
        seen = set()
        # Cross-scope joins precede individual existing scopes.
        for scope in [row[2] for row in sorted(pairs)] + ordered:
            self.tick(kind="table_candidate_visits")
            if scope not in seen:
                seen.add(scope)
                candidates.append(scope)
                if len(candidates) >= self.table_candidates:
                    break
        return candidates

    def exact_affine_table(self, scope, clauses):
        key = (scope, clauses)
        self.tick(kind="table_cache_queries")
        if key in self.table_cache:
            self.stats["completed_table_cache_hits"] += 1
            return self.table_cache[key]
        index = {v: j for j, v in enumerate(scope)}
        support = []
        for assignment in range(1 << len(scope)):
            self.tick(kind="table_assignment_visits")
            feasible = True
            for c in clauses:
                clause_sat = False
                for literal in c:
                    self.tick(kind="table_literal_evaluations")
                    value = (assignment >> index[abs(literal)]) & 1
                    if value == int(literal > 0):
                        clause_sat = True
                        break
                if not clause_sat:
                    feasible = False
                    break
            if feasible:
                support.append(assignment)
        # Only the COMPLETE support is allowed to yield a consequence.
        if not support:
            result = {"scope": scope, "clauses": clauses, "support": (),
                      "rows": ((0, 1),), "empty": True}
        else:
            first = support[0]
            differences = [(x ^ first, 0) for x in support[1:]]
            span = self.ge(differences)
            assert span is not None
            pivots = {m & -m for m, _ in span}
            rows = []
            for j in range(len(scope)):
                free = 1 << j
                if free in pivots:
                    continue
                normal = free
                for mask, _ in span:
                    self.tick(kind="table_nullspace_steps")
                    if mask & free:
                        normal |= mask & -mask
                rhs = (normal & first).bit_count() & 1
                # Verify the derived affine equation on every feasible row.
                for x in support:
                    self.tick(kind="table_consequence_checks")
                    assert ((normal & x).bit_count() & 1) == rhs
                global_mask = sum(1 << (scope[j] - 1)
                                  for j in range(len(scope)) if normal >> j & 1)
                rows.append((global_mask, rhs))
            result = {"scope": scope, "clauses": clauses,
                      "support": tuple(support), "rows": tuple(rows), "empty": False}
        self.table_cache[key] = result
        self.stats["exact_tables_completed"] += 1
        return result

    def clause_table_consequences(self, p):
        # This calculation depends only on the current CNF clauses.  It
        # ignores input XOR rows deliberately, then communicates to GE.
        pkey = p.clauses
        self.tick(kind="table_pass_cache_queries")
        if pkey in self.table_pass_cache:
            self.stats["completed_table_pass_cache_hits"] += 1
            return self.table_pass_cache[pkey]
        imported = set()
        residual_sha = hashlib.sha256(repr(p.key()).encode()).hexdigest()
        for scope in self.candidate_scopes(p):
            region = set(scope)
            local = []
            for c in p.clauses:
                self.tick(len(c), "table_local_clause_checks")
                if all(abs(v) in region for v in c):
                    local.append(c)
            if len(local) < 2:
                continue
            table = self.exact_affine_table(scope, tuple(local))
            if table["rows"]:
                certificate_sha = hashlib.sha256(repr((scope, tuple(local))).encode()).hexdigest()
                self.table_certificates.setdefault(certificate_sha, {
                    "local_table_sha256": certificate_sha,
                    "first_residual_sha256": residual_sha,
                    "scope": scope, "clauses": tuple(local),
                    "support": table["support"], "derived_rows": table["rows"],
                    "scope_note": "Entailed by these complete local CNF clauses within this residual; guards are not discharged by this table alone"})
                imported.update(table["rows"])
            if table["empty"]:
                break
        result = tuple(sorted(imported))
        # A partial scan interrupted by a GLOBAL timeout is not cached as a
        # completed pass.  Each separately completed exact table may remain.
        self.table_pass_cache[pkey] = result
        self.stats["table_passes_completed"] += 1
        return result

    def common_close(self, problem):
        self.stats["common_closure_requests"] += 1
        self.common_active += 1
        start_work = self.stats["charged_work"]
        started = time.perf_counter()
        completed = False
        try:
            self.tick(kind="common_cache_queries")
            key = problem.key()
            if key in self.common_cache:
                self.stats["completed_common_cache_hits"] += 1
                completed = True
                return self.common_cache[key]
            p, vals = problem, {}
            while True:
                self.tick(kind="common_rounds")
                if () in p.clauses:
                    result = p, vals, "UNSAT", "common_empty_clause"
                    break
                units = {}
                conflict = False
                for c in p.clauses:
                    self.tick(kind="common_clause_visits")
                    if len(c) == 1:
                        v, value = abs(c[0]), int(c[0] > 0)
                        if v in units and units[v] != value:
                            conflict = True
                        units[v] = value
                if conflict:
                    result = p, vals, "UNSAT", "common_opposite_units"
                    break
                if units:
                    self.stats["common_unit_assignments"] += len(units)
                    vals.update(units)
                    p = self.restrict(p, units)
                    continue
                rows = self.ge(p.xors)
                if rows is None:
                    result = p, vals, "UNSAT", "common_affine_contradiction"
                    break
                p = Problem.make(p.n, p.clauses, rows)
                affine_units = {m.bit_length(): rhs for m, rhs in rows if m.bit_count() == 1}
                if affine_units:
                    self.stats["common_affine_forced_units"] += len(affine_units)
                    vals.update(affine_units)
                    p = self.restrict(p, affine_units)
                    continue
                if not p.clauses:
                    model = {v: 0 for v in p.variables()}
                    for mask, rhs in rows:
                        model[(mask & -mask).bit_length()] = rhs
                    vals.update(model)
                    result = p, vals, "SAT", "common_affine_terminal"
                    break
                if self.tables:
                    derived = self.clause_table_consequences(p)
                    combined = self.ge((*rows, *derived))
                    if combined is None:
                        result = p, vals, "UNSAT", "table_then_GE_contradiction"
                        break
                    if combined != rows:
                        self.stats["table_affine_rank_gain"] += len(combined) - len(rows)
                        self.record("table_affine_import", rank_gain=len(combined) - len(rows),
                                    derived_rows=derived, level=len(self.frames))
                        # Original nonlinear clauses are preserved.
                        p = Problem.make(p.n, p.clauses, combined)
                        continue
                result = p, vals, "UNKNOWN", "common_GE_forced_fixed_point"
                break
            self.common_cache[key] = result
            self.stats["common_closures_completed"] += 1
            self.stats["common_" + result[2].lower()] += 1
            completed = True
            return result
        finally:
            elapsed = time.perf_counter() - started
            self.stats["common_elapsed_microseconds"] += int(round(elapsed * 1_000_000))
            self.stats["common_paid_work"] += self.stats["charged_work"] - start_work
            now = time.perf_counter()
            expired = [f for f in self.frames if
                (f.work_end is not None and self.stats["charged_work"] > f.work_end)
                or (f.deadline is not None and now >= f.deadline)]
            if expired:
                self.stats["common_exit_past_local_slice"] += 1
            if not completed:
                self.stats["common_stages_aborted_by_global_budget"] += 1
            self.common_active -= 1

    def close_profile(self, problem):
        q, values, status, reason = super().close_profile(problem)
        if status != "UNKNOWN":
            return q, values, status, reason
        # A completed tactic can expose new parity rows.  Reclose those
        # before the tactic continues, and return the updated residual so
        # it does not keep using a stale pre-closure local variable.
        reduced, more, status, common_reason = self.common_close(q)
        return reduced, {**values, **more}, status, common_reason

    def apply_common(self, state, where):
        before = self.stats["charged_work"]
        q, values, status, reason = self.common_close(state.current)
        self.record("common_stage", state=state.ident, where=where,
                    level=len(self.frames), status=status, reason=reason,
                    stage_work=self.stats["charged_work"] - before)
        if status == "UNKNOWN":
            super().retain_reduction(state, q, values)
            return None
        result = Result(status, {**state.forced, **values}, reason)
        # A completed common terminal is preserved before local expiry can
        # unwind its caller.  It is a result for this exact original state.
        self.decision_cache[state.original.key()] = result
        return result

    def retain_reduction(self, state, q, forced):
        super().retain_reduction(state, q, forced)
        if not self.common_active:
            terminal = self.apply_common(state, "after_checked_progress")
            if terminal is not None:
                raise CommonTerminal(state.ident, terminal)

    def solve_inner(self, p, depth, stack=0):
        self.tick(kind="solver_calls")
        self.stats["max_call_stack"] = max(self.stats["max_call_stack"], stack)
        key = p.key()
        self.tick(kind="decision_cache_queries")
        if key in self.decision_cache:
            self.stats["completed_decision_cache_hits"] += 1
            return self.decision_cache[key]
        state = NodeState(p, p)
        self.state_sequence += 1
        state.ident = self.state_sequence
        if key in self.reduction_cache:
            state.current, forced = self.reduction_cache[key]
            state.forced = dict(forced)
            self.stats["completed_reduction_cache_hits"] += 1
        terminal = self.apply_common(state, "nested_entry")
        if terminal is not None:
            return terminal
        if self.schedule == "fixed":
            profiles, timed = (PROFILES[self.fixed_profile],), False
        elif self.schedule == "top" and stack > 0:
            profiles, timed = (self.profile,), False
        else:
            profiles, timed = PROFILES, True
            if self.start_policy == "inherit" and stack > 0 and self.frames:
                first = PROFILES.index(self.profile)
                profiles = PROFILES[first:] + PROFILES[:first]
        done_at_revision, cycle = {}, 0
        while True:
            for profile in profiles:
                if done_at_revision.get(profile.name) == state.revision:
                    continue
                # This common stage completes before the new local frame
                # starts.  Ancestor slices still pay for it inclusively.
                terminal = self.apply_common(state, "before_new_tactic")
                if terminal is not None:
                    return terminal
                self.tick(kind="tactic_dispatches")
                self.frame_sequence += 1
                now = time.perf_counter()
                allowance = self.quantum * (2 ** max(0, depth)) * (2 ** cycle)
                frame = Frame(self.frame_sequence, stack, profile,
                              self.stats["charged_work"], now,
                              self.stats["charged_work"] + int(allowance)
                                  if timed and self.quantum_kind == "work" else None,
                              now + allowance
                                  if timed and self.quantum_kind == "wall" else None,
                              cycle)
                self.record("tactic_start", state=state.ident, frame=frame.ident,
                            level=stack, lane=profile.name, cycle=cycle,
                            remaining_depth=depth, allowance=allowance if timed else None,
                            quantum_kind=self.quantum_kind if timed else None)
                self.frames.append(frame)
                try:
                    try:
                        r = self.attempt(state, depth, stack)
                    except CommonTerminal as terminal_exc:
                        if terminal_exc.state != state.ident:
                            raise
                        r = terminal_exc.result
                    self.tick(kind="tactic_completion_checks")
                except SliceExpired as exc:
                    if exc.owner != frame.ident:
                        self.stats["ancestor_timeout_unwinds"] += 1
                        raise
                    self.stats["slice_timeouts"] += 1
                    self.stats["slice_timeout_level_" + str(stack)] += 1
                    self.record("slice_timeout", state=state.ident, frame=frame.ident,
                                level=stack, lane=profile.name, cause=exc.reason,
                                cycle=cycle, work_overrun=exc.work_overrun,
                                wall_overrun=exc.time_overrun,
                                trial_work=self.stats["charged_work"] - frame.start_work,
                                trial_elapsed=time.perf_counter() - frame.start_time)
                    continue
                finally:
                    assert self.frames.pop().ident == frame.ident
                if r.status != "UNKNOWN":
                    self.decision_cache[key] = r
                    self.record("state_decision", state=state.ident, level=stack,
                                lane=profile.name, status=r.status, reason=r.reason)
                    return r
                new = {v: value for v, value in r.values.items() if v not in state.forced}
                if new:
                    reduced = self.restrict(state.current, new)
                    super().retain_reduction(state, reduced, new)
                terminal = self.apply_common(state, "after_completed_nested_run")
                if terminal is not None:
                    return terminal
                done_at_revision[profile.name] = state.revision
            if all(done_at_revision.get(x.name) == state.revision for x in profiles):
                return Result("UNKNOWN", dict(state.forced), "all_lanes_stalled")
            cycle += 1
            self.stats["geometric_retry_rounds"] += 1
            self.record("geometric_retry", state=state.ident, level=stack, cycle=cycle)

    def solve(self, p, depth):
        result = super().solve(p, depth)
        assert self.common_active == 0
        result.update({"common_closure": True, "exact_clause_tables": self.tables,
                       "table_max_scope": self.table_scope,
                       "table_candidate_cap": self.table_candidates,
                       "table_certificates": list(self.table_certificates.values()),
                       "common_cache_size": len(self.common_cache),
                       "completed_local_table_cache_size": len(self.table_cache),
                       "common_semantics": "Unit simplification and GE on existing XOR rows; optional exact local CNF conjunction tables add affine consequences while retaining nonlinear clauses. Global budget always active; local expiry deferred until common stage retained."})
        return result


def gate_control(odd):
    clauses = [(-1, -2, 3), (1, -3), (2, -3),
               (1, 2, -4), (-1, 4), (-2, 4)]
    return Problem.make(4, clauses, [(15, int(odd))])


def controls(work_cap):
    start = time.perf_counter()
    rng = random.Random(3011202603)
    cases = [("gate-even", gate_control(False)), ("gate-odd", gate_control(True))]
    for i in range(20):
        n = 4 + i % 4
        p = random_problem(rng, n, 4 * n, planted=(i % 2 == 0))
        if i % 4 == 0:
            vs = rng.sample(range(1, n + 1), 3)
            p = Problem.make(n, p.clauses,
                             [(sum(1 << (v - 1) for v in vs), rng.randrange(2))])
        cases.append(("random-" + str(i), p))
    rows = []
    for name, p in cases:
        reference = brute(p)
        for tables in (False, True):
            for depth in (0, 2):
                r = CommonClosureSolver(tables=tables, global_seconds=0,
                    work_cap=min(work_cap, 200_000), quantum=100).solve(p, depth)
                if r["status"] != "UNKNOWN":
                    assert r["status"] == reference, (name, tables, depth, r)
                elif reference == "SAT" and r["forced"]:
                    for assignment in range(1 << p.n):
                        values = {v: (assignment >> (v - 1)) & 1 for v in range(1, p.n + 1)}
                        if evaluate(p, values):
                            assert all(values[v] == val for v, val in r["forced"].items())
                rows.append({"name": name, "tables": tables, "depth": depth,
                             "status": r["status"], "reference": reference,
                             "charged_work": r["stats"]["charged_work"]})
    return {"instances": len(cases), "comparisons": len(rows), "wrong_decisions": 0,
            "aggregate_selected_work": sum(x["charged_work"] for x in rows),
            "elapsed_seconds": time.perf_counter() - start, "rows": rows}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, default=Path(__file__).with_name("results.json"))
    parser.add_argument("--native-dir", type=Path, default=Path(__file__).parent / "native_replay")
    parser.add_argument("--work-cap", type=int, default=2_000_000)
    parser.add_argument("--global-seconds", type=float, default=10.0)
    parser.add_argument("--depth", type=int, default=3)
    parser.add_argument("--input", type=Path)
    parser.add_argument("--tables", choices=("on", "off"), default="on")
    parser.add_argument("--quantum-kind", choices=("work", "wall"), default="work")
    parser.add_argument("--quantum", type=float, default=25_000)
    args = parser.parse_args()
    if args.input:
        raw = args.input.read_bytes()
        r = CommonClosureSolver(tables=args.tables == "on", work_cap=args.work_cap,
            global_seconds=args.global_seconds, quantum_kind=args.quantum_kind,
            quantum=args.quantum).solve(from_dimacs(raw.decode()), args.depth)
        args.out.write_text(json.dumps({"source_sha256": hashlib.sha256(raw).hexdigest(), **r},
                                       indent=2, sort_keys=True) + "\n")
        print(r["status"], r["reason"], "work", r["stats"]["charged_work"])
        return
    data = {"schema": "NC03-common-GE-forced-table-v1", "runs": [],
            "scope": "Scoped complementary solver pilot; universal coverage remains open",
            "source_hashes": {"NC03": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
                              "NC02": hashlib.sha256((BASE / "timeout_nesting" / "timeout_nested.py").read_bytes()).hexdigest()},
            "actual_delta": "NC02 already runs GE/unit simplification during each interruptible profile attempt. NC03 adds protected, retained common GE/unit closure at every entry/transition and optionally exact local clause-table joins producing affine consequences.",
            "verification": controls(args.work_cap)}
    prefix = args.native_dir / "native_intake_results.json"
    if prefix.exists():
        data["native_prefix"] = json.loads(prefix.read_text())
        data["native_prefix_sha256"] = hashlib.sha256(prefix.read_bytes()).hexdigest()

    def append(name, label, p, r):
        data["runs"].append({"name": name, "variant": label, "nvars": p.n,
            "nclauses": len(p.clauses), "literal_occurrences": sum(map(len, p.clauses)), **r})
        print(name, label, r["status"], r["reason"], r["stats"]["charged_work"],
              round(r["elapsed_seconds"], 5), "common", r["stats"].get("common_paid_work", 0),
              "table-rank", r["stats"].get("table_affine_rank_gain", 0), flush=True)
        args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")

    for name in ("EB-JOINT-24", "EB-RANDOM-3CNF-40"):
        raw = (args.native_dir / (name + ".cnf")).read_bytes()
        p = from_dimacs(raw.decode())
        data.setdefault("native_CNF_sha256", {})[name] = hashlib.sha256(raw).hexdigest()
        baseline = nc01_baseline(p, args.depth, args.work_cap, args.global_seconds)
        assert baseline["status"] in ("UNSAT", "UNKNOWN")
        append(name, "NC01-fixed-degree-complement", p, baseline)
        for kind, quantum in (("work", 25_000), ("wall", 0.005)):
            kwargs = {"schedule": "local", "quantum_kind": kind, "quantum": quantum,
                      "work_cap": args.work_cap, "global_seconds": args.global_seconds}
            for label, solver in (
                ("NC02-" + kind, SwitchingSolver(**kwargs)),
                ("NC03-common-" + kind, CommonClosureSolver(tables=False, **kwargs)),
                ("NC03-table-" + kind, CommonClosureSolver(tables=True, **kwargs))):
                r = solver.solve(p, args.depth)
                assert r["status"] in ("UNSAT", "UNKNOWN")
                append(name, label, p, r)
    for odd in (False, True):
        p = gate_control(odd)
        for label, solver in (
            ("NC02", SwitchingSolver(global_seconds=0)),
            ("NC03-common", CommonClosureSolver(tables=False, global_seconds=0)),
            ("NC03-table", CommonClosureSolver(tables=True, global_seconds=0))):
            append("AND-OR-" + ("odd" if odd else "even"), label, p, solver.solve(p, 0))
    for stages in (4, 16):
        p = chain(stages)
        for label, solver in (
            ("NC02", SwitchingSolver(global_seconds=args.global_seconds, work_cap=args.work_cap)),
            ("NC03-common", CommonClosureSolver(tables=False, global_seconds=args.global_seconds,
                                                work_cap=args.work_cap)),
            ("NC03-table", CommonClosureSolver(tables=True, global_seconds=args.global_seconds,
                                               work_cap=args.work_cap))):
            append("guard-chain-" + str(stages), label, p, solver.solve(p, 1))
    data["aggregate"] = {"benchmark_selected_work": sum(r["stats"]["charged_work"] for r in data["runs"]),
                         "benchmark_elapsed_seconds": sum(r["elapsed_seconds"] for r in data["runs"])}
    args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    print("Saved", args.out)


if __name__ == "__main__":
    main()
