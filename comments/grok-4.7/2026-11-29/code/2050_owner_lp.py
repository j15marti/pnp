"""Exact optimal (fractional and integral) owner-charge packing vs true parity-chart energy
on small abstract owner charts.  Grok 4.7 work, 2026-11-29 20:50 KST."""
import itertools, random, json, sys
from fractions import Fraction
import numpy as np
from scipy.optimize import linprog, milp, LinearConstraint, Bounds

def merge(owners, n):
    """owners: list of (la, alpha, lb, beta); la,lb int bitmasks over n free vars.
    violation iff la.t==alpha and lb.t==beta.  4*viol = 1 + s_a chi_la + s_b chi_lb + s_ab chi_{la^lb}."""
    K = 0; coef = {}
    for la, al, lb, be in owners:
        K += 1
        for l, s in ((la, (-1)**al), (lb, (-1)**be), (la ^ lb, (-1)**(al+be))):
            if l == 0: K += s
            else: coef[l] = coef.get(l, 0) + s
    coef = {f: c for f, c in coef.items() if c != 0}
    return K, coef

def par(x): return bin(x).count('1') & 1

def energy_min(owners, n):
    best = None
    for t in range(1 << n):
        e = sum(1 for la, al, lb, be in owners if par(la & t) == al and par(lb & t) == be)
        best = e if best is None else min(best, e)
    return best

def odd_sets(coef):
    """all J (as index tuples) with XOR of directions 0 and odd number of RHS-1 prefs.
    pref for c>0 : f.t = 1 ; c<0 : f.t = 0."""
    fs = list(coef); M = len(fs)
    rhs = [1 if coef[f] > 0 else 0 for f in fs]
    # kernel of directions over GF(2) via Gaussian elimination on augmented identity
    rows = [(fs[i], 1 << i) for i in range(M)]
    basis = []  # kernel vectors (bitmask over M)
    piv = {}
    for v, tag in rows:
        while v:
            h = v.bit_length() - 1
            if h in piv: pv, pt = piv[h]; v ^= pv; tag ^= pt
            else: piv[h] = (v, tag); break
        if v == 0: basis.append(tag)
    out = []
    d = len(basis)
    if d > 20: raise RuntimeError('kernel too large: %d' % d)
    for mask in range(1, 1 << d):
        J = 0
        for i in range(d):
            if mask >> i & 1: J ^= basis[i]
        idx = [i for i in range(M) if J >> i & 1]
        if sum(rhs[i] for i in idx) & 1: out.append(idx)
    return fs, out

def packing(coef):
    fs, Js = odd_sets(coef)
    M = len(fs)
    if not Js: return 0.0, 0, len(Js)
    A = np.zeros((M, len(Js)))
    for j, J in enumerate(Js):
        for i in J: A[i, j] = 1
    cap = np.array([abs(coef[f]) for f in fs], float)
    r = linprog(-np.ones(len(Js)), A_ub=A, b_ub=cap, bounds=(0, None), method='highs')
    frac = -r.fun
    ri = milp(-np.ones(len(Js)), constraints=LinearConstraint(A, -np.inf, cap),
              integrality=np.ones(len(Js)), bounds=Bounds(0, np.inf))
    integ = int(round(-ri.fun))
    return frac, integ, len(Js)

def analyse(name, owners, n):
    K, coef = merge(owners, n)
    C = sum(abs(c) for c in coef.values())
    Emin = energy_min(owners, n)
    frac, integ, nJ = packing(coef)
    need = (C - K) / 2
    raw = sum(1 for o in owners for l in (o[0], o[2], o[0] ^ o[2]) if l)
    X = (raw - C) // 2
    cert_frac = max(0, (K - C + 2 * frac) / 4)
    cert_int = max(0, -(-(K - C + 2 * integ) // 4))
    res = dict(name=name, n=n, m=len(owners), K=K, C=C, M=len(coef), X_cancel=X,
               threshold=(C - K) / 2, nu_frac=round(frac, 6), nu_int=integ, oddsets=nJ,
               Emin=Emin, cert_from_frac=round(cert_frac, 6), cert_int=cert_int,
               ceiling_Kminus_C3=round((K - C / 3) / 4, 6))
    return res
