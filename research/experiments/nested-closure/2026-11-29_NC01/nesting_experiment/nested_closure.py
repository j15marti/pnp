#!/usr/bin/env python3
"""Reproducible, deliberately partial nested CNF/XOR closure experiment.

Python 3.10+, standard library only.  A SAT/UNSAT return is sound; UNKNOWN
means the requested depth or charged work budget was insufficient.  There
is no universal polynomial-time claim.  Run this file to reproduce JSON.
"""
from __future__ import annotations

import argparse
from collections import Counter, defaultdict
from dataclasses import dataclass
from itertools import combinations, product
import hashlib
import json
from pathlib import Path
import random
import time


Clause = tuple[int, ...]
Row = tuple[int, int]


def clean_clause(c):
    s = set(c)
    if any(-v in s for v in s):
        return None
    return tuple(sorted(s, key=lambda x: (abs(x), x)))


@dataclass(frozen=True)
class Problem:
    n: int
    clauses: tuple[Clause, ...] = ()
    xors: tuple[Row, ...] = ()

    @staticmethod
    def make(n, clauses=(), xors=()):
        cs = [clean_clause(c) for c in clauses]
        return Problem(n, tuple(sorted(set(c for c in cs if c is not None))),
                       tuple(sorted(set((int(m), int(b) & 1) for m, b in xors))))

    def key(self):
        # Exact syntactic equality only.  No graph isomorphism oracle.
        return self.clauses, self.xors

    def variables(self):
        vs = {abs(v) for c in self.clauses for v in c}
        for m, _ in self.xors:
            vs.update(bits(m))
        return sorted(vs)


def bits(mask):
    while mask:
        b = mask & -mask
        yield b.bit_length()
        mask ^= b


@dataclass
class Result:
    status: str
    values: dict[int, int]
    reason: str = ""


class BudgetExceeded(Exception):
    pass


