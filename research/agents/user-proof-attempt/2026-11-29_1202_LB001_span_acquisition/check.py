#!/usr/bin/env python3
"""Finite checks for the affine/conflict proof attempt.

Standard-library only. Run: python check.py --output results.json
These exhaustive small controls do not establish asymptotic complexity bounds.
"""

from __future__ import annotations

import argparse
import hashlib
import itertools
import json
from pathlib import Path
import time


def parity(value: int) -> int:
    return value.bit_count() & 1


def apply_matrix(rows: tuple[int, ...], assignment: int) -> int:
    return sum(parity(row & assignment) << j for j, row in enumerate(rows))


def column_vectors(rows: tuple[int, ...], n: int) -> tuple[int, ...]:
    return tuple(sum(((row >> i) & 1) << j for j, row in enumerate(rows))
                 for i in range(n))


def gf2_rank(vectors: tuple[int, ...] | list[int]) -> int:
    pivots: dict[int, int] = {}
    for vector in vectors:
        while vector:
            p = vector.bit_length() - 1
            if p in pivots:
                vector ^= pivots[p]
            else:
                pivots[p] = vector
                break
    return len(pivots)


def span(vectors: tuple[int, ...] | list[int]) -> frozenset[int]:
    values = {0}
    for vector in vectors:
        values.update(value ^ vector for value in tuple(values))
    return frozenset(values)


def graph_edges(n: int, code: int) -> tuple[tuple[int, int], ...]:
    pairs = tuple(itertools.combinations(range(n), 2))
    return tuple(edge for i, edge in enumerate(pairs) if (code >> i) & 1)


def independent(mask: int, edges: tuple[tuple[int, int], ...]) -> bool:
    return all(not ((mask >> i) & 1 and (mask >> j) & 1) for i, j in edges)


def positive_clauses(assignment: int, edges: tuple[tuple[int, int], ...]) -> bool:
    return all(((assignment >> i) & 1) or ((assignment >> j) & 1)
               for i, j in edges)


def independent_sets(n: int, edges: tuple[tuple[int, int], ...]) -> tuple[int, ...]:
    return tuple(mask for mask in range(1 << n) if independent(mask, edges))


def maximal_sets(n: int, edges: tuple[tuple[int, int], ...],
                 sets: tuple[int, ...]) -> tuple[int, ...]:
    return tuple(mask for mask in sets
                 if all((mask >> i) & 1 or not independent(mask | (1 << i), edges)
                        for i in range(n)))


def xor_selected(columns: tuple[int, ...], mask: int) -> int:
    result = 0
    for i, column in enumerate(columns):
        if (mask >> i) & 1:
            result ^= column
    return result


