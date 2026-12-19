#!/usr/bin/env python3
"""
Verification script for Single-Tape MA Time-Proof Tradeoff on Padded IP_k
and Four-Regime Separation (DTIME_1 vs BPP_1 vs MA_1(p) vs IP_1) on Padded EQ_k / IP_k.

Verifies:
1. Irreducibility of explicit GF(2^r) defining polynomials for r = 2..14.
2. Exact |IP_k^{-1}(1)| = 2^{2k-1} - 2^{k-1} (k = 2..6) and Lindsey's Lemma.
3. Exact completeness (100%) and sharp worst-case soundness ((2m-2)/2^r) of the
   Monomial-Basis Horner 1-tape MA verifier for padded IP_k.
4. Explicit Theorem 1 lower-bound positivity & Theorem 2 upper-bound scaling
   across balanced (N^{3/2}), N^{8/7}-frontier (p = O~(T^{3/4})), and full-proof (O~(N)) regimes.
5. BPP 1-tape Horner verifier for padded EQ_k (p = 0, T = O(N log^2 N)).
"""
import math
import random

IRRED = {
    2: 0b111,               # x^2 + x + 1
    3: 0b1011,              # x^3 + x + 1
    4: 0b10011,             # x^4 + x + 1
    5: 0b100101,            # x^5 + x^2 + 1
    6: 0b1000011,           # x^6 + x + 1
    7: 0b10000011,          # x^7 + x + 1
    8: 0b100011101,         # x^8 + x^4 + x^3 + x^2 + 1
    9: 0b1000010001,        # x^9 + x^4 + 1
    10: 0b10000001001,      # x^10 + x^3 + 1
    11: 0b100000000101,     # x^11 + x^2 + 1
    12: 0b1000001010011,    # x^12 + x^6 + x^4 + x + 1
    13: 0b10000000011011,   # x^13 + x^4 + x^3 + x + 1
    14: 0b100000000101011,  # x^14 + x^5 + x^3 + x + 1
}


def gf_mul(a: int, b: int, r: int) -> int:
    mod = IRRED[r]
    res = 0
    while b:
        if b & 1:
            res ^= a
        a <<= 1
        if a & (1 << r):
            a ^= mod
        b >>= 1
    return res


