#!/usr/bin/env python3
"""GAD: grouped (rank-2) affine event systems -- violation-only separator degrees.

For events E_i={x in F2^d : A_i x = b_i} (rank(A_i)=2), Y_i(x)=1[x in E_i] is the
violation indicator. I = image of Y. The system is UNSAT (covers F2^d) iff 0 not in I.
  c    = min size of a covering subfamily
  D    = min degree of real multilinear f with f(0)=1, f|I = 0            (exact, mod-p + float rank)
  Dp   = min degree of q>=0 on {0,1}^m with q(0)=1, q|I = 0               (LP, HiGHS)
  tstar= max over SAT references b' (same A_i) of the translation order t(b')
         = min |S| with A_S x = b_S + b'_S inconsistent.
Lemma GAD-1 predicts Dp >= tstar and D >= ceil(tstar/2); product certificate gives Dp <= c.
"""
import itertools, random, sys, math
import numpy as np
from scipy.optimize import linprog

P = 2**31 - 1

def rank_modp(rows):
    M = [list(r) for r in rows]
    if not M: return 0
    ncol = len(M[0]); r = 0
    for c in range(ncol):
        piv = None
        for i in range(r, len(M)):
            if M[i][c] % P: piv = i; break
        if piv is None: continue
        M[r], M[piv] = M[piv], M[r]
        inv = pow(M[r][c], P - 2, P)
        M[r] = [(v * inv) % P for v in M[r]]
        for i in range(len(M)):
            if i != r and M[i][c] % P:
                f = M[i][c]
                M[i] = [(a - f * b) % P for a, b in zip(M[i], M[r])]
        r += 1
        if r == len(M): break
    return r

def monomials(m, D):
    out = []
    for k in range(D + 1):
        out += list(itertools.combinations(range(m), k))
    return out

def evalrow(y, mons):
    return [1 if all(y[i] for i in S) else 0 for S in mons]

def min_deg_unrestricted(I, m):
    zero = (0,) * m
    for D in range(0, m + 1):
        mons = monomials(m, D)
        MI = [evalrow(y, mons) for y in I]
        r1 = rank_modp(MI); r2 = rank_modp(MI + [evalrow(zero, mons)])
        f1 = np.linalg.matrix_rank(np.array(MI, float)) if MI else 0
        f2 = np.linalg.matrix_rank(np.array(MI + [evalrow(zero, mons)], float))
        assert (r2 == r1 + 1) == (f2 == f1 + 1), "rank mismatch"
        if r2 == r1 + 1: return D
    return None

def min_deg_nonneg(I, m, Dlo=0):
    Iset = set(I); cube = list(itertools.product((0, 1), repeat=m))
    for D in range(Dlo, m + 1):
        mons = monomials(m, D)
        A_ub = []; A_eq = []; b_eq = []
        for y in cube:
            row = evalrow(y, mons)
            if y in Iset: A_eq.append(row); b_eq.append(0)
            elif any(y): A_ub.append([-v for v in row])
        A_eq.append(evalrow((0,) * m, mons)); b_eq.append(1)
        res = linprog(np.zeros(len(mons)), A_ub=np.array(A_ub) if A_ub else None,
                      b_ub=np.zeros(len(A_ub)) if A_ub else None,
                      A_eq=np.array(A_eq), b_eq=np.array(b_eq), bounds=[(None, None)] * len(mons),
                      method="highs")
        if res.status == 0: return D
    return None

def all_rank2(d):
    pts = list(range(2 ** d))
    dot = lambda a, x: bin(a & x).count("1") & 1
    seen = set(); evs = []
    forms = range(1, 2 ** d)
    for a1, a2 in itertools.combinations(forms, 2):
        span = frozenset({a1, a2, a1 ^ a2})
        for b1 in (0, 1):
            for b2 in (0, 1):
                mask = 0
                for x in pts:
                    if dot(a1, x) == b1 and dot(a2, x) == b2: mask |= 1 << x
                if mask not in seen:
                    seen.add(mask); evs.append(((a1, a2), (b1, b2), mask))
    return evs

def image(fam, d):
    return sorted({tuple((ev[2] >> x) & 1 for ev in fam) for x in range(2 ** d)})

