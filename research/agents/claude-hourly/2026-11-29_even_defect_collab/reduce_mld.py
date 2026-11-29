#!/usr/bin/env python3
"""Parameterized reduction MLD (Maximum-Likelihood Decoding / syndrome decoding:
given H in GF(2)^{r x N}, s, k: is there e with He=s, wt(e)<=k?  W[1]-hard,
Downey-Fellows-Vardy-Whittle 1999) --> SAT_k on exact-3 CNF (3 distinct vars/clause).

Literal convention: literal on v with neg bit b is true iff x_v != b.  A clause with
negation parity p has t odd iff sum(x) = 1 xor p.

Variant A (k-independent; uses repeated variable triples with distinct sign patterns,
never identical clauses):  sigma(F_A) = min{wt(e): He=s}  exactly (UNSAT iff infeasible).
Variant B (k-dependent; all clause variable-triples pairwise distinct): SAT_k(F_B(k))
iff MLD(H,s,k).

Usage: python3 -I reduce_mld.py /path/to/sigma_bf workdir  -> JSON of brute-force checks.
"""
import sys, random, subprocess, os, json, itertools
from math import comb

def patterns(parity):
    return [p for p in itertools.product([0, 1], repeat=3) if sum(p) % 2 == parity]

class CNF:
    def __init__(self): self.nv = 0; self.cl = []
    def new(self): self.nv += 1; return self.nv
    def clause(self, vs, negs):
        assert len(set(vs)) == 3
        self.cl.append([-v if b else v for v, b in zip(vs, negs)])
    def dimacs(self):
        return f'p cnf {self.nv} {len(self.cl)}\n' + ''.join(' '.join(map(str, c)) + ' 0\n' for c in self.cl)

def chain(support, s, eq3):
    """emit 3-var equations equivalent to sum(support)=s using fresh aux (d>=3)."""
    d = len(support)
    if d == 3: eq3(support, s); return
    p = cnf_.new(); eq3([support[0], support[1], p], 0)
    for i in range(2, d - 2):
        q = cnf_.new(); eq3([p, support[i], q], 0); p = q
    eq3([p, support[d - 2], support[d - 1]], s)

def build_A(H, s, N):
    global cnf_
    F = cnf_ = CNF(); e = [F.new() for _ in range(N)]
    g, a, b, c = (F.new() for _ in range(4))
    def hard4(vs, beta):
        for p in patterns(1 ^ beta): F.clause(vs, p)
    for tr in ([g, a, b], [g, a, c], [g, b, c], [a, b, c]): hard4(tr, 0)   # forces g=a=b=c=0
    for row, si in zip(H, s):
        sup = [e[i] for i in range(N) if row[i]]
        if len(sup) == 0:
            if si: hard4([g, a, b], 1)          # contradiction
        elif len(sup) == 1: hard4([sup[0], g, a], si)
        elif len(sup) == 2: hard4([sup[0], sup[1], g], si)
        else: chain(sup, si, hard4)
    for ei in e: F.clause([ei, g, a], [0, 1, 0])   # t = e_i + 1 (g, a forced 0)
    return F

def nodd_min(M):
    return min(w * comb(M - w, 2) + comb(w, 3) for w in range(1, M + 1))

