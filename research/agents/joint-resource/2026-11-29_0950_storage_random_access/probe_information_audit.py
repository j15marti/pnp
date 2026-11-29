#!/usr/bin/env python3
"""Exact small checks for retained information and charged raw-input probes.

Only the standard library is required. Run:
    python3 probe_information_audit.py
    python3 probe_information_audit.py --output /absolute/path/results.json

These are explicitly specified probe/accounting models, not full Turing-machine
simulations. Counts omit control-flow cost unless a count is explicitly named.
The delayed-query tests reveal the query AFTER preprocessing. The static INDEX
comparison instead makes every input position available from the beginning.
Neither model is silently substituted for general SAT.
"""

from __future__ import annotations

import argparse
import itertools
import json
import math
from collections import Counter
from fractions import Fraction
from pathlib import Path
from typing import Callable


def exact(value: Fraction | int) -> dict[str, int | float | str]:
    value = Fraction(value)
    return {"fraction": str(value), "decimal": float(value)}


def entropy(counts: list[int] | tuple[int, ...]) -> float:
    total = sum(counts)
    return -sum((c / total) * math.log2(c / total) for c in counts if c)


def bits(value: int, n: int) -> tuple[int, ...]:
    return tuple((value >> i) & 1 for i in range(n))


def check_adaptive_transcripts(n: int = 6) -> list[dict]:
    """Addresses and stopping decisions are functions of previous replies."""
    def conjunction(read: Callable[[int], int]) -> int:
        for i in range(n):
            if read(i) == 0:
                return 0
        return 1

    def disjunction(read: Callable[[int], int]) -> int:
        for i in range(n):
            if read(i) == 1:
                return 1
        return 0

    def parity(read: Callable[[int], int]) -> int:
        result = 0
        for i in range(n):
            result ^= read(i)
        return result

    def adaptive_branch(read: Callable[[int], int]) -> int:
        if read(0) == 0:
            return read(1)
        if read(2) == 0:
            return 0
        return read(3)

    def repeat_first(read: Callable[[int], int]) -> int:
        first = read(0)
        assert read(0) == first
        return first

    policies = {
        "constant": lambda read: 0,
        "first_bit": lambda read: read(0),
        "short_circuit_and": conjunction,
        "short_circuit_or": disjunction,
        "full_parity": parity,
        "adaptive_address_branch": adaptive_branch,
        "repeat_first_bit": repeat_first,
    }
    reports = []
    for name, policy in policies.items():
        transcripts = Counter()
        traces = Counter()
        outputs = Counter()
        transcript_to_trace = {}
        total_probes = 0
        for value in range(1 << n):
            data = bits(value, n)
            addresses = []
            replies = []

            def read(index: int) -> int:
                assert 0 <= index < n
                addresses.append(index)
                replies.append(data[index])
                return data[index]

            answer = policy(read)
            transcript = tuple(replies)
            trace = (tuple(addresses), transcript, answer)
            if transcript in transcript_to_trace:
                assert transcript_to_trace[transcript] == trace
            transcript_to_trace[transcript] = trace
            transcripts[transcript] += 1
            traces[trace] += 1
            outputs[answer] += 1
            total_probes += len(replies)
        words = list(transcripts)
        for i, a in enumerate(words):
            for j, b in enumerate(words):
                if i != j:
                    assert not (len(a) <= len(b) and b[:len(a)] == a)
        kraft = sum((Fraction(1, 1 << len(t)) for t in words), Fraction(0))
        mean = Fraction(total_probes, 1 << n)
        reply_h = entropy(list(transcripts.values()))
        trace_h = entropy(list(traces.values()))
        assert kraft <= 1
        assert reply_h <= float(mean) + 1e-12
        assert abs(trace_h - reply_h) < 1e-12
        reports.append({
            "policy": name,
            "inputs_checked": 1 << n,
            "distinct_reply_transcripts": len(transcripts),
            "prefix_free": True,
            "kraft_sum": exact(kraft),
            "expected_raw_bit_probes": exact(mean),
            "reply_entropy_bits": reply_h,
            "full_address_reply_stop_trace_entropy_bits": trace_h,
            "output_entropy_bits": entropy(list(outputs.values())),
        })
    return reports