def cover_number(fam, d):
    full = (1 << 2 ** d) - 1
    for k in range(1, len(fam) + 1):
        for S in itertools.combinations(fam, k):
            u = 0
            for ev in S: u |= ev[2]
            if u == full: return k
    return None

def consistent(eqs, d):
    # eqs: list of (form, rhs); Gaussian elimination over F2 on bitmasks
    basis = {}
    for a, b in eqs:
        while a:
            h = a.bit_length() - 1
            if h in basis:
                ba, bb = basis[h]; a ^= ba; b ^= bb
            else:
                basis[h] = (a, b); break
        if a == 0 and b == 1: return False
    return True

def tstar(fam, d):
    m = len(fam); best = 0
    for shift in itertools.product(itertools.product((0, 1), repeat=2), repeat=m):
        # reference b' = b + shift
        ref = [((ev[0][0], ev[1][0] ^ s[0]), (ev[0][1], ev[1][1] ^ s[1])) for ev, s in zip(fam, shift)]
        eqs_ref = [e for pair in ref for e in pair]
        # SAT reference: exists x avoiding all events
        sat = False
        for x in range(2 ** d):
            dot = lambda a: bin(a & x).count("1") & 1
            if all(not (dot(p[0][0]) == p[0][1] and dot(p[1][0]) == p[1][1]) for p in ref):
                sat = True; break
        if not sat: continue
        t = None
        for k in range(1, m + 1):
            for S in itertools.combinations(range(m), k):
                eqs = []
                for i in S:
                    eqs += [(fam[i][0][0], shift[i][0]), (fam[i][0][1], shift[i][1])]
                if not consistent(eqs, d): t = k; break
            if t: break
        best = max(best, t)
    return best

def analyse(fam, d, want_t=True):
    m = len(fam); I = image(fam, d)
    if (0,) * m in I: return None
    c = cover_number(fam, d); D = min_deg_unrestricted(I, m); Dp = min_deg_nonneg(I, m, D)
    ts = tstar(fam, d) if want_t else None
    return dict(m=m, c=c, D=D, Dp=Dp, t=ts)

def main():
    random.seed(20261205)
    out = []
    # 1. explicit partition control: 4 rank-2 cosets on (x1,x2), d=3
    d = 3; evs = all_rank2(d)
    part = [e for e in evs if e[0] == (1, 2)]
    r = analyse(part, d); out.append(("PARTITION-4 d=3", r)); print("PARTITION-4", r)
    # 2. exhaustive d=3, m=4 and m=5 UNSAT pure rank-2 families (all 28 cosets)
    stats = {}
    viol = 0; tot = 0
    for m in (4, 5):
        for fam in itertools.combinations(evs, m):
            full = 0
            for e in fam: full |= e[2]
            if full != 255: continue
            r = analyse(list(fam), d, want_t=(m == 4))
            tot += 1
            key = (m, r["c"], r["D"], r["Dp"], r["t"]); stats[key] = stats.get(key, 0) + 1
            if r["t"] is not None and (r["Dp"] < r["t"] or r["D"] < math.ceil(r["t"] / 2)): viol += 1
            if not (r["D"] <= r["Dp"] <= r["c"] and r["Dp"] <= 2 * r["D"]): viol += 1
    print("d=3 exhaustive m in {4,5}: UNSAT families", tot, "violations", viol)
    for k in sorted(stats, key=str): print("  (m,c,D,D+,t*)=", k, "count", stats[k])
    # 3. random d=4, m=6 families: search max c with D=1
    d = 4; evs4 = all_rank2(d); best = {}
    seen = 0; viol4 = 0
    for _ in range(4000):
        fam = random.sample(evs4, 6); full = 0
        for e in fam: full |= e[2]
        if full != (1 << 16) - 1: continue
        r = analyse(fam, d, want_t=False); seen += 1
        if not (r["D"] <= r["Dp"] <= r["c"] and r["Dp"] <= 2 * r["D"]): viol4 += 1
        k = (r["c"], r["D"], r["Dp"]); best[k] = best.get(k, 0) + 1
    print("d=4 random m=6: UNSAT families", seen, "sandwich violations", viol4)
    for k in sorted(best): print("  (c,D,D+)=", k, "count", best[k])


