#!/usr/bin/env python3
"""NC02: switch exact techniques inside recursively nested SAT closure.

Uses only Python's standard library plus the adjacent, unchanged NC01 module.
Timeouts restart a technique with completed caches; suspended Python stacks are
not resumed.  One inherited global budget pays for every lane and descendant.
"""
from __future__ import annotations

import argparse
from collections import Counter
from dataclasses import dataclass, field
import hashlib
import json
from pathlib import Path
import random
import sys
import time

BASE = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE / "nesting_experiment"))
from nested_closure import (BudgetExceeded, Problem, Result, Solver, bits, brute, chain,
                            evaluate, from_dimacs, guard_cube, random_problem)
from symmetry_ablation import SymmetrySolver, degree_permutation


@dataclass(frozen=True)
class Profile:
    name: str
    parity: bool
    binary: bool
    symmetry: bool
    components: bool
    degree_order: bool


PROFILES = (
    Profile("affine", True, False, False, False, False),
    Profile("implication", False, True, False, False, False),
    Profile("symmetry", True, True, True, False, False),
    Profile("component_degree", True, True, False, True, True),
)


class GlobalExpired(Exception):
    def __init__(self, reason):
        self.reason = reason


class SliceExpired(Exception):
    def __init__(self, owner, reason, work_overrun, time_overrun):
        self.owner = owner
        self.reason = reason
        self.work_overrun = work_overrun
        self.time_overrun = time_overrun


@dataclass
class Frame:
    ident: int
    level: int
    profile: Profile
    start_work: int
    start_time: float
    work_end: int | None
    deadline: float | None
    cycle: int


@dataclass
class NodeState:
    original: Problem
    current: Problem
    forced: dict[int, int] = field(default_factory=dict)
    revision: int = 0
    ident: int = 0


