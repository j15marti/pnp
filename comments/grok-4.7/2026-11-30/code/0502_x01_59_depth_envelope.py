#!/usr/bin/env python3
"""Grok 4.7 check (2026-11-30 KST): exact optimal-depth envelope of the
X01-59 fixed-depth hybrid checkpoint region, and its exact relation to
FLMV (JACM 2005) Theorem 5.4.  Pure rational arithmetic (fractions).

Parent region (X01-59 report, sec. 2):  depth k excludes (d,gamma,s) iff
   E_k = max{ f_{k+1}(gamma + k s), d^{k+1} s } < 1,
   f_0 = 1, f_{k+1} = d f_k / (1 + f_k).
Claims checked here:
 (A) g_k := 1/f_k satisfies g_{k+1} = (1+g_k)/d, closed form
     g_k = 1/(d-1) - ((2-d)/(d-1)) d^{-k}   (d != 1);   g_k = k+1 (d = 1).
 (B) For 1<d<2, s>0: some depth excludes iff d s < 1 and gamma < Gamma(d,s),
     Gamma = g_{k*+1} - k* s,  k* = min{k>=0 : (2-d) d^{-(k+2)} <= s}.
 (C) Depth-shift identity with FLMV Thm 5.4 (time n^tau, space n^sigma,
     coND n^c): FLMV depth k+1 condition max{f_{k+1}(tau+(k+1)sigma),
     c^{k+1} sigma} < 1 equals the hybrid depth-k condition with
     gamma := tau + sigma, d := c.
 (D) Diagonal d = gamma limits and comparison numbers.
"""
from fractions import Fraction as F
import math, itertools, sys

def f_seq(d, K):
    f = [F(1)]
    for _ in range(K):
        f.append(d * f[-1] / (1 + f[-1]))
    return f

def g_closed(d, k):
    if d == 1:
        return F(k + 1)
    return 1 / (d - 1) - ((2 - d) / (d - 1)) * d ** (-k)

def E(d, gamma, s, k, f):
    return max(f[k + 1] * (gamma + k * s), d ** (k + 1) * s)

def excluded_bruteforce(d, gamma, s, Kmax, f):
    return [k for k in range(Kmax + 1) if E(d, gamma, s, k, f) < 1]

def kstar(d, s):
    k = 0
    while (2 - d) * d ** (-(k + 2)) > s:
        k += 1
    return k

def Gamma(d, s):
    k = kstar(d, s)
    return g_closed(d, k + 1) - k * s, k