from fractions import Fraction
def extra(N=20000):
    random.seed(7)
    d=3; evs=all_rank2(d); stats={}; viol=0; tight=0; tot=0
    for fam in itertools.combinations(evs,5):
        full=0
        for e in fam: full|=e[2]
        if full!=255: continue
        r=analyse(list(fam),d,want_t=True); tot+=1
        if r["Dp"]<r["t"] or r["D"]<math.ceil(r["t"]/2): viol+=1
        if r["Dp"]==r["t"]: tight+=1
        k=(r["c"],r["D"],r["Dp"],r["t"]); stats[k]=stats.get(k,0)+1
    print("d=3 m=5: UNSAT",tot,"GAD-1 violations",viol,"Dp==t* in",tight)
    for k in sorted(stats): print("  (c,D,D+,t*)=",k,stats[k])
    d=5; evs5=all_rank2(d); seen=0; best={}
    for _ in range(N):
        fam=random.sample(evs5,8); full=0
        for e in fam: full|=e[2]
        if full!=(1<<32)-1: continue
        I=image(fam,d); m=8; seen+=1
        D=min_deg_unrestricted(I,m); c=cover_number(fam,d)
        best[(c,D)]=best.get((c,D),0)+1
    print("d=5 random m=8: UNSAT",seen)
    for k in sorted(best): print("  (c,D)=",k,best[k])

def witness():
    random.seed(7); d=5; evs5=all_rank2(d); m=8
    for _ in range(20000):
        fam=random.sample(evs5,8); full=0
        for e in fam: full|=e[2]
        if full!=(1<<32)-1: continue
        I=image(fam,d)
        if cover_number(fam,d)==8 and min_deg_unrestricted(I,m)==2: break
    print("family (forms a1,a2 as bit masks over x1..x5, rhs b1,b2):")
    for i,e in enumerate(fam): print(f"  E{i+1}: a1={e[0][0]:05b} a2={e[0][1]:05b} b={e[1]}")
    mons=monomials(m,2)
    def solve_frac(rows,rhs):
        A=[[Fraction(v) for v in r]+[Fraction(b)] for r,b in zip(rows,rhs)]
        n=len(rows[0]); piv=[]; r=0
        for c in range(n):
            p=next((i for i in range(r,len(A)) if A[i][c]!=0),None)
            if p is None: continue
            A[r],A[p]=A[p],A[r]; A[r]=[v/A[r][c] for v in A[r]]
            for i in range(len(A)):
                if i!=r and A[i][c]!=0:
                    fct=A[i][c]; A[i]=[a-fct*b for a,b in zip(A[i],A[r])]
            piv.append(c); r+=1
        assert all(A[i][n]==0 for i in range(r,len(A))), "inconsistent"
        x=[Fraction(0)]*n
        for i,c in enumerate(piv): x[c]=A[i][n]
        return x
    sol=solve_frac([evalrow(y,mons) for y in I]+[evalrow((0,)*m,mons)],[0]*len(I)+[1])
    f={S:sol[k] for k,S in enumerate(mons) if sol[k]!=0}
    print("exact degree-2 separator f(y) =", " + ".join(f"({v})*"+("*".join(f"y{i+1}" for i in S) or "1") for S,v in f.items()))
    ev=lambda y: sum(v*(1 if all(y[i] for i in S) else 0) for S,v in f.items())
    assert ev((0,)*m)==1 and all(ev(y)==0 for y in I)
    print("exact check: f(0)=1 and f vanishes on all",len(I),"image patterns: OK")
    print("no degree-1 separator (rank test):", min_deg_unrestricted(I,m)==2)
    print("covering number c =",cover_number(fam,d))
    print("D+ (LP) =",min_deg_nonneg(I,m,2))

if __name__ == "__main__":
    print("== Part 1: partition control, d=3 exhaustive m=4,5 (with t* for m=4), d=4 random m=6 ==")
    main()
    print("== Part 2: d=3 m=5 with t*, d=5 random m=8 ==")
    extra(20000)
    print("== Part 3: explicit d=5 witness ==")
    witness()
