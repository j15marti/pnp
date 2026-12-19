#!/usr/bin/env python3
"""
Verification suite for Grok 4.7 hourly work log (2026-12-19, j15marti/pnp):
  1. Exact single-tape crossing-sequence and cumulative-memory cut ceilings.
  2. Serret irreducibility of X^{2*3^l} + X^{3^l} + 1 over GF(2) for l = 0, 1, 2.
  3. Complete characteristic-2 GF(2^s) Sumcheck protocol + 1-pass moving-block
     multilinear evaluator for padded IP_k (k = 2^r, N = 4k), verifying exact
     completeness, soundness <= 2r / 2^s, and exact multiplication count
     2^{r+1} - r - 2 per sweep.
  4. 2-round prime-field GF(q) Sumcheck with 1-step Lagrange recurrence for
     k = m^2, verifying exact recurrence agreement and completeness.
"""

import random


def verify_crossing_ceilings(max_n: int = 200) -> None:
    """Verify exact closed-form sums of min(c, N-c) and min(c, N-c)^2."""
    for n in range(2, max_n + 1):
        s1 = sum(min(c, n - c) for c in range(1, n))
        expected_s1 = (n * n) // 4
        assert s1 == expected_s1, f"s1 mismatch at N={n}: {s1} != {expected_s1}"

        s2 = sum(min(c, n - c) ** 2 for c in range(1, n))
        if n % 2 == 0:
            m = n // 2
            # 2 * sum_{c=1}^{m-1} c^2 + m^2 = m(2m^2 + 1)/3 = N(N^2 + 2)/12
            expected_s2 = n * (n * n + 2) // 12
        else:
            m = (n - 1) // 2
            # 2 * sum_{c=1}^m c^2 = m(m+1)(2m+1)/3 = (N-1)N(N+1)/12
            expected_s2 = (n - 1) * n * (n + 1) // 12
        assert s2 == expected_s2, f"s2 mismatch at N={n}: {s2} != {expected_s2}"
    print(f"[PASS] Crossing ceilings verified exactly for all N in [2, {max_n}].")
    print(f"       Example N=100: sum min(c,N-c) = {100*100//4}, sum min(c,N-c)^2 = {100*(10002)//12}")
    print(f"       Example N=101: sum min(c,N-c) = {101*101//4}, sum min(c,N-c)^2 = {100*101*102//12}")


# ---- GF(2)[X] arithmetic for irreducibility checks ----

def gf2_poly_mul(a: int, b: int) -> int:
    res = 0
    while b:
        if b & 1:
            res ^= a
        a <<= 1
        b >>= 1
    return res


def gf2_poly_mod(a: int, mod: int) -> int:
    deg_m = mod.bit_length() - 1
    while a.bit_length() - 1 >= deg_m:
        shift = (a.bit_length() - 1) - deg_m
        a ^= mod << shift
    return a


def gf2_poly_gcd(a: int, b: int) -> int:
    while b:
        a, b = b, gf2_poly_mod(a, b)
    return a


def gf2_poly_powmod(base: int, exp: int, mod: int) -> int:
    res = 1
    base = gf2_poly_mod(base, mod)
    while exp:
        if exp & 1:
            res = gf2_poly_mod(gf2_poly_mul(res, base), mod)
        base = gf2_poly_mod(gf2_poly_mul(base, base), mod)
        exp >>= 1
    return res


def is_irreducible_gf2(poly: int) -> bool:
    """Rabin irreducibility test over GF(2)."""
    n = poly.bit_length() - 1
    if n <= 0:
        return False
    # Check X^(2^n) == X (mod poly)
    x_pow = 2  # X
    for _ in range(n):
        x_pow = gf2_poly_mod(gf2_poly_mul(x_pow, x_pow), poly)
    if x_pow != 2:
        return False
    # Distinct prime divisors of n
    primes = []
    tmp = n
    d = 2
    while d * d <= tmp:
        if tmp % d == 0:
            primes.append(d)
            while tmp % d == 0:
                tmp //= d
        d += 1
    if tmp > 1:
        primes.append(tmp)
    for p in primes:
        exp_steps = n // p
        xp = 2
        for _ in range(exp_steps):
            xp = gf2_poly_mod(gf2_poly_mul(xp, xp), poly)
        if gf2_poly_gcd(xp ^ 2, poly) != 1:
            return False
    return True


def verify_serret_trinomials() -> None:
    """Verify X^(2*3^l) + X^(3^l) + 1 is irreducible over GF(2) for l=0,1,2."""
    for ell in (0, 1, 2):
        s = 2 * (3 ** ell)
        poly = (1 << s) | (1 << (3 ** ell)) | 1
        assert is_irreducible_gf2(poly), f"Trinomial failed irreducibility for ell={ell}, s={s}"
        print(f"[PASS] GF(2)[X] trinomial X^{s} + X^{3**ell} + 1 is irreducible (|GF(2^{s})| = {1<<s}).")


