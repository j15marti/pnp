#!/usr/bin/env python3
"""
j2_stagnation_40plus.py
=======================
Tests the degree-3 collective frontier J_2(W) = (W + sum_i x_i W) intersect P_2
at n = 24..44 to locate the exact empirical onset of Alekhnovich-Razborov
degree-3 stagnation.

Optimization:
  Uses exact incremental U_2 persistence: in each round, only newly added P_2
  basis vectors (delta_W) are multiplied by x_1..x_n and inserted into the
  persistent top-down GF(2) echelon table U_pivots. Because every pivot has a
  distinct leading bit (msb), any degree <= 2 combination in U_2(W) is spanned
  exclusively by pivots with msb < d2.

Compatible with Python 3.8+.
"""

import itertools
import random
import time


# =====================================================================
# 1. SPARSE GF(2) P_3 RING + EXACT INCREMENTAL J_2
# =====================================================================

class BooleanRingP3:
    def __init__(self, n):
        self.n = n
        self.monos = []
        self.idx = {}

        # Low bits: degree 0, 1, 2 (constant 1 at bit 0)
        for deg in (0, 1, 2):
            for comb in itertools.combinations(range(n), deg):
                mask = 0
                for v in comb:
                    mask |= (1 << v)
                self.idx[mask] = len(self.monos)
                self.monos.append(mask)
        self.d2 = len(self.monos)

        # High bits: degree 3
        for comb in itertools.combinations(range(n), 3):
            mask = (1 << comb[0]) | (1 << comb[1]) | (1 << comb[2])
            self.idx[mask] = len(self.monos)
            self.monos.append(mask)
        self.total = len(self.monos)
        self.d3_only = self.total - self.d2

    def poly_from_masks(self, masks):
        vec = 0
        for m in masks:
            vec ^= (1 << self.idx[m])
        return vec

    def affine_form(self, var_list, const_bit):
        masks = [1 << v for v in var_list]
        if const_bit & 1:
            masks.append(0)
        return masks

    def mul_mask_lists(self, a_masks, b_masks):
        counts = {}
        for ma in a_masks:
            for mb in b_masks:
                m = ma | mb
                counts[m] = counts.get(m, 0) ^ 1
        return [m for m, c in counts.items() if c == 1]

    def mul_vec_by_var(self, poly_vec, var_mask):
        out = 0
        v = poly_vec
        monos = self.monos
        idx = self.idx
        while v:
            lsb = v & -v
            pos = lsb.bit_length() - 1
            out ^= (1 << idx[monos[pos] | var_mask])
            v ^= lsb
        return out


def gf2_insert(pivots, vec):
    while vec:
        msb = vec.bit_length() - 1
        p = pivots.get(msb)
        if p is not None:
            vec ^= p
        else:
            pivots[msb] = vec
            return msb
    return -1


def gf2_in_span(pivots, vec):
    while vec:
        msb = vec.bit_length() - 1
        p = pivots.get(msb)
        if p is not None:
            vec ^= p
        else:
            return False
    return True


def compute_j2_incremental(ring, init_polys, max_rounds=12):
    """
    Exact incremental computation of the J_2 fixed point.
    Returns (final_dim_W, r1_gain, rounds, refuted).
    """
    W = {}
    U = {}
    delta_W = []

    for p in init_polys:
        msb = gf2_insert(W, p)
        if msb != -1:
            delta_W.append(W[msb])
            gf2_insert(U, W[msb])

    if gf2_in_span(W, 1):
        return len(W), 0, 0, True

    r1_gain = 0
    for rd in range(1, max_rounds + 1):
        next_delta = []

        # Only multiply newly acquired P_2 basis vectors
        for p in delta_W:
            for var in range(ring.n):
                prod = ring.mul_vec_by_var(p, 1 << var)
                msb = gf2_insert(U, prod)
                if 0 <= msb < ring.d2:
                    row = U[msb]
                    w_msb = gf2_insert(W, row)
                    if w_msb != -1:
                        next_delta.append(W[w_msb])
                        if w_msb == 0:  # constant 1 derived immediately!
                            if rd == 1:
                                r1_gain = len(next_delta)
                            return len(W), r1_gain, rd, True

        if rd == 1:
            r1_gain = len(next_delta)

        if gf2_in_span(W, 1):
            return len(W), r1_gain, rd, True
        if not next_delta:
            return len(W), r1_gain, rd, False

        delta_W = next_delta

    return len(W), r1_gain, max_rounds, False


# =====================================================================
# 2. FAST DPLL UNSAT CHECKER FOR NAE-3-SAT (SCALES TO n = 45+)
# =====================================================================

def nae_to_cnf(clauses):
    cnf = []
    for (v0, s0), (v1, s1), (v2, s2) in clauses:
        l0 = -(v0 + 1) if s0 else (v0 + 1)
        l1 = -(v1 + 1) if s1 else (v1 + 1)
        l2 = -(v2 + 1) if s2 else (v2 + 1)
        cnf.append((l0, l1, l2))
        cnf.append((-l0, -l1, -l2))
    return cnf


