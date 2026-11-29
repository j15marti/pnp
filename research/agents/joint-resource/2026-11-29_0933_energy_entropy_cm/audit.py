#!/usr/bin/env python3
"""Reproducible finite checks for the joint-resource note.

Standard library only. Run: python3 audit.py [--canonical]
The optional canonical intake needs node and the three pinned files named below.
Counts are exact logical checks, not measurements of minimal Turing-machine cost.
"""
from __future__ import annotations

import argparse
from collections import Counter
from decimal import Decimal, localcontext
from fractions import Fraction
from hashlib import sha256
from itertools import combinations, product
import json
from math import comb, floor, log2
from pathlib import Path
import random
import subprocess

ROOT = Path(__file__).resolve().parent


def literal_value(lit, assignment):
    return bool((assignment >> (abs(lit) - 1)) & 1) == (lit > 0)


def energy(clauses, assignment):
    return sum(not any(literal_value(lit, assignment) for lit in c) for c in clauses)


def choose(n, k):
    return comb(n, k) if 0 <= k <= n else 0


def index_checks():
    cases = assignments = 0
    rows = []
    for k in range(1, 9):
        for a in range(1 << k):
            for j in range(k):
                for b in (0, 1):
                    clauses = [(i + 1 if (a >> i) & 1 else -i - 1,) for i in range(k)]
                    clauses.append((j + 1 if b else -j - 1,))
                    histogram = Counter(energy(clauses, x) for x in range(1 << k))
                    match = ((a >> j) & 1) == b
                    expected = {e: (choose(k - 1, e) + choose(k - 1, e - 2)
                                      if match else 2 * choose(k - 1, e - 1))
                                for e in range(k + 2)}
                    assert all(histogram[e] == count for e, count in expected.items())
                    assert min(histogram) == (0 if match else 1)
                    # A genuine reordering leaves every assignment's energy unchanged.
                    reordered = clauses[-1:] + clauses[:-1]
                    assert all(energy(reordered, x) == energy(clauses, x)
                               for x in range(1 << k))
                    cases += 1
                    assignments += 1 << k
        signatures = {tuple((a >> j) & 1 for j in range(k)) for a in range(1 << k)}
        assert len(signatures) == 1 << k
    for k in (2, 4, 8, 16, 32, 64, 128, 256):
        w = k.bit_length()
        q = w + 1
        exact = sum(p // q for p in range(1, k * q + 1))
        formula = q * k * (k - 1) // 2 + k
        assert exact == formula
        # Elias-gamma k header, followed by k data records and one query record.
        nbits = 2 * (k.bit_length() - 1) + 1 + (k + 1) * q
        rows.append(dict(k=k, index_bits=w, encoded_bits=nbits,
                         record_cut_entropy_sum=k * (k + 1) // 2,
                         every_bit_cut_entropy_sum=exact))
    return dict(formula_cases=cases, assignment_energy_checks=assignments,
                reordering_energy_checks=assignments, scaling=rows)


def selector(clauses, n):
    z = n + 1
    ys = list(range(n + 2, n + 2 + len(clauses)))
    u, v = n + len(clauses) + 2, n + len(clauses) + 3
    out = []
    for c, y in zip(clauses, ys):
        assert len(c) == 3 and len(set(map(abs, c))) == 3
        a, b, d = c
        out.extend([(z, a, y), (-y, b, d)])
    out.extend([(-z, su * u, sv * v) for su, sv in product((-1, 1), repeat=2)])
    assert len(out) == 2 * len(clauses) + 4
    assert all(len(set(map(abs, c))) == 3 for c in out)
    return out, v, z, ys


def selector_checks():
    source_clauses = [tuple((i + 1) * s for i, s in enumerate(signs))
                      for signs in product((-1, 1), repeat=3)]
    cases = full_assignments = fiber_checks = paths = path_states = 0
    labels = Counter()
    for subset in range(1 << len(source_clauses)):
        f = [c for i, c in enumerate(source_clauses) if (subset >> i) & 1]
        g, ng, z, ys = selector(f, 3)
        minima = {(x, b): len(g) for x in range(8) for b in (0, 1)}
        for assignment in range(1 << ng):
            x, b = assignment & 7, (assignment >> (z - 1)) & 1
            minima[x, b] = min(minima[x, b], energy(g, assignment))
            full_assignments += 1
        for x in range(8):
            for b in (0, 1):
                assert minima[x, b] == b + (1 - b) * energy(f, x)
                fiber_checks += 1
        hits = [x for x in range(8) if energy(f, x) == 0]
        assert min(minima.values()) == (0 if hits else 1)
        start = 1 << (z - 1)
        assert energy(g, start) == 1
        labels['SAT' if hits else 'UNSAT'] += 1
        if hits:
            target = hits[0]
            state = start
            trajectory = [state]
            for i in range(3):
                if (target >> i) & 1:
                    state ^= 1 << i
                    trajectory.append(state)
            for c, y in zip(f, ys):
                if not literal_value(c[0], target):
                    state ^= 1 << (y - 1)
                    trajectory.append(state)
            state ^= 1 << (z - 1)
            trajectory.append(state)
            assert len(trajectory) - 1 <= 3 + len(f) + 1
            assert all((a ^ b).bit_count() == 1 for a, b in zip(trajectory, trajectory[1:]))
            assert [energy(g, x) for x in trajectory] == [1] * (len(trajectory) - 1) + [0]
            paths += 1
            path_states += len(trajectory)
        cases += 1
    return dict(source_formulas=cases, source_labels=dict(labels),
                transformed_assignments_checked=full_assignments,
                conditional_energy_identities=fiber_checks,
                nonincreasing_paths=paths, path_states_checked=path_states)


def peak_and_flmv_checks():
    rng = random.Random(20261129)
    for _ in range(10000):
        s0, b = rng.randrange(8), rng.randrange(1, 6)
        s, values = s0, []
        for _ in range(rng.randrange(1, 101)):
            s = rng.randrange(s + b + 1)
            values.append(s)
        peak = max([s0] + values)
        r = max(0, (peak - s0 + b - 1) // b)
        ramp = r * peak - b * r * (r - 1) // 2
        cm = sum(max(1, s) for s in values)
        assert cm >= ramp
    with localcontext() as ctx:
        ctx.prec = 60
        low, high = Decimal(1), Decimal(2)
        for _ in range(200):
            mid = (low + high) / 2
            if 2 * mid ** 3 - mid - 2 < 0:
                low = mid
            else:
                high = mid
        rows = []
        for a in ['1.05', '1.10', '1.15', '1.20']:
            c = Decimal(a)
            beta = ((c + 2) / c ** 2 - c) / 2
            rows.append(dict(time_exponent=a, beta=str(beta),
                             direct_cm_exclusion_below=str(2 * beta)))
    return dict(bounded_growth_traces=10000, root_interval=[str(low), str(high)],
                strict_flmv_frontier=rows)


def solve_linear(a, b):
    a = [list(row) + [rhs] for row, rhs in zip(a, b)]
    n = len(a)
    for j in range(n):
        p = next(i for i in range(j, n) if a[i][j])
        a[j], a[p] = a[p], a[j]
        scale = a[j][j]
        a[j] = [v / scale for v in a[j]]
        for i in range(n):
            if i != j and a[i][j]:
                scale = a[i][j]
                a[i] = [v - scale * w for v, w in zip(a[i], a[j])]
    return [row[-1] for row in a]


def markov_checks():
    rows = []
    for ground in (2, 4, 8):
        for gap in (0, 1, 2, 3):
            n = 2 * (ground + 1)
            portal_a, portal_b = ground, 2 * ground + 1
            edges = [(i, portal_a) for i in range(ground)]
            edges += [(ground + 1 + i, portal_b) for i in range(ground)]
            edges += [(portal_a, portal_b)]
            energies = [0] * n
            energies[portal_a] = energies[portal_b] = gap
            weight = [Fraction(1, 1 << e) for e in energies]
            total = sum(weight)
            pi = [w / total for w in weight]
            p = [[Fraction(0) for _ in range(n)] for _ in range(n)]
            proposal = Fraction(1, 2 * (ground + 1))
            for a, b in edges:
                p[a][b] = proposal * min(1, weight[b] / weight[a])
                p[b][a] = proposal * min(1, weight[a] / weight[b])
            for i in range(n):
                p[i][i] = 1 - sum(p[i])
            assert all(sum(pi[i] * p[i][j] for i in range(n)) == pi[j] for j in range(n))
            na = ground + 1
            mass = sum(pi[:na])
            phi = sum(pi[i] * sum(p[i][na:]) for i in range(na)) / mass
            h = log2(float(mass / max(pi[:na])))
            dist = [pi[i] / mass for i in range(na)]
            horizon = floor(1 / (2 * phi))
            for t in range(horizon + 1):
                survive = sum(dist)
                assert 1 - survive <= t * phi
                assert max(dist) / survive <= Fraction(2) * max(pi[:na]) / mass
                dist = [sum(dist[i] * p[i][j] for i in range(na)) for j in range(na)]
            matrix = [[Fraction(i == j) - p[i][j] for j in range(na)] for i in range(na)]
            hitting = solve_linear(matrix, [Fraction(1)] * na)
            mean_tau = sum((pi[i] / mass) * hitting[i] for i in range(na))
            assert mean_tau >= 1 / (4 * phi)
            # Fixed-length faithful full-chain state encoding, not minimal storage.
            state_bits = (n - 1).bit_length()
            mean_cm = state_bits * mean_tau
            assert float(mean_cm) >= max(0.0, h - 1) / (4 * float(phi))
            rows.append(dict(ground_states=ground, gap=gap, beta=1,
                             conductance=str(phi), conditional_min_entropy=h,
                             exact_mean_exit_time=str(mean_tau),
                             fixed_state_bits=state_bits, exact_mean_cm=str(mean_cm),
                             survival_steps_checked=horizon + 1))
    return rows


def parse_dimacs(text):
    return [tuple(map(int, line.split()[:-1])) for line in text.splitlines()
            if line and not line.startswith(('p', 'c'))]


def canonical_selector_check():
    corpus = json.loads((ROOT / 'canonical_benchmarks.json').read_text())
    instance = next(i for i in corpus['instances'] if i['id'] == 'RANDOM-3CNF-40')
    clauses = parse_dimacs(instance['dimacs'])
    nodes = leaves = scans = 0
    def replay(tree, assigned):
        nonlocal nodes, leaves, scans
        nodes += 1
        assigned = dict(assigned)
        changed = True
        while changed:
            changed = False
            for ci, clause in enumerate(clauses, 1):
                scans += 1
                if any(assigned.get(abs(l)) == (l > 0) for l in clause
                       if abs(l) in assigned):
                    continue
                unknown = [l for l in clause if abs(l) not in assigned]
                if not unknown:
                    assert tree.get('conflict') == ci
                    leaves += 1
                    return
                if len(unknown) == 1:
                    lit = unknown[0]
                    assigned[abs(lit)] = lit > 0
                    changed = True
        split = tree['split']
        assert split not in assigned
        replay(tree['positive'], {**assigned, split: True})
        replay(tree['negative'], {**assigned, split: False})
    replay(instance['reference_tree'], {})
    g, ng, z, ys = selector(clauses, instance['nvars'])
    known = 1 << (z - 1)
    assert energy(g, known) == 1
    violated = [i for i, c in enumerate(g) if energy([c], known)]
    assert len(violated) == 1
    paired_sat = [c for i, c in enumerate(g) if i != violated[0]]
    assert energy(paired_sat, known) == 0
    dimacs = 'p cnf %d %d\n' % (ng, len(g))
    dimacs += ''.join(' '.join(map(str, c)) + ' 0\n' for c in g)
    return dict(source='RANDOM-3CNF-40', source_n=40, source_m=len(clauses),
                source_sha256=sha256(instance['dimacs'].encode()).hexdigest(),
                replay_nodes=nodes, replay_leaves=leaves, replay_clause_scans=scans,
                transformed_n=ng, transformed_m=len(g),
                transformed_dimacs_bits=8 * len(dimacs.encode()),
                transformed_sha256=sha256(dimacs.encode()).hexdigest(),
                known_assignment_energy=1,
                certified_minimum_energy=1,
                certificate='replayed source UNSAT tree plus the proved selector-energy identity',
                paired_sat_removed_clause_id=violated[0] + 1,
                paired_sat_witness_energy=0)


def native_intake():
    corpus = json.loads((ROOT / 'canonical_benchmarks.json').read_text())
    registry = json.loads((ROOT / 'canonical_registry.json').read_text())
    out = []
    for name in ('JOINT-24', 'RANDOM-3CNF-40'):
        instance = next(i for i in corpus['instances'] if i['id'] == name)
        recorded = next(i for i in registry['instances'] if i['alias'] == 'EB-' + name)
        prefix = ROOT / name
        subprocess.run(['node', str(ROOT / 'canonical_compile.js'),
                        str(ROOT / 'canonical_benchmarks.json'), name, str(prefix)],
                       check=True, capture_output=True, text=True)
        native_bytes = prefix.with_suffix('.eb.json').read_bytes()
        map_bytes = prefix.with_suffix('.map.json').read_bytes()
        assert sha256(native_bytes).hexdigest() == recorded['sha256']
        assert len(native_bytes) * 8 == recorded['N_bits']
        assert sha256(map_bytes).hexdigest() == recorded['source_map_sha256']
        assert sha256(instance['dimacs'].encode()).hexdigest() == recorded['source_cnf']['sha256']
        net = json.loads(native_bytes)
        parents = list(range(4 * len(net['types'])))
        parity = [0] * len(parents)
        rank = [0] * len(parents)
        def find(x):
            if parents[x] != x:
                p = parents[x]
                parents[x], bit = find(p)
                parity[x] ^= bit
            return parents[x], parity[x]
        def union(x, y, sign):
            a, pa = find(x)
            b, pb = find(y)
            if a == b:
                assert pa ^ pb == sign
                return
            if rank[a] < rank[b]:
                a, b = b, a
            parents[b] = a
            parity[b] = pa ^ pb ^ sign
            rank[a] += int(rank[a] == rank[b])
        for a, b, sign in net['edges']:
            union(a, b, sign)
        for v, kind in enumerate(net['types']):
            if kind == 'E':
                for j in range(1, 4):
                    union(4 * v, 4 * v + j, 0)
        roots = sorted({find(p)[0] for p in range(len(parents))})
        index = {r: i for i, r in enumerate(roots)}
        pivots = {}
        for v, kind in enumerate(net['types']):
            if kind != 'B':
                continue
            row = rhs = 0
            for j in range(4):
                r, sign = find(4 * v + j)
                row ^= 1 << index[r]
                rhs ^= sign
            while row:
                p = row.bit_length() - 1
                if p not in pivots:
                    pivots[p] = (row, rhs)
                    break
                other, bit = pivots[p]
                row ^= other
                rhs ^= bit
            if not row:
                assert rhs == 0
        out.append(dict(instance=recorded['alias'], sha256=recorded['sha256'],
                        N_bits=recorded['N_bits'], guard='EMPTY', residual='ROOT',
                        signed_equality_components=len(roots),
                        balance_parity_rank=len(pivots),
                        affine_free_dimension=len(roots) - len(pivots),
                        status='authenticated; necessary parity closure consistent; no native decision claimed'))
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--canonical', action='store_true')
    args = parser.parse_args()
    results = dict(status='PASS',
                   scope='finite exact checks; asymptotic theorems are proved in the companion note',
                   index=index_checks(), selector=selector_checks(),
                   peak_flmv=peak_and_flmv_checks(), markov=markov_checks())
    if args.canonical:
        results['canonical_intake'] = native_intake()
        results['canonical_selector'] = canonical_selector_check()
    results['audit_sha256'] = sha256(Path(__file__).read_bytes()).hexdigest()
    path = ROOT / 'results.json'
    path.write_text(json.dumps(results, indent=2) + '\n')
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    main()