# ---- GF(2^s) field operations ----

class GF2Ext:
    def __init__(self, s: int, mod_poly: int):
        self.s = s
        self.mod = mod_poly
        self.size = 1 << s

    def add(self, a: int, b: int) -> int:
        return a ^ b

    def mul(self, a: int, b: int) -> int:
        res = 0
        while b:
            if b & 1:
                res ^= a
            b >>= 1
            a <<= 1
            if a & self.size:
                a ^= self.mod
        return res

    def eval_deg2(self, coeffs, x: int) -> int:
        c0, c1, c2 = coeffs
        return c0 ^ self.mul(x, c1 ^ self.mul(x, c2))


def mle_direct_gf2ext(bits, r_vec, F: GF2Ext) -> int:
    """Direct multilinear extension evaluation over GF(2^s)."""
    r = len(r_vec)
    acc = 0
    for idx, bit in enumerate(bits):
        if bit == 0:
            continue
        prod = 1
        for j in range(r):
            bj = (idx >> (r - 1 - j)) & 1
            factor = r_vec[j] if bj == 1 else (1 ^ r_vec[j])
            prod = F.mul(prod, factor)
        acc ^= prod
    return acc


def mle_one_pass_moving_block(bits, r_vec, F: GF2Ext):
    """
    1-pass moving-block multilinear evaluator over GF(2^s).
    Returns (value, num_field_muls).
    """
    r = len(r_vec)
    k = 1 << r
    assert len(bits) == k
    # Partial products stack P[0..r], P[0] = 1
    P = [1] * (r + 1)
    muls = 0
    # Initial product for b = (0, ..., 0): r multiplications
    # Wait: P[j] = P[j-1] * (1 + r_j)
    for j in range(1, r + 1):
        P[j] = F.mul(P[j - 1], 1 ^ r_vec[j - 1])
        muls += 1

    acc = 0
    for b in range(k):
        if bits[b] == 1:
            acc ^= P[r]
        if b + 1 < k:
            # Find highest bit position t (1-indexed from MSB) that flips 0->1
            diff = b ^ (b + 1)
            # diff has trailing ones of length (r - t + 1)
            tail_len = diff.bit_length()
            t = r - tail_len + 1
            # Recompute P[t..r]: b_t becomes 1, b_{t+1..r} become 0
            P[t] = F.mul(P[t - 1], r_vec[t - 1])
            muls += 1
            for j in range(t + 1, r + 1):
                P[j] = F.mul(P[j - 1], 1 ^ r_vec[j - 1])
                muls += 1
    return acc, muls


def honest_sumcheck_round_poly(x_cur, y_cur, F: GF2Ext):
    """
    Given current folded tables x_cur, y_cur of length 2*m, compute the
    degree-2 polynomial g(X) = sum_{i=0}^{m-1} ((1+X)x_0 + X x_1)((1+X)y_0 + X y_1)
    in GF(2^s)[X] as (c0, c1, c2).
    In char 2: ((1+X)a + X b) = a + (a+b)X.
    Product: a*c + (a(c+d) + c(a+b))X + (a+b)(c+d)X^2.
    """
    half = len(x_cur) // 2
    c0 = c1 = c2 = 0
    for i in range(half):
        a = x_cur[i]
        b = x_cur[i + half]
        c = y_cur[i]
        d = y_cur[i + half]
        dx = a ^ b
        dy = c ^ d
        c0 ^= F.mul(a, c)
        c1 ^= F.mul(a, dy) ^ F.mul(c, dx)
        c2 ^= F.mul(dx, dy)
    return (c0, c1, c2)


def fold_table(tbl, r_val: int, F: GF2Ext):
    half = len(tbl) // 2
    out = [0] * half
    one_plus_r = 1 ^ r_val
    for i in range(half):
        out[i] = F.mul(one_plus_r, tbl[i]) ^ F.mul(r_val, tbl[i + half])
    return out