def exhaustive_mixed() -> dict[str, int]:
    configurations = ((1, 1), (2, 2), (3, 3), (4, 2))
    counts = {"matrix_graph_pairs": 0, "complete_instances": 0,
              "direct_assignments": 0, "minimal_support_checks": 0,
              "maximal_span_union_checks": 0}
    for n, m in configurations:
        graph_data = []
        for graph in range(1 << (n * (n - 1) // 2)):
            edges = graph_edges(n, graph)
            supports = independent_sets(n, edges)
            graph_data.append((edges, supports, maximal_sets(n, edges, supports)))
        for rows in itertools.product(range(1 << n), repeat=m):
            columns = column_vectors(rows, n)
            rank = gf2_rank(list(columns))
            shift = apply_matrix(rows, (1 << n) - 1)
            for edges, supports, maximal in graph_data:
                counts["matrix_graph_pairs"] += 1
                attained = {xor_selected(columns, support) for support in supports}
                by_spans: set[int] = set()
                for support in maximal:
                    by_spans.update(span([columns[i] for i in range(n)
                                         if (support >> i) & 1]))
                assert attained == by_spans
                counts["maximal_span_union_checks"] += 1
                direct = [0] * (1 << m)
                for assignment in range(1 << n):
                    counts["direct_assignments"] += 1
                    if positive_clauses(assignment, edges):
                        direct[apply_matrix(rows, assignment)] += 1
                for b in range(1 << m):
                    d = b ^ shift
                    assert bool(direct[b]) == (d in attained)
                    counts["complete_instances"] += 1
                    if d in attained:
                        witnesses = [mask for mask in supports
                                     if xor_selected(columns, mask) == d]
                        smallest = min(witnesses, key=int.bit_count)
                        selected = [columns[i] for i in range(n)
                                    if (smallest >> i) & 1]
                        assert smallest.bit_count() <= rank
                        assert gf2_rank(selected) == smallest.bit_count()
                        counts["minimal_support_checks"] += 1
    return counts


def coloring_instance(vertices: int, source_edges: tuple[tuple[int, int], ...]):
    rows = tuple(7 << (3 * v) for v in range(vertices))
    conflicts = [(3 * v + a, 3 * v + b) for v in range(vertices)
                 for a, b in itertools.combinations(range(3), 2)]
    conflicts.extend((3 * u + color, 3 * v + color)
                     for u, v in source_edges for color in range(3))
    return rows, tuple(conflicts)


def coloring_checks() -> dict[str, int | dict[str, int | bool]]:
    graph_count = 0
    assignment_checks = 0
    control: dict[str, int | bool] = {}
    for vertices in range(1, 5):
        for code in range(1 << (vertices * (vertices - 1) // 2)):
            source_edges = graph_edges(vertices, code)
            rows, conflicts = coloring_instance(vertices, source_edges)
            valid_colorings = sum(all(colors[u] != colors[v] for u, v in source_edges)
                                  for colors in itertools.product(range(3), repeat=vertices))
            sat_assignments = 0
            for x in range(1 << (3 * vertices)):
                assignment_checks += 1
                if apply_matrix(rows, x) == 0 and positive_clauses(x, conflicts):
                    sat_assignments += 1
            assert sat_assignments == valid_colorings
            columns = column_vectors(rows, 3 * vertices)
            supports = independent_sets(3 * vertices, conflicts)
            attained_spans = {span([columns[i] for i in range(3 * vertices)
                                    if (support >> i) & 1]) for support in supports}
            inclusion_maximal = {s for s in attained_spans
                                 if not any(s < t for t in attained_spans)}
            full = frozenset(range(1 << vertices))
            assert bool(valid_colorings) == (full in attained_spans)
            assert bool(valid_colorings) == (inclusion_maximal == {full})
            if vertices == 4 and len(source_edges) == 6:
                attainable = {xor_selected(columns, support) for support in supports}
                assert attainable == set(range(15))
                assert span(list(attainable)) == full
                assert 15 not in attainable
                control = {"variables": 12, "parity_rows": 4,
                           "positive_binary_clauses": len(conflicts),
                           "sat_assignments": sat_assignments,
                           "attainable_syndromes": len(attainable),
                           "linear_hull_syndromes": len(full),
                           "target_syndrome": 15,
                           "false_positive_from_linear_hull": True,
                           "inclusion_maximal_spans": len(inclusion_maximal)}
            graph_count += 1
    return {"source_graphs": graph_count, "direct_assignments": assignment_checks,
            "k4_control": control}


def prefix_collision() -> dict[str, object]:
    columns = (1, 1, 2)  # u,v,w; labels e1,e1,e2
    edges = ((0, 2),)
    assert span([columns[0]]) == span([columns[1]])
    assert not independent(0b101, edges)
    assert independent(0b110, edges)
    assert xor_selected(columns, 0b110) == 3
    return {"columns": list(columns), "conflicts": [list(e) for e in edges],
            "same_prefix_span": True, "u_with_w_valid": False,
            "v_with_w_valid": True, "target_syndrome": 3}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("results.json"))
    args = parser.parse_args()
    start = time.perf_counter()
    results = {"status": "PASS", "mixed_family": exhaustive_mixed(),
               "coloring_reduction": coloring_checks(),
               "prefix_compatibility_collision": prefix_collision(),
               "scope": "Finite differential checks only; no general time or CM lower bound.",
               "script_sha256": hashlib.sha256(Path(__file__).read_bytes()).hexdigest()}
    results["elapsed_seconds"] = round(time.perf_counter() - start, 6)
    args.output.write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
