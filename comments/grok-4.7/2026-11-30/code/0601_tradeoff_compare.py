#!/usr/bin/env python3
"""Grok 4.7 work, 2026-11-30 KST (j15marti/pnp).
Does the positive-space margin of the RLB-004 checkpoint-CM families survive against the best
published time-space curve for SAT?  Comparator: Buss-Williams 2015 (Comput. Complexity 24(3)),
Fig. 8.2/8.3 full table (bw_table.csv): 'Yes' at (eps,c) = published computer-found alternation-trading
refutation, i.e. SAT not in DTISP(n^c, n^eps); 'No' = their search proved no such refutation exists.

Families compared (as stated in the repo; complexity content CONDITIONAL on those PROVED-WITH-SCOPE results):
  X01-59 hybrid (88981112ac): exclude iff exists k>=0: max(f_{k+1}(d)(gamma+k s), d^{k+1} s) < 1
  Moment family (5f3fbec):    exclude iff exists p>=1: max(f_p(d) eta, d^p s) < 1
  f_0=1, f_{j+1}=d f_j/(1+f_j).
Diagonal d = gamma (resp. eta): a deterministic machine with checkpoint CM N^gamma has time T<=C<=N^gamma,
so it supplies coND time d<=gamma; both regions shrink as d grows, so d=gamma is the binding case.
A machine with CM N^gamma and peak N^s is already excluded by the published table if gamma<c_yes(eps)
for some grid eps>=s (DTISP classes are monotone in time and space).
All decisions use exact rational arithmetic (fractions.Fraction)."""
import csv, json, math, sys
from fractions import Fraction as Fr

def f(d, k):
    x = Fr(1)
    for _ in range(k):
        x = d * x / (1 + x)
    return x

def hyb_excl(g, s, K=400):
    for k in range(K):
        if g ** (k + 1) * s >= 1:
            return False
        if f(g, k + 1) * (g + k * s) < 1:
            return True
    raise RuntimeError("depth cap")

def mom_excl(e, s, P=400):
    for p in range(1, P):
        if e ** p * s >= 1:
            return False
        if f(e, p) * e < 1:
            return True
    raise RuntimeError("depth cap")

def threshold(fn, s, it=40):
    lo, hi = Fr(1), Fr(2)
    for _ in range(it):
        m = (lo + hi) / 2
        if fn(m, s):
            lo = m
        else:
            hi = m
    return lo

def load(path):
    yes, no = {}, {}
    with open(path) as fh:
        rows = [r for r in csv.reader(l for l in fh if not l.startswith('#'))]
    for e, c, ans in rows[1:]:
        (yes if ans == 'Yes' else no)[Fr(e)] = Fr(c)
    return yes, no

def main(path='bw_table.csv'):
    yes, no = load(path)
    E = sorted(yes)
    assert E == sorted(no) and len(E) == 999
    assert all(yes[E[i]] >= yes[E[i + 1]] for i in range(len(E) - 1)), "c_yes nonincreasing"
    assert all(no[e] > yes[e] for e in E)
    out = {'grid': [str(E[0]), str(E[-1]), len(E)]}
    SQ2 = math.sqrt(2)
    # (1) closed form gamma_h(s)=min(sqrt2,1/s) for s>=1-1/sqrt2: check both sides at every grid point
    ok = []
    for e in E:
        if e < Fr(2929, 10000):
            continue
        g = Fr(min(SQ2, float(1 / e)))
        ok.append(hyb_excl(g - Fr(1, 10**8), e) and not hyb_excl(g + Fr(1, 10**8), e))
    out['closed_form_hybrid_checks'] = [len(ok), all(ok)]
    for name, fn in [('hybrid_X01_59', hyb_excl), ('moment_Hp', mom_excl)]:
        # (2) dead intervals: c_yes(E_j) not excluded at s=E_{j-1}  =>  on (E_{j-1},E_j] every excluded
        #     exponent is < c_yes(E_j), hence already excluded by the published refutation at (c_yes(E_j),E_j).
        dead, prev = [], Fr(1, 10**6)
        for e in E:
            if not fn(yes[e], prev):
                dead.append(e)
            prev = e
        # (3) pointwise survival: an exponent above c_no(e) is excluded at s=e (beyond the whole framework)
        surv = [e for e in E if fn(no[e] + Fr(1, 10**6), e)]
        # (4) pointwise death: threshold at s=e is <= c_yes(e)
        pdead = [e for e in E if not fn(yes[e], e)]
        def runs(xs):
            xs = sorted(xs); R = []
            for x in xs:
                if R and x - R[-1][1] <= Fr(1, 1000) + Fr(1, 10**9):
                    R[-1][1] = x
                else:
                    R.append([x, x])
            return [[float(a), float(b)] for a, b in R]
        out[name] = {
            'dead_interval_runs': runs(dead),
            'pointwise_survival_runs': runs(surv),
            'pointwise_dead_runs': runs(pdead),
            'unclassified_grid_points': [float(e) for e in E if e not in set(surv) and e not in set(pdead)],
            'samples[eps, threshold, c_yes, c_no, threshold-c_yes]': [
                [float(e), round(float(threshold(fn, e)), 6), float(yes[e]), float(no[e]),
                 round(float(threshold(fn, e) - yes[e]), 5)]
                for e in map(Fr, ['0.001', '0.01', '0.1', '0.14', '0.15', '0.2', '0.234', '0.235', '0.25', '0.27',
                                  '0.284', '0.3', '0.35', '0.4', '0.409', '0.41', '0.5', '0.6', '0.7', '0.75',
                                  '0.8', '0.9', '0.99', '0.999'])]}
    # (5) worked examples in the registry / reports vs published table (time <= CM <= H_p on the same machine)
    ex = {'coordinator 1100 (d=gamma=29/20, s=3/20)': (Fr(29, 20), Fr(3, 20)),
          'X01-59 (d=gamma=147/100, s=7/50)': (Fr(147, 100), Fr(7, 50)),
          'moment 5f3fbec (d=gamma=eta2=3/2, s=1/5)': (Fr(3, 2), Fr(1, 5))}
    out['examples'] = {}
    for k, (g, s) in ex.items():
        e = min(x for x in E if x >= s)
        out['examples'][k] = {'grid_eps>=s': float(e), 'c_yes': float(yes[e]),
                              'already_published_excluded': bool(g < yes[e])}
    out['constants'] = {'sqrt2': SQ2, 'phi': (1 + 5 ** .5) / 2, '2cos(pi/7)': 2 * math.cos(math.pi / 7),
                        '1-1/sqrt2': 1 - 1 / SQ2}
    return out

if __name__ == '__main__':
    r = main(*sys.argv[1:])
    print(json.dumps(r, indent=1))
