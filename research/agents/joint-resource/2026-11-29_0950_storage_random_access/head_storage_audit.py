#!/usr/bin/env python3
"""Replay the exact HEADMOVE gadget, access traces, and primitive ledger.

Requires the unchanged pinned headmove172_source.py next to this file.
Run: python3 head_storage_audit.py
Standard library only. Counts describe the declared abstract execution.
They are not wall-clock measurements or lower bounds on all algorithms.
"""
from collections import Counter
from fractions import Fraction
from hashlib import sha256
from itertools import product
import json
from pathlib import Path
import headmove172_source as old

ROOT = Path(__file__).resolve().parent
EXPECTED = '73acc99ea2fb699490bcab4ffabc80dd68c694fc4ef5289c47b1c7436dc49e8b'


def source_checks():
    assert sha256((ROOT / 'headmove172_source.py').read_bytes()).hexdigest() == EXPECTED
    counts, witnesses = {}, {}
    for a, b in product((0, 1), repeat=2):
        clauses = old.H(a, b)
        positive = Counter(l for clause in clauses for l in clause if l > 0)
        negative = Counter(-l for clause in clauses for l in clause if l < 0)
        assert len(clauses) == len(set(clauses)) == 20
        assert all(len(set(map(abs, cl))) == 3 for cl in clauses)
        assert all(positive[i] == negative[i] == 2 for i in range(1, 16))
        count, first = old.models_15(clauses)
        counts[str(a) + str(b)] = count
        witnesses[a, b] = first
    assert counts == {'00': 772, '01': 272, '10': 272, '11': 0}
    formula_cases = fooling_pairs = witness_clause_checks = 0
    for m in range(1, 6):
        words = list(product((0, 1), repeat=m))
        for a in words:
            for b in words:
                sat = not any(x and y for x, y in zip(a, b))
                if sat:
                    assignment = sum(witnesses[a[i], b[i]] << (15 * i) for i in range(m))
                    for ci in range(20 * m):
                        clause = old.clause_at(m, a, b, ci)
                        assert any(((assignment >> (abs(l) - 1)) & 1) == (l > 0) for l in clause)
                        witness_clause_checks += 1
                else:
                    assert any(witnesses[a[i], b[i]] is None for i in range(m))
                formula_cases += 1
            for b in words:
                if a == b:
                    continue
                mixed1 = any(x and not y for x, y in zip(a, b))
                mixed2 = any(y and not x for x, y in zip(a, b))
                assert mixed1 or mixed2
                fooling_pairs += 1
    return dict(gadget_models=counts, exact_gadget_assignment_trials=4 * (1 << 15),
                formula_cases=formula_cases, mixed_fooling_pairs=fooling_pairs,
                verified_witness_clause_checks=witness_clause_checks)


