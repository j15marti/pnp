#!/usr/bin/env python3
"""Exact complement symmetry nested inside guarded CNF/XOR closure.

Run from any directory with Python 3.10+ (standard library only).
This imports nested_closure.py, never changes it, and writes symmetry_results.json.
Selected operation counts are experimental counters, not a full bit-cost ledger.
"""
from __future__ import annotations

import argparse
from collections import Counter
import hashlib
from itertools import product
import json
from pathlib import Path
import random
import time

from nested_closure import (BudgetExceeded, Problem, Result, Solver, bits,
                            brute, evaluate, from_dimacs)


class SymmetrySolver(Solver):
    """Only a syntactically checked global complement automorphism is used."""

    def complement_invariant(self, p):
        self.tick(kind="symmetry_checks")
        self.tick(len(p.clauses) + len(p.xors), "symmetry_set_entries")
        clauses, rows = set(p.clauses), set(p.xors)
        for clause in p.clauses:
            self.tick(len(clause) + 1, "symmetry_literal_checks")
            if tuple(-lit for lit in clause) not in clauses:
                return False
        for mask, rhs in p.xors:
            self.tick(mask.bit_count() + 1, "symmetry_row_checks")
            if (mask, rhs ^ (mask.bit_count() & 1)) not in rows:
                return False
        return True

    def solve_inner(self, p, depth, stack=0):
        # An UNKNOWN result below a symmetry pin may contain facts that are
        # only true in that chosen orbit representative. They are never
        # exported as unconditional facts for the original residual.
        if self.complement_invariant(p):
            active = p.variables()
            self.tick(len(active), "symmetry_active_variables")
            if active:
                variable = active[0]
                self.stats["symmetry_pins"] += 1
                if len(self.events) < 100:
                    self.events.append({"type": "complement_orbit_pin", "variable": variable,
                                        "value": 0, "depth": depth, "stack": stack})
                pinned = self.restrict(p, {variable: 0})
                result = super().solve_inner(pinned, depth, stack)
                if result.status == "SAT":
                    return Result("SAT", {variable: 0, **result.values},
                                  "symmetry_representative_witness")
                if result.status == "UNSAT":
                    return Result("UNSAT", {}, "complement_orbit_refutation")
                self.stats["symmetry_unknown_fact_exports_suppressed"] += len(result.values)
                return Result("UNKNOWN", {}, "symmetry_representative_unresolved")
        return super().solve_inner(p, depth, stack)


def degree_permutation(p):
    """A fixed source-only bijection; it changes the existing ID guard order."""
    degree, work = Counter(), 0
    for clause in p.clauses:
        for literal in clause:
            degree[abs(literal)] += 1
            work += 1
    for mask, _ in p.xors:
        for v in bits(mask):
            degree[v] += 1
            work += 1
    ordered = sorted(range(1, p.n + 1), key=lambda v: (-degree[v], v))
    forward = {old: new for new, old in enumerate(ordered, 1)}
    reverse = {new: old for old, new in forward.items()}
    clauses = [[forward[abs(l)] if l > 0 else -forward[abs(l)] for l in c]
               for c in p.clauses]
    rows = [(sum(1 << (forward[v] - 1) for v in bits(mask)), rhs)
            for mask, rhs in p.xors]
    work += sum(map(len, p.clauses)) + sum(m.bit_count() for m, _ in p.xors)
    # Explicit conservative comparison allowance; no free sorting claim.
    work += p.n * max(1, p.n.bit_length())
    return Problem.make(p.n, clauses, rows), forward, reverse, work


def solve_with_permutation_charge(solver, p, depth, permutation_work=0):
    """Charge the fixed input permutation without letting a tiny cap crash."""
    try:
        if permutation_work:
            solver.tick(permutation_work, "variable_permutation_work")
    except BudgetExceeded:
        result = {"status": "UNKNOWN", "reason": "charged_work_cap",
                  "depth": depth, "model": None, "forced": {},
                  "seconds": 0.0, "stats": dict(sorted(solver.stats.items()))}
    else:
        result = solver.solve(p, depth)
    # Solver.solve starts its timer after the fixed permutation is created
    # and charged. Native normalization/export wall time is separate too.
    result["solver_seconds_excludes_permutation"] = result.pop("seconds")
    return result