def build_B(H, s, N, k):
    global cnf_
    F = cnf_ = CNF(); e = [F.new() for _ in range(N)]
    M = max(k + 3, 5)
    while nodd_min(M) <= k: M += 1
    z = [F.new() for _ in range(M)]
    for tr in itertools.combinations(z, 3): F.clause(list(tr), [1, 1, 1])   # z=0: t=3; z!=0 costs >k
    zpairs = [pr for pr in itertools.combinations(z, 2) if pr != (z[0], z[1])]
    def hard2(x, y, beta):
        for j in range(k + 1): F.clause([x, y, z[j]], [1 ^ beta, 0, 0])
    def hard1(x, beta, off=0):
        for j in range(off, off + k + 1): F.clause([x, zpairs[j][0], zpairs[j][1]], [1 ^ beta, 0, 0])
    def hard3(vs, beta):
        x1, x2, x3 = vs
        for _ in range(k + 1):
            w = F.new(); hard2(x3, w, 0); F.clause([x1, x2, w], [1 ^ beta, 0, 0])
    for row, si in zip(H, s):
        sup = [e[i] for i in range(N) if row[i]]
        if len(sup) == 0:
            if si:                   # contradiction: fresh y forced to 0 and to 1
                y = F.new(); hard1(y, 0); hard1(y, 1, off=k + 1)
        elif len(sup) == 1: hard1(sup[0], si)
        elif len(sup) == 2: hard2(sup[0], sup[1], si)
        else: chain(sup, si, hard3)
    for ei in e: F.clause([ei, z[0], z[1]], [0, 1, 0])
    trip = [frozenset(abs(l) for l in c) for c in F.cl]
    assert len(trip) == len(set(trip)), 'repeated triple'
    return F

def mld_min(H, s, N):
    best = None
    for ev in range(1 << N):
        if all(sum(row[i] * ((ev >> i) & 1) for i in range(N)) % 2 == si for row, si in zip(H, s)):
            w = bin(ev).count('1'); best = w if best is None else min(best, w)
    return best

def run(bf, F, wd):
    p = os.path.join(wd, 'red.cnf'); open(p, 'w').write(F.dimacs())
    o = subprocess.run([bf, p], capture_output=True, text=True, check=True).stdout.split()
    sig = int(o[0]); return None if sig < 0 else sig

if __name__ == '__main__':
    bf, wd = sys.argv[1], sys.argv[2]
    rng = random.Random(1999)
    A_cases, B_cases = [], []
    for trial in range(300):
        N = rng.randint(3, 8); r = rng.randint(1, 5)
        H = [[int(rng.random() < .5) for _ in range(N)] for _ in range(r)]
        s = [rng.randint(0, 1) for _ in range(r)]
        if trial % 10 == 0: H[0] = [0] * N           # exercise empty rows
        mm = mld_min(H, s, N)
        F = build_A(H, s, N)
        if F.nv <= 26:
            sg = run(bf, F, wd)
            A_cases.append(dict(N=N, r=r, nv=F.nv, m=len(F.cl), mld=mm, sigma=sg, ok=(sg == mm)))
    for trial in range(400):
        N = rng.randint(4, 8); r = rng.randint(2, 5); k = rng.randint(1, 2)
        rows = set()
        H = []
        while len(H) < r:
            row = tuple(int(rng.random() < .5) for _ in range(N))
            if row not in rows: rows.add(row); H.append(list(row))
        es = rng.sample(range(N), min(N, rng.randint(1, 4)))     # planted syndrome
        s = [sum(row[i] for i in es) % 2 for row in H]
        if trial % 7 == 0: s = [rng.randint(0, 1) for _ in range(r)]
        mm = mld_min(H, s, N)
        F = build_B(H, s, N, k)
        if F.nv > 27: continue
        sg = run(bf, F, wd)
        lhs = sg is not None and sg <= k; rhs = mm is not None and mm <= k
        B_cases.append(dict(N=N, r=r, k=k, nv=F.nv, m=len(F.cl), mld=mm, sigma=sg, ok=(lhs == rhs),
                            exact=(sg == mm) if (mm is not None and mm <= k) else None))
    print(json.dumps(dict(
        A_tested=len(A_cases), A_all_ok=all(c['ok'] for c in A_cases),
        A_infeasible=sum(c['mld'] is None for c in A_cases),
        B_tested=len(B_cases), B_all_ok=all(c['ok'] for c in B_cases),
        B_yes=sum(c['mld'] is not None and c['mld'] <= c['k'] for c in B_cases),
        A_cases=A_cases, B_cases=B_cases)))