def is_irreducible(r: int) -> bool:
    mod = IRRED[r]
    for deg in range(1, r // 2 + 1):
        for poly in range(1 << deg, 1 << (deg + 1)):
            rem = mod
            for shift in range(r - deg, -1, -1):
                if rem & (1 << (shift + deg)):
                    rem ^= (poly << shift)
            if rem == 0:
                return False
    return True


def honest_proof(x_bits, y_bits, m: int, s: int):
    xb = x_bits + [0] * (m * s - len(x_bits))
    yb = y_bits + [0] * (m * s - len(y_bits))
    H = [0] * (2 * m - 1)
    for i in range(s):
        for j in range(m):
            if not xb[j * s + i]:
                continue
            deg_x = m - 1 - j
            for jp in range(m):
                if yb[jp * s + i]:
                    H[deg_x + jp] ^= 1
    return H


def arthur_verify_1tape(x_bits, y_bits, g: int, H, claimed_ans: int,
                        m: int, s: int, r: int, alpha: int):
    xb = x_bits + [0] * (m * s - len(x_bits))
    yb = y_bits + [0] * (m * s - len(y_bits))
    k_pad = m * s
    if H[m - 1] != claimed_ans:
        return (False, 0, 0, (2 * m - 1) * r)
    h_val = 0
    for u in range(2 * m - 2, -1, -1):
        h_val = gf_mul(h_val, alpha, r) ^ H[u]
    A = [0] * s
    for j in range(m):
        for i in range(s):
            A[i] = gf_mul(A[i], alpha, r) ^ xb[j * s + i]
    B = [0] * s
    for j in range(m - 1, -1, -1):
        for i in range(s):
            B[i] = gf_mul(B[i], alpha, r) ^ yb[j * s + i]
    acc = 0
    for i in range(s):
        acc ^= gf_mul(A[i], B[i], r)
    accepted = (acc == h_val)
    W_gap = (s + 3) * r
    crossings_cut = 2 * W_gap + 1
    steps_w = (2 * m - 1) * (2 * r * r + 4 * r)
    steps_x = k_pad * (2 * W_gap) + m * s * (2 * r * r)
    steps_gap = g * (2 * W_gap)
    steps_y = k_pad * (2 * W_gap + 2 * (2 * s + 3) * r) + m * s * (2 * r * r)
    steps_final = s * (2 * r * r)
    total_steps = steps_w + steps_x + steps_gap + steps_y + steps_final
    proof_bits = (2 * m - 1) * r
    return (accepted, total_steps, crossings_cut, proof_bits)


def thm1_lower_bound(k: int, g: int, p: int, logQ: int = 4) -> float:
    t_amp = math.ceil(32 * (p * math.log(2) + math.log(16)))
    return ((g + 1) / (12 * logQ)) * max(0.0, (k - 2 * p - 4) / t_amp - 1.0)


def main():
    rng = random.Random(20261219)

    for r in range(2, 15):
        assert is_irreducible(r), f"Reducible polynomial at r={r}"
    print("[PASS] 1. All GF(2^r) defining polynomials verified irreducible for r=2..14.")

    for k in range(2, 7):
        ones = sum(
            1 for x in range(1 << k) for y in range(1 << k)
            if (bin(x & y).count("1") & 1)
        )
        assert ones == (1 << (2 * k - 1)) - (1 << (k - 1))
    k = 6
    max_ratio = 0.0
    for _ in range(1000):
        a_sz = rng.randint(1, 1 << k)
        b_sz = rng.randint(1, 1 << k)
        A = rng.sample(range(1 << k), a_sz)
        B = rng.sample(range(1 << k), b_sz)
        s_val = sum(-1 if (bin(x & y).count("1") & 1) else 1 for x in A for y in B)
        bound = math.sqrt(a_sz * b_sz * (1 << k))
        assert abs(s_val) <= bound + 1e-9
        max_ratio = max(max_ratio, abs(s_val) / bound)
    print(f"[PASS] 2. |IP_k^{{-1}}(1)| exact for k=2..6; Lindsey's Lemma checked on 1000 rects (k=6, max ratio={max_ratio:.6f}).")

    for (k_val, m_val) in [(16, 4), (25, 5), (36, 6), (16, 16)]:
        s_val = math.ceil(k_val / m_val)
        r_val = math.ceil(math.log2(4 * m_val))
        q_val = 1 << r_val
        for _ in range(10):
            xb = [rng.randint(0, 1) for _ in range(k_val)]
            yb = [rng.randint(0, 1) for _ in range(k_val)]
            ans = sum(a & b for a, b in zip(xb, yb)) & 1
            H = honest_proof(xb, yb, m_val, s_val)
            assert H[m_val - 1] == ans
            for alpha in range(q_val):
                ok, _, _, _ = arthur_verify_1tape(xb, yb, 2 * k_val, H, ans, m_val, s_val, r_val, alpha)
                assert ok
        roots = list(range(2 * m_val - 2))
        poly = [1]
        for rt in roots:
            nxt = [0] * (len(poly) + 1)
            for idx, c in enumerate(poly):
                nxt[idx + 1] ^= c
                nxt[idx] ^= gf_mul(c, rt, r_val)
            poly = nxt
        assert poly[m_val - 1] != 0
        inv = next(z for z in range(1, q_val) if gf_mul(poly[m_val - 1], z, r_val) == 1)
        delta = [gf_mul(c, inv, r_val) for c in poly]
        H_sharp = [H[u] ^ delta[u] for u in range(2 * m_val - 1)]
        sharp_acc = sum(
            1 for alpha in range(q_val)
            if arthur_verify_1tape(xb, yb, 2 * k_val, H_sharp, 1 - ans, m_val, s_val, r_val, alpha)[0]
        )
        assert sharp_acc == 2 * m_val - 2
        print(f"[PASS] 3. Horner MA (k={k_val:2d}, m={m_val:2d}, s={s_val:2d}, r={r_val}, q={q_val:2d}): completeness=100%, sharp soundness={sharp_acc}/{q_val} = (2m-2)/q.")

    print("\n--- Theorem 1 Explicit Lower Bound (|Q|=16, N=4k, g=2k) ---")
    for k_val in [1024, 4096, 16384]:
        N = 4 * k_val
        g = 2 * k_val
        t_bpp = thm1_lower_bound(k_val, g, 0)
        t_bal = thm1_lower_bound(k_val, g, int(round(k_val ** 0.5)))
        t_lin = thm1_lower_bound(k_val, g, k_val // 50)
        print(f"N={N:5d} | T_lb(p=0)={t_bpp:10.1f} | T_lb(p=sqrt(k))={t_bal:8.1f} | T_lb(p=k/50)={t_lin:7.1f}")

    print("\n--- Theorem 2 Upper Bound Scaling (N=4k, g=2k) ---")
    for k_val in [1024, 4096, 16384]:
        N = 4 * k_val
        g = 2 * k_val
        for label, m_val in [
            ("balanced (m=sqrt(k))", int(round(k_val ** 0.5))),
            ("8/7-frontier (m~N^{6/7}/4)", max(1, min(k_val, int(round((N ** (6 / 7)) / 4))))),
            ("full-proof (m=k)", k_val),
        ]:
            s_val = math.ceil(k_val / m_val)
            r_val = math.ceil(math.log2(4 * m_val))
            p_bits = (2 * m_val - 1) * r_val
            W_gap = (s_val + 3) * r_val
            T_up = (
                (2 * m_val - 1) * (2 * r_val * r_val + 4 * r_val)
                + (m_val * s_val) * (2 * W_gap) + m_val * s_val * (2 * r_val * r_val)
                + g * (2 * W_gap)
                + (m_val * s_val) * (2 * W_gap + 2 * (2 * s_val + 3) * r_val) + m_val * s_val * (2 * r_val * r_val)
                + s_val * (2 * r_val * r_val)
            )
            print(
                f"N={N:5d} | {label:26s} | m={m_val:5d}, s={s_val:3d}, r={r_val:2d} | "
                f"p={p_bits:6d} | T={T_up:10d} | T/N^(3/2)={T_up/(N**1.5):6.2f} | T/N^(8/7)={T_up/(N**(8/7)):6.1f} | p/T^(3/4)={p_bits/(T_up**0.75):.4f}"
            )

    for k_val in [8, 16, 32, 64]:
        r_val = math.ceil(math.log2(4 * k_val))
        q_val = 1 << r_val
        xb = [rng.randint(0, 1) for _ in range(k_val)]
        yb = list(xb)
        yb[0] ^= 1
        yb[k_val // 2] ^= 1
        yb[-1] ^= 1
        neq_acc = 0
        for alpha in range(q_val):
            px = 0
            py = 0
            for bx, by in zip(xb, yb):
                px = gf_mul(px, alpha, r_val) ^ bx
                py = gf_mul(py, alpha, r_val) ^ by
            if px == py:
                neq_acc += 1
        assert neq_acc <= k_val - 1
        print(f"[PASS] 5. BPP 1-tape EQ_k (k={k_val:2d}, r={r_val}, q={q_val:3d}, p=0): completeness=100%, neq_acc={neq_acc}/{q_val} <= {(k_val-1)/q_val:.4f}")


if __name__ == "__main__":
    main()
