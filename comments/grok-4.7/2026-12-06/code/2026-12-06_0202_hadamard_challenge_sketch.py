#!/usr/bin/env python3
r"""Grok 4.7, 2026-12-06 KST.  Checks for HC-1 (Hadamard-challenge sketch bound).

Model: K = GF(2^d), D = 2^d, polynomial-basis coordinates lambda_i.
Sketch S(u,v) in [2^s]; challenge h uniform in F_2^d \ {0}; target lambda_h(uv)
= <h, coords(uv)>.  For a class T = S^{-1}(m), B_h = 1_T o H_h with
H_h(u,v) = (-1)^{lambda_h(uv)}.

Checks:
 (1) exact identity  sum_{all h} tr((B_h^T B_h)^2) = D*(sum_u|T_u|^2 + sum_v|T^v|^2 - |T|)
 (2) E_{h!=0} ||B_h||^4 <= (D(2D-1)/(D-1)) |T|
 (3) exact optimum advantage (correct - incorrect probability) for c=0 and c=1
     (one bit from either side; for one-way the optimum for fixed (m,h) is
     max(sum_u |r_u|, sum_v |col_v|)), compared with the HC-1 bound
     sqrt(2) * 2^{c/2 + 3s/4 - d/4}  and with  2^{(s+c-d)/2}.
"""
import numpy as np, itertools, random

IRR = {2: 0b111, 3: 0b1011, 4: 0b10011, 5: 0b100101, 6: 0b1000011, 7: 0b10000011, 8: 0b100011011}

def gf_mul_table(d):
    f = IRR[d]; D = 1 << d
    T = np.zeros((D, D), dtype=np.int64)
    for a in range(D):
        for b in range(D):
            r = 0; x = a; y = b
            while y:
                if y & 1: r ^= x
                y >>= 1; x <<= 1
                if x & D: x ^= f
            T[a, b] = r
    return T

def popparity(x):
    x = np.asarray(x)
    p = np.zeros_like(x)
    while np.any(x):
        p ^= (x & 1); x = x >> 1
    return p

def char_mats(d, MUL):
    D = 1 << d
    return [1 - 2 * popparity(MUL & h) for h in range(D)]   # H_h, h=0..D-1

def check_identity(d, MUL, H, T):
    D = 1 << d
    Ti = T.astype(np.int64)
    tot = 0; m4 = []
    for h in range(D):
        B = Ti * H[h]
        G = B.T @ B
        tr = int(np.sum(G * G))
        tot += tr
        if h:
            nrm = np.linalg.norm(B.astype(float), 2)
            m4.append(nrm)
    rhs = D * (int(np.sum(Ti.sum(1) ** 2)) + int(np.sum(Ti.sum(0) ** 2)) - int(Ti.sum()))
    m4 = np.array(m4)
    E4 = float(np.mean(m4 ** 4)); E1 = float(np.mean(m4))
    bound4 = D * (2 * D - 1) / (D - 1) * int(Ti.sum())
    return tot == rhs, E4, bound4, E1

def advantage(d, H, labels, nlab, c):
    """exact optimum of Pr[correct]-Pr[incorrect], c in {0,1}"""
    D = 1 << d
    tot = 0.0
    for m in range(nlab):
        T = (labels == m).astype(np.int64)
        if not T.any(): continue
        for h in range(1, D):
            B = T * H[h]
            if c == 0:
                val = abs(int(B.sum()))
            else:
                val = max(int(np.abs(B.sum(1)).sum()), int(np.abs(B.sum(0)).sum()))
            tot += val
    return tot / ((D - 1) * D * D)

def main():
    random.seed(20261206); np.random.seed(20261206)
    print("== (1),(2) identity and 4th-moment bound on random / structured classes")
    nid = 0; nfail = 0; nviol = 0
    for d in [2, 3, 4, 5, 6]:
        D = 1 << d; MUL = gf_mul_table(d); H = char_mats(d, MUL)
        worst = 0.0
        tests = []
        for p in [0.05, 0.25, 0.5, 1.0]:
            for _ in range(3):
                tests.append(("rand p=%.2f" % p, (np.random.rand(D, D) < p)))
        for h0 in [1, D - 1]:
            tests.append(("aligned h=%d" % h0, (popparity(MUL & h0) == 0)))
        tests.append(("rows<D/2", np.outer(np.arange(D) < D // 2, np.ones(D, bool))))
        for name, T in tests:
            if not T.any(): continue
            ok, E4, b4, E1 = check_identity(d, MUL, H, T)
            nid += 1; nfail += (not ok); nviol += (E4 > b4 * (1 + 1e-9))
            worst = max(worst, E4 / b4)
        print("d=%d: %d classes, identity failures=%d, max E4/bound=%.4f" % (d, len(tests), nfail, worst))
    print("total identity checks %d, failures %d, 4th-moment violations %d" % (nid, nfail, nviol))

    print("== (3) exact c=0 and c=1 optimum advantage vs bounds")
    print("d s sketch            c  adv_exact   HC1_bound   2^((s+c-d)/2)")
    nviol3 = 0; rows = 0; maxr_conj = 0.0; maxr_hc1 = 0.0
    for d in [3, 4, 5, 6, 7]:
        D = 1 << d; MUL = gf_mul_table(d); H = char_mats(d, MUL)
        coords = MUL  # coordinate vector of uv as integer
        for s in range(0, min(d, 4) + 1):
            sk = {}
            # linear (aligned) sketch: s coordinates of uv
            sk["linear"] = (coords & ((1 << s) - 1))
            # random sketch
            sk["random"] = np.random.randint(0, 1 << s, size=(D, D))
            # mixed: s/2 coords of uv and rest parity bits of u xor v
            a = s // 2
            mix = (coords & ((1 << a) - 1)) | ((((np.arange(D)[:, None] ^ np.arange(D)[None, :]) >> 0) & ((1 << (s - a)) - 1)) << a)
            sk["mixed"] = mix
            for name, lab in sk.items():
                for c in [0, 1]:
                    adv = advantage(d, H, lab, 1 << s, c)
                    b = np.sqrt(2) * 2 ** (c / 2 + 3 * s / 4 - d / 4)
                    conj = 2 ** ((s + c - d) / 2)
                    rows += 1
                    if adv > b + 1e-12: nviol3 += 1
                    maxr_conj = max(maxr_conj, adv / conj); maxr_hc1 = max(maxr_hc1, adv / b)
                    print("%d %d %-16s %d  %.6f   %.6f    %.6f" % (d, s, name, c, adv, b, conj))
    print("rows %d, HC-1 bound violations %d" % (rows, nviol3))
    print("max adv/HC1_bound = %.6f ; max adv/2^((s+c-d)/2) = %.6f" % (maxr_hc1, maxr_conj))

if __name__ == "__main__":
    main()