class SwitchingSolver(Solver):
    def __init__(self, *, schedule="local", fixed_profile=0, work_cap=2_000_000,
                 global_seconds=10.0, quantum_kind="work", quantum=25_000,
                 event_limit=160, start_policy="reset"):
        super().__init__(work_limit=work_cap)
        assert schedule in ("fixed", "local", "top")
        assert quantum_kind in ("work", "wall")
        assert start_policy in ("reset", "inherit")
        assert quantum > 0 and work_cap > 0
        self.schedule = schedule
        self.start_policy = start_policy
        self.fixed_profile = fixed_profile
        self.global_seconds = global_seconds
        self.quantum_kind = quantum_kind
        self.quantum = quantum
        self.event_limit = event_limit
        self.frames = []
        self.frame_sequence = 0
        self.state_sequence = 0
        self.decision_cache = {}
        self.closure_cache = {}
        self.reduction_cache = {}
        self.mode_work = Counter()
        self.event_totals = Counter()
        self.events = []
        self.first_nested_timeout = None
        self.first_nested_switch = None
        self.last_timeout_by_state = {}
        self.start = None
        self.global_deadline = None

    @property
    def profile(self):
        return self.frames[-1].profile if self.frames else PROFILES[self.fixed_profile]

    def record(self, kind, **fields):
        now = time.perf_counter()
        event = {"event": kind, "work": self.stats["charged_work"],
                 "elapsed": now - self.start if self.start is not None else 0.0,
                 **fields}
        self.event_totals[kind] += 1
        if len(self.events) < self.event_limit:
            self.events.append(event)
        if kind == "slice_timeout" and fields.get("level", 0) >= 1:
            if self.first_nested_timeout is None:
                self.first_nested_timeout = event
        if kind == "slice_timeout":
            self.last_timeout_by_state[fields["state"]] = event
        if kind == "tactic_start" and fields.get("state") in self.last_timeout_by_state:
            previous = self.last_timeout_by_state.pop(fields["state"])
            if previous["lane"] != fields["lane"]:
                self.stats["timeout_lane_switches"] += 1
                if fields.get("level", 0) >= 1:
                    self.stats["nested_timeout_lane_switches"] += 1
                    if self.first_nested_switch is None:
                        self.first_nested_switch = {"from": previous, "to": event}

    def tick(self, amount=1, kind="work"):
        self.stats["charged_work"] += amount
        if kind != "work":
            self.stats[kind] += amount
        self.mode_work[self.profile.name if self.frames else "dispatcher"] += amount
        current = self.stats["charged_work"]
        now = time.perf_counter()
        if current > self.limit:
            raise GlobalExpired("global_work_cap")
        if self.global_deadline is not None and now >= self.global_deadline:
            raise GlobalExpired("global_wall_cap")
        # Outer deadline owns an ancestor expiry.  It must unwind to that
        # dispatcher, never repeatedly restart an already-expired child.
        for frame in self.frames:
            work_expired = frame.work_end is not None and current > frame.work_end
            time_expired = frame.deadline is not None and now >= frame.deadline
            if work_expired or time_expired:
                raise SliceExpired(frame.ident,
                    "work_slice" if work_expired else "wall_slice",
                    max(0, current - frame.work_end) if frame.work_end is not None else 0,
                    max(0.0, now - frame.deadline) if frame.deadline is not None else 0.0)

    def complement_invariant(self, p):
        self.tick(len(p.clauses) + len(p.xors), "symmetry_set_entries")
        cs, xs = set(p.clauses), set(p.xors)
        for c in p.clauses:
            self.tick(len(c) + 1, "symmetry_literal_checks")
            if tuple(-lit for lit in c) not in cs:
                return False
        for mask, rhs in p.xors:
            self.tick(mask.bit_count() + 1, "symmetry_row_checks")
            if (mask, rhs ^ (mask.bit_count() & 1)) not in xs:
                return False
        return True

    def close_profile(self, problem):
        profile = self.profile
        ckey = (problem.key(), profile.parity, profile.binary)
        self.tick(kind="closure_cache_queries")
        if ckey in self.closure_cache:
            self.stats["completed_closure_cache_hits"] += 1
            return self.closure_cache[ckey]
        p, vals = problem, {}
        while True:
            self.tick(kind="closure_rounds")
            if () in p.clauses:
                output = p, vals, "UNSAT", "empty_clause"
                break
            units = {}
            conflict = False
            for c in p.clauses:
                self.tick(kind="clause_visits")
                if len(c) == 1:
                    v, val = abs(c[0]), int(c[0] > 0)
                    if v in units and units[v] != val:
                        conflict = True
                    units[v] = val
            if conflict:
                output = p, vals, "UNSAT", "opposite_units"
                break
            if units:
                vals.update(units)
                self.stats["unit_assignments"] += len(units)
                p = self.restrict(p, units)
                continue
            if profile.parity:
                p = self.extract_xor(p)
            rows = self.ge(p.xors)
            if rows is None:
                output = p, vals, "UNSAT", "affine_contradiction"
                break
            p = Problem.make(p.n, p.clauses, rows)
            units = {m.bit_length(): rhs for m, rhs in rows if m.bit_count() == 1}
            if units:
                vals.update(units)
                self.stats["affine_forced_units"] += len(units)
                p = self.restrict(p, units)
                continue
            if not p.clauses:
                model = {v: 0 for v in p.variables()}
                for mask, rhs in rows:
                    model[(mask & -mask).bit_length()] = rhs
                vals.update(model)
                output = p, vals, "SAT", "affine_terminal"
                break
            if profile.binary:
                forces, extra, _ = self.binary_close(p)
                if forces is None:
                    output = p, vals, "UNSAT", "binary_contradiction"
                    break
                if forces:
                    vals.update(forces)
                    self.stats["binary_forced_units"] += len(forces)
                    p = self.restrict(p, forces)
                    continue
                new_rows = self.ge((*p.xors, *extra))
                if new_rows is None:
                    output = p, vals, "UNSAT", "scc_affine_contradiction"
                    break
                if new_rows != p.xors:
                    p = Problem.make(p.n, p.clauses, new_rows)
                    self.stats["scc_affine_exports"] += len(extra)
                    continue
            # Exact terminals are shared by every profile; mixed-system
            # binary inference is optional and genuinely differs by lane.
            if (all(len(c) <= 2 for c in p.clauses)
                    and all(m.bit_count() <= 2 for m, _ in p.xors)):
                model = self.binary_model(p)
                if model is None:
                    output = p, vals, "UNSAT", "binary_terminal_refutation"
                else:
                    vals.update(model)
                    output = p, vals, "SAT", "binary_terminal"
                break
            output = p, vals, "UNKNOWN", "profile_fixed_point"
            break
        # Commit only a fully completed closure, never a timed-out stack.
        self.closure_cache[ckey] = output
        return output

    def retain_reduction(self, state, q, forced):
        changed = q.key() != state.current.key() or any(
            v not in state.forced for v in forced)
        for v, val in forced.items():
            assert v not in state.forced or state.forced[v] == val
        state.current = q
        state.forced.update(forced)
        if changed:
            state.revision += 1
            self.stats["completed_reductions_retained"] += 1
        self.reduction_cache[state.original.key()] = (q, dict(state.forced))

    def ordered_variables(self, p):
        active = p.variables()
        self.tick(len(active), "guard_variable_reads")
        if not self.profile.degree_order:
            return active
        degree = Counter()
        for c in p.clauses:
            for lit in c:
                self.tick(kind="guard_degree_visits")
                degree[abs(lit)] += 1
        for mask, _ in p.xors:
            for v in bits(mask):
                self.tick(kind="guard_degree_visits")
                degree[v] += 1
        self.tick(len(active) * max(1, len(active).bit_length()), "guard_sort_allowance")
        return sorted(active, key=lambda v: (-degree[v], v))

    def attempt(self, state, depth, level):
        profile = self.profile
        q, local, status, reason = self.close_profile(state.current)
        if status != "UNKNOWN":
            self.stats[status.lower() + "_terminals"] += 1
            return Result(status, {**state.forced, **local}, reason)
        self.retain_reduction(state, q, local)
        if profile.symmetry and self.complement_invariant(q):
            active = q.variables()
            self.tick(len(active), "symmetry_active_variables")
            if active:
                v = active[0]
                self.record("symmetry_pin", state=state.ident, level=level, lane=profile.name, variable=v)
                self.stats["symmetry_pins"] += 1
                r = self.solve_inner(self.restrict(q, {v: 0}), depth, level + 1)
                if r.status == "SAT":
                    return Result("SAT", {**state.forced, v: 0, **r.values},
                                  "complement_representative_witness")
                if r.status == "UNSAT":
                    return Result("UNSAT", {}, "complement_orbit_refutation")
                self.stats["symmetry_unknown_exports_suppressed"] += len(r.values)
                return Result("UNKNOWN", dict(state.forced),
                              "symmetry_representative_unresolved")
        if profile.components:
            parts = self.components(q)
            if len(parts) > 1:
                self.stats["component_splits"] += 1
                status, model, forced = "SAT", {}, {}
                for part in parts:
                    r = self.solve_inner(part, depth, level + 1)
                    if r.status == "UNSAT":
                        return Result("UNSAT", {}, "unsat_component")
                    model.update(r.values)
                    if r.status == "UNKNOWN":
                        status = "UNKNOWN"
                        forced.update(r.values)
                return Result(status, {**state.forced,
                    **(model if status == "SAT" else forced)}, "component_conjunction")
        if depth <= 0:
            return Result("UNKNOWN", dict(state.forced), "lookahead_depth_cap")
        for v in self.ordered_variables(q):
            self.tick(kind="guard_queries")
            self.record("guard", state=state.ident, level=level, lane=profile.name, variable=v,
                        remaining_depth=depth)
            children = []
            for val in (0, 1):
                r = self.solve_inner(self.restrict(q, {v: val}), depth - 1, level + 1)
                if r.status == "SAT":
                    return Result("SAT", {**state.forced, v: val, **r.values}, r.reason)
                children.append(r)
            a, b = children
            if a.status == b.status == "UNSAT":
                self.stats["exhaustive_guard_refutations"] += 1
                return Result("UNSAT", {}, "both_guard_values_refuted")
            if a.status == "UNSAT" or b.status == "UNSAT":
                val = int(a.status == "UNSAT")
                self.stats["failed_literal_assignments"] += 1
                reduced = self.restrict(q, {v: val})
                self.retain_reduction(state, reduced, {v: val})
                r = self.solve_inner(reduced, depth, level + 1)
                return Result(r.status, {**state.forced, **r.values}, r.reason)
            common = {u: val for u, val in a.values.items()
                      if u != v and b.values.get(u) == val}
            if common:
                self.stats["cross_branch_common_units"] += len(common)
                reduced = self.restrict(q, common)
                self.retain_reduction(state, reduced, common)
                r = self.solve_inner(reduced, depth, level + 1)
                return Result(r.status, {**state.forced, **r.values}, r.reason)
        return Result("UNKNOWN", dict(state.forced), "all_profile_guards_stalled")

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
        if self.schedule == "fixed":
            profiles = (PROFILES[self.fixed_profile],)
            timed = False
        elif self.schedule == "top" and stack > 0:
            profiles = (self.profile,)
            timed = False
        else:
            profiles, timed = PROFILES, True
            if self.start_policy == "inherit" and stack > 0 and self.frames:
                first = PROFILES.index(self.profile)
                profiles = PROFILES[first:] + PROFILES[:first]
        done_at_revision = {}
        cycle = 0
        while True:
            for profile in profiles:
                if done_at_revision.get(profile.name) == state.revision:
                    continue
                self.tick(kind="tactic_dispatches")
                self.frame_sequence += 1
                now = time.perf_counter()
                # Leaves get the base quantum.  Ancestors receive larger
                # slices so a child can switch before an ancestor expires.
                scale = (2 ** max(0, depth)) * (2 ** cycle)
                allowance = self.quantum * scale
                frame = Frame(self.frame_sequence, stack, profile,
                              self.stats["charged_work"], now,
                              self.stats["charged_work"] + int(allowance)
                                  if timed and self.quantum_kind == "work" else None,
                              now + allowance
                                  if timed and self.quantum_kind == "wall" else None,
                              cycle)
                self.record("tactic_start", state=state.ident, frame=frame.ident, level=stack,
                            lane=profile.name, cycle=cycle, remaining_depth=depth,
                            allowance=allowance if timed else None,
                            quantum_kind=self.quantum_kind if timed else None)
                self.frames.append(frame)
                try:
                    r = self.attempt(state, depth, stack)
                    # Catch deadline expiry even if the final expensive
                    # operation contained no internal cooperative check.
                    self.tick(kind="tactic_completion_checks")
                except SliceExpired as exc:
                    if exc.owner != frame.ident:
                        self.stats["ancestor_timeout_unwinds"] += 1
                        raise
                    self.stats["slice_timeouts"] += 1
                    self.stats["slice_timeout_level_" + str(stack)] += 1
                    self.record("slice_timeout", state=state.ident, frame=frame.ident, level=stack,
                                lane=profile.name, cause=exc.reason, cycle=cycle,
                                work_overrun=exc.work_overrun,
                                wall_overrun=exc.time_overrun,
                                trial_work=self.stats["charged_work"] - frame.start_work,
                                trial_elapsed=time.perf_counter() - frame.start_time)
                    continue
                finally:
                    popped = self.frames.pop()
                    assert popped.ident == frame.ident
                if r.status != "UNKNOWN":
                    self.decision_cache[key] = r
                    self.record("state_decision", state=state.ident, level=stack, lane=profile.name,
                                status=r.status, reason=r.reason)
                    return r
                # Only entailed facts survive UNKNOWN.  A symmetry choice
                # was suppressed in attempt() before reaching this point.
                new = {v: val for v, val in r.values.items() if v not in state.forced}
                if new:
                    reduced = self.restrict(state.current, new)
                    self.retain_reduction(state, reduced, new)
                done_at_revision[profile.name] = state.revision
            if all(done_at_revision.get(x.name) == state.revision for x in profiles):
                return Result("UNKNOWN", dict(state.forced), "all_lanes_stalled")
            cycle += 1
            self.stats["geometric_retry_rounds"] += 1
            self.record("geometric_retry", state=state.ident, level=stack, cycle=cycle)

    def solve(self, p, depth):
        self.start = time.perf_counter()
        self.global_deadline = (self.start + self.global_seconds
                                if self.global_seconds and self.global_seconds > 0 else None)
        try:
            r = self.solve_inner(p, depth)
            if r.status == "SAT":
                model = {v: r.values.get(v, 0) for v in range(1, p.n + 1)}
                for c in p.clauses:
                    self.tick(len(c), "witness_literal_checks")
                for mask, _ in p.xors:
                    self.tick(mask.bit_count(), "witness_xor_checks")
                assert evaluate(p, model), "invalid source witness"
                self.tick(kind="witness_final_check")
                r.values = model
                self.stats["source_witnesses_verified"] += 1
        except GlobalExpired as exc:
            self.record("global_timeout", cause=exc.reason)
            r = Result("UNKNOWN", {}, exc.reason)
        elapsed = time.perf_counter() - self.start
        assert not self.frames
        assert sum(self.mode_work.values()) == self.stats["charged_work"]
        return {"status": r.status, "reason": r.reason, "depth": depth,
                "model": r.values if r.status == "SAT" else None,
                "forced": r.values if r.status == "UNKNOWN" else None,
                "elapsed_seconds": elapsed, "schedule": self.schedule,
                "start_policy": self.start_policy,
                "fixed_profile": PROFILES[self.fixed_profile].name,
                "quantum_kind": self.quantum_kind, "base_quantum": self.quantum,
                "global_work_cap": self.limit, "global_seconds": self.global_seconds,
                "global_wall_overrun": max(0.0, elapsed - self.global_seconds)
                    if self.global_seconds else 0.0,
                "stats": dict(sorted(self.stats.items())),
                "exclusive_work_by_lane": dict(self.mode_work),
                "event_totals": dict(self.event_totals), "events": self.events,
                "first_nested_timeout": self.first_nested_timeout,
                "first_nested_switch": self.first_nested_switch,
                "cache_sizes": {"decisions": len(self.decision_cache),
                                "closures": len(self.closure_cache),
                                "reductions": len(self.reduction_cache)}}