def check_index(w: int = 3) -> dict:
    """Query-last physical layout does not force query-last random access."""
    n = 1 << w
    count = 0
    for value in range(1 << n):
        data = bits(value, n)
        for query in range(n):
            raw = data + bits(query, w)
            retained = tuple(raw[i] for i in range(n))
            delayed_j = sum(raw[n + j] << j for j in range(w))
            delayed_answer = retained[delayed_j]
            first_j = sum(raw[n + j] << j for j in range(w))
            random_access_answer = raw[first_j]
            assert delayed_answer == random_access_answer == data[query]
            count += 1
    return {
        "data_bits": n,
        "query_field_bits": w,
        "all_data_query_pairs_checked": count,
        "sequential_query_last_implementation": {
            "raw_data_reads": n,
            "query_field_reads": w,
            "retained_data_bits": n,
            "retained_data_reads_at_query": 1,
        },
        "static_random_access_query_first_implementation": {
            "raw_data_reads": 1,
            "query_field_reads": w,
            "retained_address_bits": w,
        },
        "qualification": "Probe counts only; no uncharged claim about physical head travel or address formation.",
    }


def check_parity_obligations(n: int = 6) -> dict:
    """Every noncomplete restriction still allows both output parities."""
    restrictions = 0
    noncomplete = 0
    for restriction in itertools.product((-1, 0, 1), repeat=n):
        possible = set()
        for value in range(1 << n):
            data = bits(value, n)
            if all(a == -1 or a == b for a, b in zip(restriction, data)):
                possible.add(value.bit_count() % 2)
        if -1 in restriction:
            assert possible == {0, 1}
            noncomplete += 1
        else:
            assert len(possible) == 1
        restrictions += 1
    assert restrictions == 3 ** n
    return {
        "data_bits": n,
        "restrictions_checked": restrictions,
        "noncomplete_restrictions_with_both_parities": noncomplete,
        "exact_decision_tree_raw_probes_on_every_input": n,
        "parity_output_entropy_bits": 1,
        "precomputed_parity": {
            "preprocessing_raw_bit_reads": n,
            "xor_updates_in_scan_implementation": n,
            "retained_bit_writes": 1,
            "retained_bits": 1,
            "subsequent_raw_input_probes": 0,
            "subsequent_retained_bit_reads": 1,
        },
    }


def run_fixed_cache(data: tuple[int, ...], s: int, query: tuple[int, ...]):
    # Preprocessing reads data[0:s] and writes s retained bits. Query bookkeeping
    # is separate so repeated calls below are independent experiments.
    retained = tuple(data[i] for i in range(s))
    raw_reads = cached_reads = output_writes = 0
    answer = []
    for i in query:
        if i < s:
            value = retained[i]
            cached_reads += 1
        else:
            value = data[i]
            raw_reads += 1
        answer.append(value)
        output_writes += 1
    return tuple(answer), raw_reads, cached_reads, output_writes