def verify():
    rng = random.Random(2911202607)
    checked, answers = 0, 0
    for i in range(48):
        n = 3 + i % 4
        cs = []
        for _ in range(2 + i % 8):
            scope = rng.sample(range(1, n + 1), min(3, n))
            c = tuple(v if rng.randrange(2) else -v for v in scope)
            cs.extend((c, tuple(-v for v in c)))
        xors = []
        if i % 3 == 0:
            scope = rng.sample(range(1, n + 1), 2)
            xors.append((sum(1 << (v - 1) for v in scope), rng.randrange(2)))
        p = Problem.make(n, cs, xors)
        assert SymmetrySolver().complement_invariant(p)
        for values in product((0, 1), repeat=n):
            a = dict(enumerate(values, 1))
            b = {v: 1 - val for v, val in a.items()}
            assert evaluate(p, a) == evaluate(p, b)
            checked += 1
        reference = brute(p)
        for depth in (0, 1, 2):
            r = SymmetrySolver().solve(p, depth)
            if r["status"] != "UNKNOWN":
                assert r["status"] == reference
                answers += 1
        q, _, reverse, _ = degree_permutation(p)
        assert brute(q) == reference
        rr = SymmetrySolver().solve(q, 2)
        if rr["status"] == "SAT":
            assert evaluate(p, {reverse[int(v)]: val for v, val in rr["model"].items()})
    leak = Problem.make(6, [(-1, 2), (1, -2), (3, 4, 5, 6), (-3, -4, -5, -6)])
    r = SymmetrySolver().solve(leak, 0)
    assert r["status"] == "UNKNOWN" and not r["forced"], r
    nonsymmetric = Problem.make(3, [(1, 2, 3)])
    assert not SymmetrySolver().complement_invariant(nonsymmetric)
    oddxor = Problem.make(3, [], [(0b111, 0)])
    assert not SymmetrySolver().complement_invariant(oddxor)
    return {"paired_small_instances": 48, "semantic_complement_checks": checked,
            "depth_comparisons": 144, "conclusive_sound_answers": answers,
            "wrong_decisions": 0, "unknown_forced_fact_leak_regression": "PASS",
            "noninvariant_clause_and_odd_xor_rejections": "PASS"}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--native-dir", type=Path,
                        default=Path(__file__).parent.parent / "native_output")
    parser.add_argument("--out", type=Path,
                        default=Path(__file__).with_name("symmetry_results.json"))
    parser.add_argument("--work-cap", type=int, default=2_000_000)
    args = parser.parse_args()
    prefix_file = args.native_dir / "native_intake_results.json"
    prefix = json.loads(prefix_file.read_text())
    metadata = {x["id"]: x for x in prefix["exports"]}
    baseline = {"EB-" + x["id"]: x for x in prefix["baseline"]}
    data = {"schema": "nested-complement-symmetry-v1", "source_only": True,
            "base_solver_sha256": hashlib.sha256(Path(__file__).with_name("nested_closure.py").read_bytes()).hexdigest(),
            "experiment_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
            "native_prefix_sha256": hashlib.sha256(prefix_file.read_bytes()).hexdigest(),
            "work_cap_per_solver_run": args.work_cap,
            "scope": "Same native exact projections; complement symmetry and optional fixed occurrence-degree variable permutation. No native baseline search hints are used.",
            "accounting": "Selected operation counters include failed symmetry checks, every restriction, guarded solve, cache use, and fixed variable permutation. Original native prefix is retained separately with its existing units; these are not a complete bit-cost or memory ledger.",
            "timing_scope": "solver_seconds_excludes_permutation measures Solver.solve wall time only. It excludes native preprocessing, projection/export, experiment verification, fixed permutation construction and its initial charge. A cap reached during that initial charge records zero solver seconds.",
            "symmetry_proof": "Global complement preserves CNF if negating every clause permutes the clause set. It maps XOR(mask,rhs) to XOR(mask,rhs xor popcount(mask)%2). If that transformation permutes the row set, complement is an involutive automorphism. Every nonempty solution orbit has one representative with any selected active variable zero. UNSAT of that representative implies UNSAT of the residual. Its SAT model is already a residual model. UNKNOWN exports no representative-only forced facts.",
            "verification": verify(), "inputs": {}, "runs": []}
    for name in ("EB-JOINT-24", "EB-RANDOM-3CNF-40"):
        raw = (args.native_dir / (name + ".cnf")).read_bytes()
        p = from_dimacs(raw.decode())
        assert hashlib.sha256(raw).hexdigest() == metadata[name]["cnf_sha256"]
        data["inputs"][name] = {**metadata[name],
            "native_prefix_counters": {k: v for k, v in baseline[name].items() if k != "tree"},
            "native_map_sha256": hashlib.sha256((args.native_dir / (name + ".json")).read_bytes()).hexdigest()}
        for order in ("source_id", "fixed_occurrence_degree"):
            if order == "source_id":
                q, mapping, reverse, perm_work = p, {}, {}, 0
            else:
                q, mapping, reverse, perm_work = degree_permutation(p)
            for use_symmetry in (False, True):
                for depth in (1, 2, 3):
                    solver = (SymmetrySolver if use_symmetry else Solver)(args.work_cap)
                    r = solve_with_permutation_charge(solver, q, depth, perm_work)
                    if r["status"] == "SAT" and reverse:
                        model = {reverse[int(v)]: value for v, value in r["model"].items()}
                        assert evaluate(p, model)
                        r["source_model"] = model
                    if r["status"] != "UNKNOWN":
                        assert r["status"] == baseline[name]["decision"]
                    row = {"name": name, "order": order, "symmetry": use_symmetry,
                           "mapping_original_to_run": mapping,
                           "prefix_cnf_equivalence_checks": metadata[name]["factor_cnf_equivalence_checks"],
                           **r, "events": solver.events}
                    data["runs"].append(row)
                    print(name, order, "sym" if use_symmetry else "base", depth,
                          r["status"], r["stats"].get("charged_work"),
                          "states", r["stats"].get("distinct_expanded_states"),
                          "pins", r["stats"].get("symmetry_pins", 0), flush=True)
        args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    print("Saved", args.out)


if __name__ == "__main__":
    main()