def access_traces():
    rows = []
    for m in (4, 16, 64, 256):
        # This disjoint input forces both signs to be read by the indexed code.
        a, b = (1,) * m, (0,) * m
        encoded = old.serial(m, a, b)
        n = len(encoded)
        tag, answer, ram = old.rat_decide(encoded, False)
        one = old.tape_one_head_locator(encoded, m)
        two = old.tape_two_heads_locator(encoded, m)
        assert tag == 'PROMISE' and answer and two['result']
        assert ram['indexed_bit_probes'] == one['input_bit_probes'] == two['input_bit_probes'] == 2 * m
        for capacity in sorted(set((1, max(1, m // 4), m))):
            slow = old.itinerary(m, a, b, capacity, 1)
            jump = old.itinerary(m, a, b, capacity, n)
            assert slow['answer'] and jump['answer']
            assert slow['input_head_unit_distance_if_expanded'] == jump['input_head_unit_distance_if_expanded']
            assert slow['charged_bounded_jump_commands'] == slow['input_head_unit_distance_if_expanded']
            assert jump['charged_bounded_jump_commands'] <= 2 * m
            assert slow['input_head_reversals'] == jump['input_head_reversals']
            rows.append(dict(m=m, original_bits=n, buffer_capacity=capacity,
                             input_reads=2 * m,
                             one_cell_moves=slow['input_head_unit_distance_if_expanded'],
                             unrestricted_relocations=jump['charged_bounded_jump_commands'],
                             input_reversals=slow['input_head_reversals'],
                             two_head_moves=two['physical_unit_head_moves'],
                             scratch_and_index_bits_upper=slow['visited_work_cells_upper_bound'],
                             fresh_address_write_implementation_bits=ram['binary_address_bit_writes']))
        # Validate the full canonical syntax in addition to the promise-only route.
        tag, answer, meter = old.rat_decide(encoded, True)
        assert tag == 'CANONICAL' and answer
        assert meter['indexed_bit_probes'] >= n
    return rows


def primitive_simulation():
    cases = state_checks = 0
    representatives = []
    for m in range(1, 5):
        representative = None
        for a in product((0, 1), repeat=m):
            for b in product((0, 1), repeat=m):
                sim = old.simulate_one_shared(old.compact_source(a, b, 2 * m + 3))
                assert sim['output'] == str(int(a == b))
                source, tape = sim['Mk'], sim['M1']
                n = source['input_length_bits_including_implicit_sentinel']
                tv = source['transitions']
                assert tape['transitions'] == 4 * n * tv + 1
                assert tape['physical_head_steps'] == 4 * (n - 1) * tv
                reads = tape['physical_cell_probes']
                writes = tape['physical_write_events_including_unchanged']
                moves = tape['physical_head_steps']
                control = tape['transitions']
                separate_units = reads + writes + moves + control
                assert separate_units == (16 * n - 4) * tv + 2
                assert tape['actual_track_symbol_marker_changes'] <= writes * 5
                cases += 1
                state_checks += sim['independent_same_step_checks']
                if a == b == (0,) * m:
                    representative = dict(m=m, physical_cells=n, virtual_steps=tv,
                                          combined_transitions=tape['transitions'],
                                          reads=reads, writes_including_unchanged=writes,
                                          one_cell_moves=moves, finite_control_updates=control,
                                          total_separate_units=separate_units)
        assert representative
        representatives.append(representative)
    return dict(cases=cases, state_equivalence_checks=state_checks,
                four_sweep_return_is_charged=True, examples=representatives)


def independent_bw_replay():
    c, e = Fraction(31, 25), Fraction(31, 50)
    def compose(u, v):
        mu, nu, ell = u
        other_mu, other_nu, other_ell = v
        r = c * (c + ell * e) * nu / (c + e)
        return (max(mu, r * other_mu),
                1 / (1 / ((c + e) * mu) + 1 / (r * other_nu)), other_ell + 1)
    a = (Fraction(1), c + e - 1, 1)
    b = compose(a, a)
    final = compose(b, b)
    rho = c * (c + final[2] * e) * final[1] / (c + e)
    ce = c * final[0] * e
    q = max(e, rho / (c * final[0]))
    assert c > 1 and 0 <= e < 1 and c + e < 2
    assert all(mu >= 1 and 0 < nu < 1 and ell >= 1 for mu, nu, ell in (a, b, final))
    assert rho < 1 and ce < 1
    assert (c + e) * final[0] * q == final[1] * (c + final[2] * e)
    assert c * c * final[0] * q < c
    return dict(time_exponent=str(c), space_exponent=str(e), rho=str(rho),
                c_mu_epsilon=str(ce), final_time_exponent=str(c * c * final[0] * q),
                status='PASS; independent rational specialization of published lemmas')


def main():
    result = dict(status='PASS', source=source_checks(), access=access_traces(),
                  primitive_ledger=primitive_simulation(), bw_independent=independent_bw_replay(),
                  caveat='Finite declared-model checks; no empirical lower bound or unrestricted P vs NP claim.')
    result['checker_sha256'] = sha256(Path(__file__).read_bytes()).hexdigest()
    result['source_sha256'] = EXPECTED
    (ROOT / 'head_storage_results.json').write_text(json.dumps(result, indent=2) + '\n')
    print(json.dumps(result, indent=2))


if __name__ == '__main__':
    main()