def dpll_is_sat(cnf):
    clauses = list(cnf)
    while True:
        unit = None
        for c in clauses:
            if not c:
                return False
            if len(c) == 1:
                unit = c[0]
                break
        if unit is None:
            break
        neg_u = -unit
        new_clauses = []
        for c in clauses:
            if unit in c:
                continue
            if neg_u in c:
                nc = tuple(x for x in c if x != neg_u)
                if not nc:
                    return False
                new_clauses.append(nc)
            else:
                new_clauses.append(c)
        clauses = new_clauses

    if not clauses:
        return True

    # MOMS heuristic: pick most frequent literal among shortest clauses
    min_len = min(len(c) for c in clauses)
    freq = {}
    for c in clauses:
        if len(c) == min_len:
            for l in c:
                freq[l] = freq.get(l, 0) + 1
    lit = max(freq, key=freq.get)

    for branch_lit in (lit, -lit):
        neg_b = -branch_lit
        sub = []
        ok = True
        for c in clauses:
            if branch_lit in c:
                continue
            if neg_b in c:
                nc = tuple(x for x in c if x != neg_b)
                if not nc:
                    ok = False
                    break
                sub.append(nc)
            else:
                sub.append(c)
        if ok and dpll_is_sat(sub):
            return True
    return False


def nae_to_polys(ring, n_free, clauses):
    polys = []
    for (v0, s0), (v1, s1), (v2, s2) in clauses:
        va = [v0] if v0 < n_free else []
        vb = [v1] if v1 < n_free else []
        vc = [v2] if v2 < n_free else []
        f1 = ring.affine_form(va + vb, 1 ^ s0 ^ s1)
        f2 = ring.affine_form(vb + vc, 1 ^ s1 ^ s2)
        polys.append(ring.poly_from_masks(ring.mul_mask_lists(f1, f2)))
    return polys


# =====================================================================
# 3. GENERATORS: LINEAR (LEVI GIRTH >= 6) vs. UNCONSTRAINED RANDOM
# =====================================================================

def sample_random_nae(rng, n_total, m_clauses):
    clauses = []
    for _ in range(m_clauses):
        vs = rng.sample(range(n_total), 3)
        clauses.append(tuple((v, rng.randrange(2)) for v in vs))
    return clauses


def sample_linear_nae(rng, n_total, m_clauses):
    """
    Samples a linear 3-uniform hypergraph (Levi girth >= 6: no two clauses
    share >= 2 variables) with random signs.
    """
    used_pairs = set()
    chosen = []
    attempts = 0
    max_attempts = m_clauses * 40
    while len(chosen) < m_clauses and attempts < max_attempts:
        attempts += 1
        a, b, c = sorted(rng.sample(range(n_total), 3))
        if (a, b) in used_pairs or (a, c) in used_pairs or (b, c) in used_pairs:
            continue
        used_pairs.add((a, b))
        used_pairs.add((a, c))
        used_pairs.add((b, c))
        chosen.append(((a, rng.randrange(2)), (b, rng.randrange(2)), (c, rng.randrange(2))))
    if len(chosen) < m_clauses:
        return None
    return chosen


# =====================================================================
# 4. BENCHMARK RUNNER
# =====================================================================

def run_track(label, sampler, configs, target_unsat=3):
    print("\n" + "=" * 92)
    print(label)
    print("=" * 92)
    for n_tot, m_cl, seed in configs:
        rng = random.Random(seed)
        n_free = n_tot - 1
        t_build = time.time()
        ring = BooleanRingP3(n_free)
        sat_ratio = (n_free * m_cl) / float(ring.d3_only)

        unsat_found = 0
        refuted_cnt = 0
        stagnant_cnt = 0
        r1_gains = []
        final_dims = []
        t0 = time.time()

        while unsat_found < target_unsat:
            clauses = sampler(rng, n_tot, m_cl)
            if clauses is None:
                continue
            if dpll_is_sat(nae_to_cnf(clauses)):
                continue

            unsat_found += 1
            polys = nae_to_polys(ring, n_free, clauses)
            f_dim, r1_gain, rds, ref = compute_j2_incremental(ring, polys)
            r1_gains.append(r1_gain)
            final_dims.append(f_dim)
            if ref:
                refuted_cnt += 1
            else:
                stagnant_cnt += 1

        dt = time.time() - t0
        avg_r1 = sum(r1_gains) / float(len(r1_gains))
        avg_dim = sum(final_dims) / float(len(final_dims))
        print(f"n_tot={n_tot:2d} (n_free={n_free:2d}) | m={m_cl:2d} | "
              f"n*m/C(n,3)={sat_ratio:5.2f} | avg_R1_gain={avg_r1:5.1f} | "
              f"avg_W={avg_dim:5.1f}/{ring.d2:<4d} | "
              f"J2_refuted={refuted_cnt}/{target_unsat} | STAGNANT={stagnant_cnt} | {dt:.2f}s")


if __name__ == "__main__":
    # Track A: Linear (Levi girth >= 6) UNSAT NAE-3-SAT (zero 2-var clause overlaps)
    run_track(
        "TRACK A: Linear (Levi girth >= 6) UNSAT NAE-3-SAT (m/n ~ 2.25)",
        sample_linear_nae,
        [
            (24, 54, 201),
            (28, 63, 202),
            (32, 72, 203),
            (36, 81, 204),
            (40, 90, 205),
        ],
        target_unsat=3,
    )

    # Track B: Unconstrained Random UNSAT NAE-3-SAT at n = 36, 40, 44 (m/n ~ 2.15)
    run_track(
        "TRACK B: Unconstrained Random UNSAT NAE-3-SAT (m/n ~ 2.15)",
        sample_random_nae,
        [
            (36, 77, 301),
            (40, 86, 302),
            (44, 95, 303),
        ],
        target_unsat=3,
    )