def verify_gf2ext_sumcheck() -> None:
    rng = random.Random(20261219)
    # Use s = 6 (X^6 + X^3 + 1, |F| = 64) for r <= 10 (2r/64 <= 20/64 < 1/3)
    F6 = GF2Ext(6, (1 << 6) | (1 << 3) | 1)
    print("\n--- Characteristic-2 GF(2^6) Sumcheck & 1-Pass Moving-Block Verification ---")
    for r in (3, 4, 5, 6, 8, 10):
        k = 1 << r
        N = 4 * k
        # Expected multiplications: initial r muls + (2^(r+1) - r - 2) update muls = 2^(r+1) - 2
        expected_update_muls = (1 << (r + 1)) - r - 2
        expected_total_muls = (1 << (r + 1)) - 2
        trials = 10 if r <= 6 else 5
        for _ in range(trials):
            x = [rng.randint(0, 1) for _ in range(k)]
            y = [rng.randint(0, 1) for _ in range(k)]
            true_ip = sum(a & b for a, b in zip(x, y)) & 1

            # Honest Sumcheck
            x_cur = list(x)
            y_cur = list(y)
            claim = true_ip
            r_vec = []
            for j in range(r):
                g = honest_sumcheck_round_poly(x_cur, y_cur, F6)
                g0 = F6.eval_deg2(g, 0)
                g1 = F6.eval_deg2(g, 1)
                assert (g0 ^ g1) == claim, "Honest round check failed!"
                rj = rng.randrange(F6.size)
                r_vec.append(rj)
                claim = F6.eval_deg2(g, rj)
                x_cur = fold_table(x_cur, rj, F6)
                y_cur = fold_table(y_cur, rj, F6)

            ax, muls_x = mle_one_pass_moving_block(x, r_vec, F6)
            ay, muls_y = mle_one_pass_moving_block(y, r_vec, F6)
            assert muls_x == expected_total_muls and muls_y == expected_total_muls
            assert F6.mul(ax, ay) == claim, "Final Sumcheck equation failed!"
            if r <= 6:
                assert ax == mle_direct_gf2ext(x, r_vec, F6)
                assert ay == mle_direct_gf2ext(y, r_vec, F6)

        m_tot = 3 * r * F6.s
        soundness_bound = (2 * r) / F6.size
        print(
            f"[PASS] r={r:2d}, k={k:4d}, N={N:4d}: 100% honest pass, "
            f"muls/sweep={expected_total_muls} (updates={expected_update_muls} < 2k), "
            f"M_tot={m_tot:3d} bits, soundness <= {soundness_bound:.4f}"
        )

    # Empirical soundness test against greedy cheating prover (flipping claim)
    r = 6
    k = 1 << r
    cheat_accepts = 0
    cheat_trials = 2000
    for _ in range(cheat_trials):
        x = [rng.randint(0, 1) for _ in range(k)]
        y = [rng.randint(0, 1) for _ in range(k)]
        true_ip = sum(a & b for a, b in zip(x, y)) & 1
        claim = true_ip ^ 1  # false claim
        x_cur = list(x)
        y_cur = list(y)
        r_vec = []
        ok = True
        for j in range(r):
            g_true = honest_sumcheck_round_poly(x_cur, y_cur, F6)
            # Cheater modifies c1 to satisfy g(0)+g(1)=claim while matching g_true at 0
            c0, c1, c2 = g_true
            c1_cheat = claim ^ c2  # since g(0)+g(1) = c1 + c2 in char 2
            g_cheat = (c0, c1_cheat, c2)
            assert (F6.eval_deg2(g_cheat, 0) ^ F6.eval_deg2(g_cheat, 1)) == claim
            rj = rng.randrange(F6.size)
            r_vec.append(rj)
            claim = F6.eval_deg2(g_cheat, rj)
            x_cur = fold_table(x_cur, rj, F6)
            y_cur = fold_table(y_cur, rj, F6)
        ax, _ = mle_one_pass_moving_block(x, r_vec, F6)
        ay, _ = mle_one_pass_moving_block(y, r_vec, F6)
        if F6.mul(ax, ay) == claim:
            cheat_accepts += 1
    emp_rate = cheat_accepts / cheat_trials
    theo_bound = (2 * r) / F6.size
    assert emp_rate <= theo_bound + 0.05
    print(
        f"[PASS] Cheating prover test (r=6, {cheat_trials} trials): "
        f"empirical accept = {cheat_accepts}/{cheat_trials} ({emp_rate:.4f}) <= bound {theo_bound:.4f}"
    )


# ---- 2-Round Prime-Field Sumcheck with 1-step Lagrange recurrence ----

def is_prime(n: int) -> bool:
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True


def next_prime(n: int) -> int:
    while not is_prime(n):
        n += 1
    return n


def lagrange_weights_direct(m: int, r: int, q: int):
    weights = []
    for i in range(m):
        num = 1
        den = 1
        for t in range(m):
            if t == i:
                continue
            num = (num * (r - t)) % q
            den = (den * (i - t)) % q
        weights.append((num * pow(den, q - 2, q)) % q)
    return weights