class Solver:
    def __init__(self, work_limit=2_000_000, share_binary_xor=True,
                 extract_max_scope=4, memo=True, decomposition=True):
        self.limit = work_limit
        self.share = share_binary_xor
        self.extract_max_scope = extract_max_scope
        self.memo = memo
        self.decomposition = decomposition
        self.stats = Counter()
        self.cache = {}
        self.events = []

    def tick(self, amount=1, kind="work"):
        self.stats["charged_work"] += amount
        if kind != "work":
            self.stats[kind] += amount
        if self.stats["charged_work"] > self.limit:
            raise BudgetExceeded

    def restrict(self, p, values):
        cs = []
        for c in p.clauses:
            out, sat = [], False
            for lit in c:
                self.tick(kind="literal_visits")
                v = abs(lit)
                if v in values:
                    if values[v] == int(lit > 0):
                        sat = True
                        break
                else:
                    out.append(lit)
            if not sat:
                cs.append(out)
        rows = []
        for m, rhs in p.xors:
            for v, val in values.items():
                self.tick(kind="row_substitutions")
                b = 1 << (v - 1)
                if m & b:
                    m ^= b
                    rhs ^= val
            rows.append((m, rhs))
        return Problem.make(p.n, cs, rows)

    def ge(self, rows):
        basis = {}
        for mask, rhs in rows:
            self.tick(kind="row_visits")
            while mask:
                p = mask & -mask
                self.tick(kind="gaussian_steps")
                if p in basis:
                    mask ^= basis[p][0]
                    rhs ^= basis[p][1]
                else:
                    basis[p] = (mask, rhs)
                    break
            if not mask and rhs:
                return None
        # Reduced row echelon form, so all affine-forced units are visible.
        for pivot in sorted(basis, reverse=True):
            row, rhs = basis[pivot]
            for p in sorted(basis):
                self.tick(kind="gaussian_steps")
                if p != pivot and basis[p][0] & pivot:
                    basis[p] = (basis[p][0] ^ row, basis[p][1] ^ rhs)
        return tuple(sorted(basis.values()))

    def extract_xor(self, p):
        groups = defaultdict(dict)
        for c in p.clauses:
            self.tick(kind="clause_visits")
            k = len(c)
            if 2 <= k <= self.extract_max_scope:
                scope = tuple(abs(v) for v in c)
                forbidden = sum((int(lit < 0) << j) for j, lit in enumerate(c))
                groups[scope][forbidden] = c
        rows, converted = list(p.xors), set()
        for scope, patterns in groups.items():
            k = len(scope)
            for parity in (0, 1):
                required = []
                for x in range(1 << k):
                    self.tick(kind="parity_pattern_checks")
                    if x.bit_count() % 2 == parity:
                        required.append(x)
                if all(x in patterns for x in required):
                    mask = sum(1 << (v - 1) for v in scope)
                    rows.append((mask, 1 - parity))
                    converted.update(patterns[x] for x in required)
                    self.stats["xor_blocks_extracted"] += 1
        if converted:
            return Problem.make(p.n, (c for c in p.clauses if c not in converted), rows)
        return p

    def binary_graph(self, p):
        graph = defaultdict(set)
        for c in p.clauses:
            self.tick(kind="clause_visits")
            if len(c) == 2:
                a, b = c
                graph[-a].add(b)
                graph[-b].add(a)
        if self.share:
            for mask, rhs in p.xors:
                self.tick(kind="row_visits")
                if mask.bit_count() == 2:
                    a, b = list(bits(mask))
                    sign = 1 if rhs == 0 else -1
                    graph[a].add(sign * b)
                    graph[sign * b].add(a)
                    graph[-a].add(-sign * b)
                    graph[-sign * b].add(-a)
                    self.stats["xor_binary_exports"] += 1
        nodes = {a for a in graph} | {b for ns in graph.values() for b in ns}
        for v in list(nodes):
            nodes.add(-v)
        for v in nodes:
            graph[v]
        return graph

    def binary_close(self, p):
        g = self.binary_graph(p)
        # Iterative reachability is intentionally elementary and deterministic.
        reach = {}
        for source in sorted(g):
            seen, todo = {source}, [source]
            while todo:
                u = todo.pop()
                for v in sorted(g[u]):
                    self.tick(kind="implication_edge_visits")
                    if v not in seen:
                        seen.add(v)
                        todo.append(v)
            reach[source] = seen
        forces = {}
        for v in sorted({abs(x) for x in g}):
            f = -v in reach.get(v, ())
            t = v in reach.get(-v, ())
            if f and t:
                return None, (), g
            if f or t:
                forces[v] = int(t)
        # Transfer SCC equalities into the affine representation.
        seen, extra = set(), []
        for u in sorted(g):
            if u in seen:
                continue
            scc = [v for v in sorted(reach[u]) if u in reach.get(v, ())]
            seen.update(scc)
            for v in scc[1:]:
                self.tick(kind="scc_equality_checks")
                if abs(v) != abs(u):
                    extra.append(((1 << (abs(u) - 1)) | (1 << (abs(v) - 1)),
                                  int((u > 0) != (v > 0))))
        return forces, tuple(extra), g

    def binary_model(self, p):
        # Greedy exact 2SAT model construction: only keep a trial if the
        # residual implication graph is consistent.  No SAT oracle is used.
        vals = {}
        q = p
        while q.variables():
            if () in q.clauses or (0, 1) in q.xors:
                return None
            units = {}
            raw_units = [(abs(c[0]), int(c[0] > 0))
                         for c in q.clauses if len(c) == 1]
            raw_units += [(m.bit_length(), rhs) for m, rhs in q.xors
                          if m.bit_count() == 1]
            for v, val in raw_units:
                self.tick(kind="binary_model_unit_checks")
                if v in units and units[v] != val:
                    return None
                units[v] = val
            if units:
                vals.update(units)
                q = self.restrict(q, units)
                continue
            forces, _, _ = self.binary_close(q)
            if forces is None:
                return None
            if forces:
                vals.update(forces)
                q = self.restrict(q, forces)
                continue
            v = q.variables()[0]
            # With no forced literal, either value extends a binary solution.
            vals[v] = 0
            q = self.restrict(q, {v: 0})
        if () in q.clauses or (0, 1) in q.xors:
            return None
        return vals

    def close(self, problem):
        p = problem
        vals = {}
        while True:
            self.tick(kind="closure_rounds")
            self.stats["peak_residual_literals"] = max(
                self.stats["peak_residual_literals"],
                sum(map(len, p.clauses)) + sum(m.bit_count() for m, _ in p.xors))
            if () in p.clauses:
                return p, vals, "UNSAT", "empty_clause"
            units = {}
            for c in p.clauses:
                self.tick(kind="clause_visits")
                if len(c) == 1:
                    v, val = abs(c[0]), int(c[0] > 0)
                    if v in units and units[v] != val:
                        return p, vals, "UNSAT", "opposite_units"
                    units[v] = val
            if units:
                self.stats["unit_assignments"] += len(units)
                vals.update(units)
                p = self.restrict(p, units)
                continue
            p = self.extract_xor(p)
            rows = self.ge(p.xors)
            if rows is None:
                return p, vals, "UNSAT", "affine_contradiction"
            p = Problem.make(p.n, p.clauses, rows)
            units = {m.bit_length(): rhs for m, rhs in rows if m.bit_count() == 1}
            if units:
                self.stats["affine_forced_units"] += len(units)
                vals.update(units)
                p = self.restrict(p, units)
                continue
            if not p.clauses:
                model = {v: 0 for v in p.variables()}
                for mask, rhs in rows:
                    model[(mask & -mask).bit_length()] = rhs
                vals.update(model)
                return p, vals, "SAT", "affine_terminal"
            forces, extra, _ = self.binary_close(p)
            if forces is None:
                return p, vals, "UNSAT", "binary_contradiction"
            if forces:
                self.stats["binary_forced_units"] += len(forces)
                vals.update(forces)
                p = self.restrict(p, forces)
                continue
            new_rows = self.ge((*p.xors, *extra))
            if new_rows is None:
                return p, vals, "UNSAT", "scc_affine_contradiction"
            if new_rows != p.xors:
                self.stats["scc_affine_exports"] += len(extra)
                p = Problem.make(p.n, p.clauses, new_rows)
                continue
            if (all(len(c) <= 2 for c in p.clauses)
                    and all(m.bit_count() <= 2 for m, _ in p.xors)
                    and (self.share or not p.xors)):
                model = self.binary_model(p)
                if model is None:
                    raise AssertionError("binary model construction failed")
                vals.update(model)
                return p, vals, "SAT", "binary_terminal"
            return p, vals, "UNKNOWN", "flat_fixed_point"

    def components(self, p):
        parent = {v: v for v in p.variables()}

        def root(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        scopes = [tuple(abs(v) for v in c) for c in p.clauses]
        scopes += [tuple(bits(m)) for m, _ in p.xors]
        for vs in scopes:
            if vs:
                first = root(vs[0])
                for v in vs[1:]:
                    self.tick(kind="component_union_steps")
                    parent[root(v)] = first
        owners = defaultdict(lambda: [[], []])
        for c in p.clauses:
            owners[root(abs(c[0]))][0].append(c)
        for m, rhs in p.xors:
            if m:
                owners[root(next(bits(m)))][1].append((m, rhs))
        return [Problem.make(p.n, cs, xs) for cs, xs in owners.values()]

    def solve_inner(self, p, depth, stack=0):
        self.tick(kind="solver_calls")
        self.stats["max_call_stack"] = max(self.stats["max_call_stack"], stack)
        key = (p.key(), depth)
        if self.memo and key in self.cache:
            self.stats["cache_hits"] += 1
            return self.cache[key]
        self.stats["distinct_expanded_states"] += 1
        q, local, status, reason = self.close(p)

        def done(r):
            out = Result(r.status, {**local, **r.values}, r.reason)
            if self.memo:
                self.cache[key] = out
                self.stats["peak_cached_states"] = max(self.stats["peak_cached_states"], len(self.cache))
            return out

        if status != "UNKNOWN":
            self.stats[status.lower() + "_terminals"] += 1
            return done(Result(status, {}, reason))
        if self.decomposition:
            parts = self.components(q)
            if len(parts) > 1:
                self.stats["component_splits"] += 1
                out, model, forced = "SAT", {}, {}
                for part in parts:
                    r = self.solve_inner(part, depth, stack + 1)
                    if r.status == "UNSAT":
                        return done(r)
                    if r.status == "UNKNOWN":
                        out = "UNKNOWN"
                        forced.update(r.values)
                    model.update(r.values)
                # A chosen witness of a solved component is not a forced
                # fact and must not leak into cross-branch consensus.
                return done(Result(out, model if out == "SAT" else forced,
                                   "component_conjunction"))
        if depth <= 0:
            return done(Result("UNKNOWN", {}, "nesting_depth_cap"))
        # Stable source variable order.  Every attempted guard is charged.
        for v in q.variables():
            self.tick(kind="guard_queries")
            children = []
            for val in (0, 1):
                child = self.restrict(q, {v: val})
                r = self.solve_inner(child, depth - 1, stack + 1)
                rr = Result(r.status, {v: val, **r.values}, r.reason)
                children.append(rr)
                if rr.status == "SAT":
                    return done(rr)
            a, b = children
            if a.status == b.status == "UNSAT":
                self.stats["exhaustive_guard_refutations"] += 1
                return done(Result("UNSAT", {}, "both_guard_branches_refuted"))
            if a.status == "UNSAT" or b.status == "UNSAT":
                val = int(a.status == "UNSAT")
                self.stats["failed_literal_assignments"] += 1
                # Sound permanent progress.  Nesting depth is reused only
                # after a variable was actually fixed in the parent.
                reduced = self.restrict(q, {v: val})
                r = self.solve_inner(reduced, depth, stack + 1)
                return done(Result(r.status, {v: val, **r.values}, r.reason))
            common = {u: val for u, val in a.values.items()
                      if u != v and b.values.get(u) == val}
            if common:
                self.stats["cross_branch_common_units"] += len(common)
                reduced = self.restrict(q, common)
                r = self.solve_inner(reduced, depth, stack + 1)
                return done(Result(r.status, {**common, **r.values}, r.reason))
        return done(Result("UNKNOWN", {}, "all_affordable_guards_stalled"))

    def solve(self, p, depth):
        started = time.perf_counter()
        try:
            r = self.solve_inner(p, depth)
            if r.status == "SAT":
                full = {v: r.values.get(v, 0) for v in range(1, p.n + 1)}
                for c in p.clauses:
                    self.tick(len(c), "witness_literal_checks")
                for mask, _ in p.xors:
                    self.tick(mask.bit_count(), "witness_xor_checks")
                assert evaluate(p, full), "invalid SAT witness"
                self.stats["witness_checks"] += 1
                r.values = full
        except BudgetExceeded:
            r = Result("UNKNOWN", {}, "charged_work_cap")
        elapsed = time.perf_counter() - started
        return {"status": r.status, "reason": r.reason, "depth": depth,
                "model": r.values if r.status == "SAT" else None,
                "forced": r.values if r.status == "UNKNOWN" else None,
                "seconds": elapsed, "stats": dict(sorted(self.stats.items()))}


def evaluate(p, vals):
    for c in p.clauses:
        if not any(vals.get(abs(lit), 0) == int(lit > 0) for lit in c):
            return False
    for mask, rhs in p.xors:
        if sum(vals.get(v, 0) for v in bits(mask)) % 2 != rhs:
            return False
    return True


def brute(p):
    for x in range(1 << p.n):
        vals = {v: (x >> (v - 1)) & 1 for v in range(1, p.n + 1)}
        if evaluate(p, vals):
            return "SAT"
    return "UNSAT"


def xor_cnf(vs, rhs):
    out = []
    for vals in product((0, 1), repeat=len(vs)):
        if sum(vals) % 2 != rhs:
            out.append(tuple(v if x == 0 else -v for v, x in zip(vs, vals)))
    return out


def parity_cycle(offset=0, unsat=True):
    # Each variable appears twice.  XORing all four rows gives 0 = 1.
    scopes = [(1, 2, 3), (1, 4, 5), (2, 4, 6), (3, 5, 6)]
    out = []
    for i, vs in enumerate(scopes):
        out.extend(xor_cnf([offset + v for v in vs], int(i == 3 and unsat)))
    return out


def guard_cube(depth, unsat=True):
    cs = []
    core = parity_cycle(depth, unsat)
    for vals in product((0, 1), repeat=depth):
        guard_false = [v if val == 0 else -v for v, val in zip(range(1, depth + 1), vals)]
        cs.extend((*guard_false, *c) for c in core)
    return Problem.make(depth + 6, cs)


def chain(nstages):
    # Each stage has an easy UNSAT parity side.  With guards in source
    # order, failed literals permanently remove one stage at a time.
    cs = parity_cycle(nstages, True)
    for g in reversed(range(1, nstages + 1)):
        cs = [(g, *c) for c in cs]
        cs += [(-g, *c) for c in parity_cycle(nstages + 6 * g, True)]
    return Problem.make(nstages + 6 * (nstages + 1), cs)


def random_problem(rng, n, m, planted):
    witness = {v: rng.randrange(2) for v in range(1, n + 1)}
    cs = []
    for _ in range(m):
        vs = rng.sample(range(1, n + 1), 3)
        c = [v if rng.randrange(2) else -v for v in vs]
        if planted and not any(witness[abs(lit)] == int(lit > 0) for lit in c):
            c[0] = -c[0]
        cs.append(c)
    return Problem.make(n, cs)


def from_dimacs(text):
    n, cs, pending = 0, [], []
    for line in text.splitlines():
        if not line or line.startswith("c"):
            continue
        if line.startswith("p"):
            n = int(line.split()[2])
            continue
        for tok in map(int, line.split()):
            if tok == 0:
                cs.append(pending)
                pending = []
            else:
                pending.append(tok)
    assert not pending
    return Problem.make(n, cs)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", type=Path, default=Path(__file__).with_name("results.json"))
    ap.add_argument("--benchmarks", type=Path, default=Path(__file__).parent.parent / "sources" / "benchmarks.json")
    ap.add_argument("--work-cap", type=int, default=2_000_000)
    args = ap.parse_args()
    data = {"schema": "nested-closure-pilot-v1", "seed": 29112026,
            "scope": "Source-only native E/B via exact bucket CNF projection, companion CNF, and abstract CNF/XOR pilots; not a complete A-H implementation",
            "work_cap_per_run": args.work_cap,
            "accounting": "All expanded branches, failed probes, repeated closures and cache lookups counted. Charged work counts selected scalar/row operations, not a complete bit-complexity or cumulative-memory ledger.",
            "runs": [], "verification": {}}
    rng = random.Random(data["seed"])

    def run(name, p, depths=(0, 1, 2, 3), reference=None, **opts):
        encoded = json.dumps({"n": p.n, "clauses": p.clauses, "xors": p.xors},
                             separators=(",", ":")).encode("ascii")
        for depth in depths:
            solver = Solver(args.work_cap, **opts)
            result = solver.solve(p, depth)
            if reference is not None and result["status"] != "UNKNOWN":
                assert result["status"] == reference, (name, depth, result, reference)
            data["runs"].append({"name": name, "nvars": p.n,
                                 "nclauses": len(p.clauses), "nxors": len(p.xors),
                                 "literal_occurrences": sum(map(len, p.clauses)),
                                 "canonical_json_bytes": len(encoded),
                                 "canonical_json_sha256": hashlib.sha256(encoded).hexdigest(),
                                 "reference": reference, "options": opts, **result})

    example = Problem.make(3, [(1, 2), (-2, -3)], [(0b011, 0), (0b110, 0)])
    run("relation-transfer-isolated", example, (0,), brute(example), share_binary_xor=False)
    run("relation-transfer-shared", example, (0,), brute(example))
    mixed_binary = Problem.make(3, [(1, 3)], [(0b011, 1)])
    run("mixed-binary-xor-model", mixed_binary, (0,), brute(mixed_binary))
    # Both guard branches force x_2, yet leave an unresolved satisfiable
    # guarded XOR component.  A connecting clause prevents an initial
    # decomposition from bypassing this consensus test.
    hard = guard_cube(2, False)
    shifted = [tuple((1 if v > 0 else -1) * (abs(v) + 4) for v in c)
               for c in hard.clauses]
    consensus = Problem.make(12, [*shifted, (1, 2, 3), (1, 2, -3),
                                  (-1, 2, 4), (-1, 2, -4), (2, 5)])
    run("cross-branch-consensus", consensus, (0, 1, 2), brute(consensus))
    for d in range(1, 4):
        for unsat in (True, False):
            p = guard_cube(d, unsat)
            run(f"guard-cube-{d}-{'UNSAT' if unsat else 'SAT'}", p,
                reference=brute(p))
    for stages in (1, 2, 4, 8):
        p = chain(stages)
        run(f"guard-chain-{stages}-UNSAT", p, (0, 1, 2), "UNSAT")
    for stages in (16, 32, 64):
        p = chain(stages)
        run(f"guard-chain-{stages}-UNSAT", p, (0, 1), "UNSAT")

    # Independent exhaustive truth-table checks, including the combined
    # CNF/XOR representation and a paired planted-SAT test population.
    verified, sat, unsat, unknown = 0, 0, 0, 0
    for i in range(120):
        n = 5 + (i % 4)
        p = random_problem(rng, n, 4 * n + i % 7, planted=(i % 2 == 0))
        if i % 3 == 0:
            rows = []
            for _ in range(2):
                vs = rng.sample(range(1, n + 1), 3)
                rows.append((sum(1 << (v - 1) for v in vs), rng.randrange(2)))
            p = Problem.make(n, p.clauses, rows)
        ref = brute(p)
        sat += ref == "SAT"
        unsat += ref == "UNSAT"
        for depth in (0, 1, 2, 3):
            r = Solver(args.work_cap).solve(p, depth)
            verified += 1
            if r["status"] == "UNKNOWN":
                unknown += 1
            else:
                assert r["status"] == ref, (i, depth, r, ref)
        if i < 6:
            run(f"random-small-{i:02d}", p, reference=ref)
    data["verification"].update({"random_instances": 120, "exact_reference_SAT": sat,
                                 "exact_reference_UNSAT": unsat,
                                 "depth_comparisons": verified, "UNKNOWN_returns": unknown,
                                 "wrong_decisions": 0})
    binary_sat = binary_unsat = 0
    for i in range(80):
        n = 3 + i % 4
        clauses = []
        for _ in range(2 * n):
            vs = rng.sample(range(1, n + 1), 2)
            clauses.append([v if rng.randrange(2) else -v for v in vs])
        rows = []
        for _ in range(n // 2):
            vs = rng.sample(range(1, n + 1), 2)
            rows.append((sum(1 << (v - 1) for v in vs), rng.randrange(2)))
        p = Problem.make(n, clauses, rows)
        ref = brute(p)
        binary_sat += ref == "SAT"
        binary_unsat += ref == "UNSAT"
        for depth in (0, 1, 2, 3):
            r = Solver(args.work_cap).solve(p, depth)
            assert r["status"] == ref, ("binary", i, depth, r, ref)
    data["verification"]["binary_xor_instances"] = 80
    data["verification"]["binary_xor_SAT"] = binary_sat
    data["verification"]["binary_xor_UNSAT"] = binary_unsat
    data["verification"]["binary_xor_depth_comparisons"] = 320
    data["verification"]["all_depth_comparisons"] = verified + 320
    if args.benchmarks.exists():
        raw = args.benchmarks.read_bytes()
        bench = json.loads(raw)
        data["companion_source_sha256"] = hashlib.sha256(raw).hexdigest()
        for item in bench["instances"]:
            if item["id"] in ("JOINT-24", "RANDOM-3CNF-40"):
                p = from_dimacs(item["dimacs"])
                run("companion-" + item["id"], p, reference=None)
    native_dir = Path(__file__).parent.parent / "native_output"
    for stem in ("EB-JOINT-24", "EB-RANDOM-3CNF-40"):
        source = native_dir / (stem + ".cnf")
        if source.exists():
            raw = source.read_bytes()
            data.setdefault("native_projected_sources", {})[stem] = {
                "sha256": hashlib.sha256(raw).hexdigest(), "encoded_bytes": len(raw),
                "scope": "native E/B via exact bucket projection; preprocessing ledger held by parent"}
            run("native-projected-" + stem, from_dimacs(raw.decode()), reference=None)
    args.out.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n")
    for r in data["runs"]:
        s = r["stats"]
        print(f"{r['name']:34s} d={r['depth']} {r['status']:7s} work={s.get('charged_work',0):9d} states={s.get('distinct_expanded_states',0):6d} cache={s.get('cache_hits',0):5d} {r['reason']}")
    print(json.dumps(data["verification"], sort_keys=True))
    print(f"Saved {args.out}")


if __name__ == "__main__":
    main()