class TimedNC01Baseline(SymmetrySolver):
    """Unchanged NC01 method with one inherited global wall clock added."""
    def __init__(self, work_cap, start, global_seconds):
        super().__init__(work_cap)
        self.outer_start = start
        self.outer_seconds = global_seconds

    def tick(self, amount=1, kind="work"):
        super().tick(amount, kind)
        if self.outer_seconds and time.perf_counter() - self.outer_start >= self.outer_seconds:
            raise GlobalExpired("global_wall_cap")


def nc01_baseline(p, depth, work_cap, global_seconds):
    start = time.perf_counter()
    solver = TimedNC01Baseline(work_cap, start, global_seconds)
    try:
        q, _, reverse, permutation_work = degree_permutation(p)
        solver.tick(permutation_work, "fixed_permutation_work")
        r = solver.solve(q, depth)
        if r["status"] == "SAT":
            model = {reverse[int(v)]: val for v, val in r["model"].items()}
            for c in p.clauses:
                solver.tick(len(c), "source_witness_literal_checks")
            for mask, _ in p.xors:
                solver.tick(mask.bit_count(), "source_witness_xor_checks")
            assert evaluate(p, model)
            r["model"] = model
        elif r["status"] == "UNKNOWN":
            r["forced"] = {reverse[int(v)]: val for v, val in (r.get("forced") or {}).items()}
    except (GlobalExpired, BudgetExceeded) as exc:
        r = {"status": "UNKNOWN", "reason": getattr(exc, "reason", "global_work_cap"),
             "model": None, "forced": {}}
    elapsed = time.perf_counter() - start
    return {**r, "depth": depth, "schedule": "fixed_NC01",
            "fixed_profile": "fixed_degree_permutation_plus_complement",
            "global_work_cap": work_cap, "global_seconds": global_seconds,
            "elapsed_seconds": elapsed, "global_wall_overrun":
                max(0.0, elapsed - global_seconds) if global_seconds else 0.0,
            "stats": dict(solver.stats),
            "exclusive_work_by_lane": {"NC01_degree_complement": solver.stats["charged_work"]},
            "first_nested_timeout": None, "events": [], "event_totals": {},
            "accounting_note": "Includes fixed permutation and source witness remapping/check; independent fixed run, no shared caches with other configurations"}