def main():
    out = []
    # (A) closed form
    nA = 0
    for num in range(100, 400, 7):
        d = F(num, 100)
        f = f_seq(d, 40)
        for k in range(41):
            assert 1 / f[k] == g_closed(d, k), (d, k)
            if k >= 1:  # parent's formula f_k = d^k/(2+sum_{j=1}^{k-1} d^j)
                assert f[k] == d ** k / (2 + sum(d ** j for j in range(1, k))), (d, k)
                assert f[k] * (k + 1) <= d ** k
            nA += 1
    out.append(f"(A) closed form g_k and parent f_k formula: {nA} exact (d,k) checks OK")

    # (B) envelope vs brute force; gamma on a grid incl. exact threshold +- eps
    nB = 0; nPts = 0
    for dn in range(101, 200, 4):
        d = F(dn, 100)
        f = f_seq(d, 700)
        for sn in [1, 2, 3, 5, 7, 10, 14, 20, 30, 45, 60, 80, 99]:
            s = F(sn, 100)
            G, k = Gamma(d, s)
            # constant-term horizon: depths k with d^{k+1}s<1 form {0..Kmax-1}; larger k cannot exclude
            Kmax = 0
            while d ** (Kmax + 1) * s < 1:
                Kmax += 1
            gammas = [F(1), F(3, 2), F(2), G, G - F(1, 10**9), G + F(1, 10**9), max(F(1), s)]
            for gm in gammas:
                if gm < 1 or s > gm:
                    continue
                bf = len(excluded_bruteforce(d, gm, s, Kmax + 2, f)) > 0
                cf = (d * s < 1) and (gm < G)
                assert bf == cf, (d, s, gm, G, k)
                nPts += 1
            nB += 1
    out.append(f"(B) envelope Gamma(d,s) vs brute-force depth search: {nB} (d,s) pairs, {nPts} exact gamma points OK")

    # (C) FLMV depth shift identity, random rationals
    import random
    random.seed(20261130)
    nC = 0
    for _ in range(3000):
        c = F(random.randint(100, 260), 100)
        tau = F(random.randint(100, 260), 100)
        sig = F(random.randint(0, 100), 100)
        k = random.randint(0, 6)
        f = f_seq(c, k + 2)
        flmv = max(f[k + 1] * (tau + (k + 1) * sig), c ** (k + 1) * sig)
        hyb = E(c, tau + sig, sig, k, f)
        assert flmv == hyb
        nC += 1
    out.append(f"(C) FLMV Thm 5.4 depth k+1 == hybrid depth k with gamma=tau+sigma: {nC} exact random checks OK")

    # parent's worked example d=gamma=147/100, s=7/50
    d = F(147, 100); s = F(7, 50); f = f_seq(d, 10)
    ex = [E(d, d, s, k, f) for k in range(4)]
    out.append("Parent example d=gamma=147/100,s=7/50: E_0..E_3 = " + ", ".join(f"{e} ({float(e):.6f})" for e in ex))
    G, k = Gamma(d, s)
    out.append(f"  k* = {k}, Gamma(d,s) = {G} ({float(G):.6f}); gamma=1.47 < Gamma: {d < G}")
    # FLMV with worst-case tau = gamma (only T<=C known): depths 1..4
    fl = [max(f[j] * (d + j * s), d ** j * s) for j in range(1, 5)]
    out.append("  FLMV Thm 5.4 with tau=gamma=1.47, sigma=0.14, c=1.47, depths 1..4: " + ", ".join(f"{float(e):.6f}" for e in fl))
    out.append(f"  -> FLMV(tau=gamma) excludes: {any(e < 1 for e in fl)}; hybrid excludes: {any(e < 1 for e in ex)}")

    # RLB-004 sample (c,d)=(6/5,1/2) via FLMV Thm 5.7: d_k=min((1/f_k-c)/k, 1/c^k)
    c = F(6, 5); f = f_seq(c, 6)
    dk = [min((1 / f[k] - c) / k, 1 / c ** k) for k in range(1, 6)]
    out.append("RLB-004 sample c=6/5: FLMV Thm 5.7 space exponents d_k, k=1..5: " + ", ".join(f"{float(x):.4f}" for x in dk)
               + f"; max={float(max(dk)):.4f} > 1/2: {max(dk) > F(1,2)}")

    # (D) diagonal d = gamma: threshold as function of s (bisection, floats ok for display)
    def diag_excl(gm, s):
        d = F(gm)
        G, _ = Gamma(d, s) if 1 < d < 2 else (F(0), 0)
        return d * s < 1 and d < G
    def flmv_diag_excl(gm, s, K=200):
        c = F(gm); f = f_seq(c, K)
        return any(max(f[j] * (c + j * s), c ** j * s) < 1 for j in range(1, K))
    phi = (1 + math.sqrt(5)) / 2
    out.append(f"(D) diagonal d=gamma thresholds (golden ratio phi={phi:.6f}; Williams 2cos(pi/7)={2*math.cos(math.pi/7):.6f}):")
    out.append("     s        hybrid_sup   FLMV(tau=gamma)_sup   gap")
    for s in [F(1, 10**4), F(1, 1000), F(1, 100), F(1, 20), F(1, 10), F(7, 50), F(1, 5), F(3, 10)]:
        res = []
        for test in (diag_excl, flmv_diag_excl):
            lo, hi = F(1), F(2)
            for _ in range(40):
                mid = F(round((lo + hi) / 2 * 10**12), 10**12)
                if test(mid, s): lo = mid
                else: hi = mid
            res.append(float(lo))
        out.append(f"   {float(s):7.4f}   {res[0]:.6f}     {res[1]:.6f}            {res[0]-res[1]:.6f}")
    print("\n".join(out))

if __name__ == "__main__":
    main()