def check_fixed_caches() -> list[dict]:
    reports = []
    delay = 17
    for n in (3, 4, 6, 8, 12):
        for k in sorted({1, min(3, n)}):
            queries = list(itertools.combinations(range(n), k))
            for s in sorted({0, 1, n // 2, n - 1, n}):
                total_raw = total_cached = total_output = 0
                data = bits((1 << n) // 3, n)
                for query in queries:
                    answer, raw, cached, output = run_fixed_cache(data, s, query)
                    assert answer == tuple(data[i] for i in query)
                    total_raw += raw
                    total_cached += cached
                    total_output += output
                expected_raw = Fraction(total_raw, len(queries))
                expected_cached = Fraction(total_cached, len(queries))
                theorem_bound = Fraction(k * (n - s), n)
                assert expected_raw == theorem_bound
                assert expected_raw + expected_cached == k
                assert Fraction(total_output, len(queries)) == k
                cm = delay * s
                cm_bound = delay * n * (1 - expected_raw / k)
                assert cm == cm_bound
                # Probe counts are independent of data. For small n, also check
                # values for every data/query pair. For larger n, check every
                # data string on three representative queries; all query probe
                # counts were still enumerated exactly above.
                value_queries = queries if n <= 6 else list(dict.fromkeys(
                    (queries[0], queries[len(queries) // 2], queries[-1])))
                value_checks = 0
                for value in range(1 << n):
                    data = bits(value, n)
                    for query in value_queries:
                        answer, raw, cached, output = run_fixed_cache(data, s, query)
                        assert answer == tuple(data[i] for i in query)
                        assert raw + cached == output == k
                        value_checks += 1
                reports.append({
                    "n": n, "k": k, "retained_data_bits": s,
                    "preprocessing_raw_bit_reads": s,
                    "preprocessing_retained_bit_writes": s,
                    "retained_information_bits": s,
                    "uniform_queries_enumerated": len(queries),
                    "value_checks": value_checks,
                    "expected_raw_bit_probes": exact(expected_raw),
                    "entropy_probe_lower_bound": exact(theorem_bound),
                    "expected_retained_bit_reads": exact(expected_cached),
                    "total_online_data_reads_each_query": k,
                    "output_bit_writes_each_query": k,
                    "mandatory_delay_steps": delay,
                    "retained_data_CM_during_delay": cm,
                    "delay_CM_lower_bound": exact(cm_bound),
                })
    return reports


def check_symmetric_caches() -> list[dict]:
    """Parity and AND caches illustrate information versus storage capacity."""
    reports = []
    for n in (3, 4, 6, 8, 12):
        for k in sorted({1, min(3, n), n}):
            query = tuple(range(k))
            for cache_kind in ("parity", "and"):
                total_raw = 0
                cache_counts = Counter()
                for value in range(1 << n):
                    data = bits(value, n)
                    # The selected preprocessing implementation scans every bit.
                    # AND could alternatively short-circuit; no optimal average
                    # preprocessing lower bound of n is claimed for AND.
                    cached = 0 if cache_kind == "parity" else 1
                    for bit in data:
                        if cache_kind == "parity":
                            cached ^= bit
                        else:
                            cached &= bit
                    cache_counts[cached] += 1
                    if cache_kind == "parity" and k == n:
                        observed = list(data[:-1])
                        final = cached
                        for bit in observed:
                            final ^= bit
                        answer = tuple(observed + [final])
                        raw_reads = n - 1
                    elif cache_kind == "and" and cached:
                        answer = (1,) * k
                        raw_reads = 0
                    elif cache_kind == "and" and k == n:
                        observed = list(data[:-1])
                        if all(observed):
                            answer = tuple(observed + [0])
                            raw_reads = n - 1
                        else:
                            answer = tuple(observed + [data[-1]])
                            raw_reads = n
                    else:
                        answer = tuple(data[i] for i in query)
                        raw_reads = k
                    assert answer == tuple(data[i] for i in query)
                    total_raw += raw_reads
                expected_raw = Fraction(total_raw, 1 << n)
                info = entropy(list(cache_counts.values()))
                bound = k * (1 - info / n)
                assert float(expected_raw) + 1e-12 >= bound
                if cache_kind == "parity":
                    assert expected_raw == min(k, n - 1)
                elif k < n:
                    assert expected_raw == Fraction(k * ((1 << n) - 1), 1 << n)
                else:
                    assert expected_raw == n - Fraction(n + 1, 1 << n)
                retained_reads = int(cache_kind == "and" or k == n)
                reports.append({
                    "n": n, "k": k, "cache": cache_kind,
                    "preprocessing_raw_bit_reads": n,
                    "retained_bits": 1,
                    "retained_information_bits": info,
                    "data_strings_enumerated": 1 << n,
                    "query_symmetry": "All k-subsets equivalent under uniform data and this symmetric cache.",
                    "expected_raw_bit_probes": exact(expected_raw),
                    "retained_bit_reads_each_query": retained_reads,
                    "expected_total_online_data_reads": exact(expected_raw + retained_reads),
                    "output_bit_writes_each_query": k,
                    "information_probe_lower_bound": bound,
                    "capacity_only_probe_lower_bound": k * (1 - 1 / n),
                })
    return reports


def check_all_small_encodings() -> list[dict]:
    """Every n=3 encoding into one or two retained bits, for single queries.

    A queried bit costs zero probes exactly when that bit is constant in the
    retained-state class. Otherwise every input in that class needs a first
    probe, and reading the requested raw bit is sufficient. Thus these expected
    costs are optimal, not merely costs of a selected query policy.
    """
    n = 3
    count_inputs = 1 << n
    reports = []
    for s in (1, 2):
        labels = 1 << s
        checked = 0
        best = Fraction(1)
        min_information_margin = 1.0
        for encoding in itertools.product(range(labels), repeat=count_inputs):
            classes = [[] for _ in range(labels)]
            for value, label in enumerate(encoding):
                classes[label].append(value)
            saved = 0
            sizes = []
            for members in classes:
                sizes.append(len(members))
                if not members:
                    continue
                all_or = 0
                all_and = count_inputs - 1
                for value in members:
                    all_or |= value
                    all_and &= value
                fixed_coordinates = n - (all_or ^ all_and).bit_count()
                saved += len(members) * fixed_coordinates
            optimal_probes = 1 - Fraction(saved, n * count_inputs)
            info = entropy(sizes)
            information_bound = 1 - info / n
            margin = float(optimal_probes) - information_bound
            assert margin >= -1e-12
            assert optimal_probes >= Fraction(n - s, n)
            best = min(best, optimal_probes)
            min_information_margin = min(min_information_margin, margin)
            checked += 1
        assert best == Fraction(n - s, n)
        reports.append({
            "n": n, "retained_capacity_bits": s,
            "all_labeled_encodings_checked": checked,
            "best_expected_raw_probes": exact(best),
            "capacity_lower_bound": exact(Fraction(n - s, n)),
            "minimum_information_bound_margin": min_information_margin,
        })
    return reports


def check_address_updates() -> list[dict]:
    reports = []
    for w in range(1, 13):
        states = 1 << w
        changed = reads = writes = moves = 0
        for value in range(states - 1):
            actual_changed = (value ^ (value + 1)).bit_count()
            trailing_ones = 0
            while (value >> trailing_ones) & 1:
                trailing_ones += 1
            assert actual_changed == trailing_ones + 1
            changed += actual_changed
            # Explicit little-endian increment routine: start at low bit,
            # read+flip each carried bit, then return head to the low bit.
            reads += trailing_ones + 1
            writes += trailing_ones + 1
            moves += 2 * trailing_ones
        assert changed == 2 * states - w - 2
        assert moves == 2 * (states - w - 1)
        assert reads + writes + moves == 6 * states - 4 * w - 6
        assert Fraction(changed, states - 1) < 2
        reports.append({
            "address_width_bits": w, "address_values": states,
            "transitions": states - 1,
            "changed_address_bits": changed,
            "changed_bit_formula": 2 * states - w - 2,
            "mean_changed_bits": exact(Fraction(changed, states - 1)),
            "increment_bit_reads": reads,
            "increment_bit_writes": writes,
            "increment_carry_and_return_head_moves": moves,
            "named_primitive_total": reads + writes + moves,
            "qualification": "Specified address-register routine only, not target-tape travel or a full TM execution.",
        })
    return reports


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, help="Also write the JSON report here.")
    args = parser.parse_args()
    result = {
        "status": "all assertions passed",
        "scope": "Exact small probe/information examples; no SAT lower bound and no full-machine timing claim.",
        "adaptive_transcripts": check_adaptive_transcripts(),
        "index_layout_comparison": check_index(),
        "parity_obligations": check_parity_obligations(),
        "fixed_cache_tradeoffs": check_fixed_caches(),
        "symmetric_cache_tradeoffs": check_symmetric_caches(),
        "exhaustive_small_encodings": check_all_small_encodings(),
        "binary_address_updates": check_address_updates(),
    }
    output = json.dumps(result, indent=2, sort_keys=True)
    if args.output is not None:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(output + "\n", encoding="utf-8")
    print(output)


if __name__ == "__main__":
    main()