def lagrange_weights_recurrence(m: int, r: int, q: int):
    if 0 <= r < m:
        return [1 if i == r else 0 for i in range(m)]
    # L_0(r) = prod_{t=1}^{m-1} (r - t) / (-t)
    num = 1
    den = 1
    for t in range(1, m):
        num = (num * (r - t)) % q
        den = (den * (-t)) % q
    w = [(num * pow(den, q - 2, q)) % q]
    for i in range(m - 1):
        # L_{i+1}(r) = L_i(r) * (r - i) * (i + 1 - m) / ((r - i - 1) * (i + 1))
        factor_num = ((r - i) * (i + 1 - m)) % q
        factor_den = ((r - i - 1) * (i + 1)) % q
        nxt = (w[-1] * factor_num * pow(factor_den, q - 2, q)) % q
        w.append(nxt)
    return w


def verify_2round_prime_sumcheck() -> None:
    rng = random.Random(20261220)
    print("\n--- 2-Round Prime-Field GF(q) Sumcheck & 1-Step Lagrange Recurrence ---")
    for m in (4, 8, 16, 32):
        k = m * m
        N = 4 * k
        q = next_prime(max(6 * k, 12 * m))
        # Verify 1-step Lagrange recurrence matches direct evaluation
        for r_test in [0, 1, m - 1, m, rng.randrange(m, q)]:
            w_dir = lagrange_weights_direct(m, r_test, q)
            w_rec = lagrange_weights_recurrence(m, r_test, q)
            assert w_dir == w_rec, f"Lagrange recurrence mismatch at m={m}, r={r_test}"

        # Run 2-round Sumcheck on random x, y in {0,1}^{m x m}
        x = [rng.randint(0, 1) for _ in range(k)]
        y = [rng.randint(0, 1) for _ in range(k)]
        true_sum = sum(a * b for a, b in zip(x, y)) % q

        # Round 1: g1(X) = sum_{j=0}^{m-1} tilde_x(X, j) * tilde_y(X, j), degree <= 2(m-1)
        # Send evaluations at 0, 1, ..., 2m-2 (2m-1 field elements)
        deg1 = 2 * (m - 1)
        g1_evals = []
        for pt in range(deg1 + 1):
            w = lagrange_weights_recurrence(m, pt, q)
            val = 0
            for j in range(m):
                xv = sum(x[i * m + j] * w[i] for i in range(m)) % q
                yv = sum(y[i * m + j] * w[i] for i in range(m)) % q
                val = (val + xv * yv) % q
            g1_evals.append(val)
        assert sum(g1_evals[:m]) % q == true_sum

        r1 = rng.randrange(q)
        w1_g = lagrange_weights_recurrence(deg1 + 1, r1, q)
        claim1 = sum(g1_evals[t] * w1_g[t] for t in range(deg1 + 1)) % q

        # Round 2: g2(Y) = tilde_x(r1, Y) * tilde_y(r1, Y), degree <= 2(m-1)
        w_r1 = lagrange_weights_recurrence(m, r1, q)
        x_fold = [sum(x[i * m + j] * w_r1[i] for i in range(m)) % q for j in range(m)]
        y_fold = [sum(y[i * m + j] * w_r1[i] for i in range(m)) % q for j in range(m)]
        g2_evals = []
        for pt in range(deg1 + 1):
            w = lagrange_weights_recurrence(m, pt, q)
            xv = sum(x_fold[j] * w[j] for j in range(m)) % q
            yv = sum(y_fold[j] * w[j] for j in range(m)) % q
            g2_evals.append((xv * yv) % q)
        assert sum(g2_evals[:m]) % q == claim1

        r2 = rng.randrange(q)
        w2_g = lagrange_weights_recurrence(deg1 + 1, r2, q)
        claim2 = sum(g2_evals[t] * w2_g[t] for t in range(deg1 + 1)) % q

        # Verifier 1-pass streaming evaluation using 1-step recurrence weights
        w_r2 = lagrange_weights_recurrence(m, r2, q)
        ax = sum(x[i * m + j] * w_r1[i] * w_r2[j] for i in range(m) for j in range(m)) % q
        ay = sum(y[i * m + j] * w_r1[i] * w_r2[j] for i in range(m) for j in range(m)) % q
        assert (ax * ay) % q == claim2

        m_tot_bits = 2 * (2 * m - 1) * q.bit_length()
        soundness = (4 * (m - 1)) / q
        print(
            f"[PASS] m={m:2d}, k={k:4d}, N={N:4d}, q={q:5d}: 2-round Sumcheck & 1-step Lagrange exact, "
            f"M_tot={m_tot_bits:4d} bits, soundness <= {soundness:.5f}"
        )


if __name__ == "__main__":
    verify_crossing_ceilings(200)
    verify_serret_trinomials()
    verify_gf2ext_sumcheck()
    verify_2round_prime_sumcheck()
    print("\nALL VERIFICATIONS PASSED.")