def controls(work_cap):
    validation_started = time.perf_counter()
    rng = random.Random(2911202602)
    tests, comparisons, unknown = [], 0, 0
    selected_work = 0
    for i in range(24):
        n = 4 + i % 4
        p = random_problem(rng, n, 4 * n, planted=(i % 2 == 0))
        if i % 3 == 0:
            vs = rng.sample(range(1, n + 1), 2)
            p = Problem.make(n, p.clauses,
                [(sum(1 << (v - 1) for v in vs), rng.randrange(2))])
        tests.append((p, brute(p)))
    # A symmetry representative can force x1=x2=0 without those being
    # entailed by the unpinned, still-unresolved problem.
    leak = Problem.make(6, [(-1, 2), (1, -2), (3, 4, 5, 6), (-3, -4, -5, -6)])
    tests.append((leak, brute(leak)))
    for p, reference in tests:
        configs = [{"schedule": "fixed", "fixed_profile": k} for k in range(4)]
        configs += [{"schedule": s, "quantum": 50} for s in ("local", "top")]
        for config in configs:
            r = SwitchingSolver(work_cap=min(work_cap, 200_000),
                                global_seconds=0, **config).solve(p, 2)
            comparisons += 1
            selected_work += r["stats"]["charged_work"]
            if r["status"] != "UNKNOWN":
                assert r["status"] == reference, (config, r, reference)
            else:
                unknown += 1
                if reference == "SAT" and r["forced"]:
                    for x in range(1 << p.n):
                        vals = {v: (x >> (v - 1)) & 1 for v in range(1, p.n + 1)}
                        if evaluate(p, vals):
                            assert all(vals[v] == val for v, val in r["forced"].items())
    leak_result = SwitchingSolver(schedule="fixed", fixed_profile=2,
                                  global_seconds=0).solve(leak, 0)
    assert leak_result["status"] == "UNKNOWN" and not leak_result["forced"]
    selected_work += leak_result["stats"]["charged_work"]
    return {"small_instances": len(tests), "comparisons": comparisons,
            "UNKNOWN": unknown, "wrong_decisions": 0,
            "aggregate_solver_charged_work": selected_work,
            "validation_elapsed_seconds": time.perf_counter() - validation_started,
            "validation_timing_scope": "Includes separate brute-force references and solver verification; selected-work sum counts solver calls plus the additional symmetry leak regression",
            "symmetry_unknown_fact_leak_test": "PASS"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path(__file__).with_name("results.json"))
    ap.add_argument("--native-dir", type=Path, default=BASE / "native_output")
    ap.add_argument("--work-cap", type=int, default=2_000_000)
    ap.add_argument("--global-seconds", type=float, default=10.0)
    ap.add_argument("--depth", type=int, default=3)
    ap.add_argument("--quick", action="store_true")
    ap.add_argument("--inherit-ablation", action="store_true",
                    help="Only native local/inherit q=25000 and wall=0.005 comparisons")
    ap.add_argument("--input", type=Path, help="Single DIMACS CNF instead of benchmark suite")
    ap.add_argument("--schedule", choices=("fixed", "local", "top"), default="local")
    ap.add_argument("--fixed-profile", choices=tuple(p.name for p in PROFILES), default="affine")
    ap.add_argument("--quantum-kind", choices=("work", "wall"), default="work")
    ap.add_argument("--quantum", type=float, default=25_000,
                    help="Selected operations in work mode, seconds in wall mode")
    ap.add_argument("--start-policy", choices=("reset", "inherit"), default="reset")
    args = ap.parse_args()
    if args.input:
        raw = args.input.read_bytes()
        p = from_dimacs(raw.decode())
        r = SwitchingSolver(schedule=args.schedule,
                            fixed_profile=next(i for i, p in enumerate(PROFILES)
                                               if p.name == args.fixed_profile),
                            work_cap=args.work_cap, global_seconds=args.global_seconds,
                            quantum_kind=args.quantum_kind, quantum=args.quantum,
                            start_policy=args.start_policy).solve(p, args.depth)
        output = {"schema": "NC02-single-run-v1", "source_sha256": hashlib.sha256(raw).hexdigest(),
                  "source_bytes": len(raw), "nvars": p.n, "nclauses": len(p.clauses), **r}
        args.out.write_text(json.dumps(output, indent=2, sort_keys=True) + "\n")
        print(r["status"], r["reason"], r["stats"]["charged_work"], "Saved", args.out)
        return
    data = {"schema": "NC02-timeout-switching-v1", "source_only": True,
            "scope": "Local switching of exact partial methods inside nested residuals; no universal closure claim",
            "continuation": "restart with completed closures, reductions and decisions; no suspended-stack continuation",
            "budget": "One shared cap per instance-run: selected operations and optional monotonic wall deadline across every lane and descendant. Benchmark configurations are independent repeated runs, all retained in the experiment ledger.",
            "quantum": "base quantum times 2^remaining_lookahead_depth times 2^retry_cycle; ancestor deadlines remain active",
            "accounting": "Exclusive lane-work totals sum to global selected-work count. Ancestor inclusive deadlines do not double-charge descendant work. Selected counters are not a full bit-complexity or cumulative-memory ledger.",
            "profiles": [vars(x) for x in PROFILES], "runs": [],
            "source_hashes": {"NC01": hashlib.sha256((BASE / "nesting_experiment" / "nested_closure.py").read_bytes()).hexdigest(),
                              "NC01_symmetry": hashlib.sha256((BASE / "nesting_experiment" / "symmetry_ablation.py").read_bytes()).hexdigest(),
                              "NC02": hashlib.sha256(Path(__file__).read_bytes()).hexdigest()},
            "verification": controls(args.work_cap)}
    prefix_path = args.native_dir / "native_intake_results.json"
    if prefix_path.exists():
        prefix = json.loads(prefix_path.read_text())
        data["native_prefix"] = {"sha256": hashlib.sha256(prefix_path.read_bytes()).hexdigest(),
                                 "exports": prefix.get("exports"),
                                 "baseline": [{k: v for k, v in x.items() if k != "tree"}
                                              for x in prefix.get("baseline", [])]}
    configs = [{"schedule": "fixed", "fixed_profile": k} for k in range(4)]
    for q in ((25_000,) if args.quick else (5_000, 25_000, 100_000)):
        configs += [{"schedule": s, "quantum_kind": "work", "quantum": q}
                    for s in ("local", "top")]
    for q in ((0.005,) if args.quick else (0.005, 0.025)):
        configs += [{"schedule": s, "quantum_kind": "wall", "quantum": q}
                    for s in ("local", "top")]
    if args.inherit_ablation:
        configs = [{"schedule": "local", "start_policy": "inherit",
                    "quantum_kind": "work", "quantum": 25_000},
                   {"schedule": "local", "start_policy": "inherit",
                    "quantum_kind": "wall", "quantum": 0.005}]

    def run(name, p, config, depth=args.depth, reference=None):
        r = SwitchingSolver(work_cap=args.work_cap, global_seconds=args.global_seconds,
                            **config).solve(p, depth)
        if reference and r["status"] != "UNKNOWN":
            assert r["status"] == reference, (name, config, r)
        row = {"name": name, "nvars": p.n, "nclauses": len(p.clauses),
               "literal_occurrences": sum(map(len, p.clauses)), **r}
        data["runs"].append(row)
        print(name, config, r["status"], r["reason"],
              "work", r["stats"].get("charged_work"),
              "seconds", round(r["elapsed_seconds"], 4),
              "nested-timeout", r["first_nested_timeout"] is not None, flush=True)
        args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")

    for stem in ("EB-JOINT-24", "EB-RANDOM-3CNF-40"):
        path = args.native_dir / (stem + ".cnf")
        if path.exists():
            raw = path.read_bytes()
            data.setdefault("native_input_hashes", {})[stem] = hashlib.sha256(raw).hexdigest()
            p = from_dimacs(raw.decode())
            for baseline_depth in (() if args.inherit_ablation else (2, 3)):
                baseline_row = nc01_baseline(p, baseline_depth, args.work_cap, args.global_seconds)
                assert baseline_row["status"] in ("UNSAT", "UNKNOWN")
                data["runs"].append({"name": stem, "nvars": p.n,
                    "nclauses": len(p.clauses), "literal_occurrences": sum(map(len, p.clauses)),
                    **baseline_row})
                print(stem, "NC01_degree_complement", baseline_depth,
                      baseline_row["status"], baseline_row["stats"].get("charged_work"), flush=True)
            for config in configs:
                run(stem, p, config, reference="UNSAT")
    if args.inherit_ablation:
        data["aggregate"] = {"benchmark_charged_work": sum(r["stats"]["charged_work"] for r in data["runs"]),
                             "benchmark_elapsed_seconds": sum(r["elapsed_seconds"] for r in data["runs"])}
        args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
        print("Saved", args.out, flush=True)
        return
    family_configs = [{"schedule": "fixed", "fixed_profile": 0},
                      {"schedule": "local", "quantum": 5_000},
                      {"schedule": "top", "quantum": 5_000}]
    for d in (4, 16, 32):
        for config in family_configs:
            run("guard-chain-" + str(d), chain(d), config, depth=1, reference="UNSAT")
    for sat in (False, True):
        p = guard_cube(3, not sat)
        for config in family_configs:
            run("guard-cube-3-" + ("SAT" if sat else "UNSAT"), p, config,
                depth=3, reference="SAT" if sat else "UNSAT")
    data["aggregate"] = {"benchmark_charged_work": sum(r["stats"]["charged_work"] for r in data["runs"]),
                         "benchmark_elapsed_seconds": sum(r["elapsed_seconds"] for r in data["runs"])}
    args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    print("Saved", args.out, flush=True)


if __name__ == "__main__":
    main()
