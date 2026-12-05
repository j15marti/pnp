#!/usr/bin/env python3
"""Grok 4.7 (2026-12-05 KST) -- connected growing obstruction for the ABI-CAD-1 kernel.

Checks
 (A) CAD-2 spot check: original 21-clause instance and 10-variable residual R.
 (B) Port lemma hypotheses for R with port q=8.
 (C) Glued instances F_G (copies of R on graph G, connector clauses (8_u,8_v,z_uv)):
     model set = structural description (verified against brute force / DPLL),
     exact semantic closure (no constant, equal or complementary variable pair),
     k vertex-disjoint induced claws that survive every sound binary conflict,
     #distinct model patterns on every hitting set of the claws >= 2^k.
Pure Python 3, no dependencies. Exit code 0 iff all assertions pass.
"""
import itertools, sys
from collections import defaultdict

def models_bruteforce(nvars, clauses):
    out = []
    for bits in range(1 << nvars):
        a = [(bits >> i) & 1 for i in range(nvars)]
        if all(sum(a[v] for v in c) == 1 for c in clauses):
            out.append(tuple(a))
    return out

def models_dpll(nvars, clauses):
    """Exact-one model enumeration by backtracking with unit propagation."""
    occ = defaultdict(list)
    for ci, c in enumerate(clauses):
        for v in c: occ[v].append(ci)
    res = []
    a = [None] * nvars
    def consistent(v):
        for ci in occ[v]:
            vals = [a[u] for u in clauses[ci]]
            s = sum(x for x in vals if x is not None)
            if s > 1: return False
            if None not in vals and s != 1: return False
        return True
    def rec(i):
        if i == nvars:
            res.append(tuple(a)); return
        for val in (0, 1):
            a[i] = val
            if consistent(i): rec(i + 1)
        a[i] = None
    rec(0)
    return res

def closure_ok(models, nvars):
    cols = [tuple(m[i] for m in models) for i in range(nvars)]
    for i in range(nvars):
        if len(set(cols[i])) < 2: return False, ('constant', i)
    for i in range(nvars):
        for j in range(i + 1, nvars):
            if cols[i] == cols[j]: return False, ('equal', i, j)
            if all(x != y for x, y in zip(cols[i], cols[j])): return False, ('complement', i, j)
    return True, None

def conflict_graph(nvars, clauses):
    adj = [set() for _ in range(nvars)]
    for c in clauses:
        for u, v in itertools.combinations(c, 2):
            adj[u].add(v); adj[v].add(u)
    return adj

def induced_claw(adj, c, leaves):
    return all(l in adj[c] for l in leaves) and all(b not in adj[a] for a, b in itertools.combinations(leaves, 2))

def check(cond, msg):
    if not cond:
        print('FAIL:', msg); sys.exit(1)

# ---------------- (A) CAD-2 spot check ----------------
orig = [(2,3,4),(3,4,5),(4,5,6),(5,6,7),(6,7,2),(9,10,11),(10,11,12),(11,12,13),(12,13,14),(13,14,9),
        (15,16,17),(16,17,18),(17,18,19),(18,19,20),(19,20,15),(0,1,8),(1,7,14),(2,20,0),(8,0,15),(8,9,1),(10,16,3)]
deg = defaultdict(int)
for c in orig:
    for v in c: deg[v] += 1
check(len(orig) == 21 and sorted(deg) == list(range(21)) and set(deg.values()) == {3}, 'CAD-2 original cubic n=m=21')
Mo = models_dpll(21, orig)
print('(A) CAD-2 original: n=m=21, every variable in exactly 3 clauses; #models =', len(Mo))
# rational rank of the 21x21 incidence matrix
from fractions import Fraction
A = [[Fraction(1 if v in c else 0) for v in range(21)] for c in orig]
def rank(M):
    M = [r[:] for r in M]; rk = 0; cols = len(M[0])
    for col in range(cols):
        piv = next((r for r in range(rk, len(M)) if M[r][col] != 0), None)
        if piv is None: continue
        M[rk], M[piv] = M[piv], M[rk]
        for r in range(len(M)):
            if r != rk and M[r][col] != 0:
                f = M[r][col] / M[rk][col]
                M[r] = [x - f * y for x, y in zip(M[r], M[rk])]
        rk += 1
    return rk
print('    rational rank of incidence matrix =', rank(A))
R1 = [(1,2,7),(1,6,9),(2,3,8),(3,4,9),(4,5,7),(5,6,8),(7,9,10)]
R = [tuple(v - 1 for v in c) for c in R1]          # zero-indexed residual, vars 0..9
MR = models_bruteforce(10, R)
trues = sorted(sorted(i + 1 for i in range(10) if m[i]) for m in MR)
print('    residual R: #models =', len(MR), 'true sets =', trues)
check(len(MR) == 5 and len(Mo) == 5, 'five models in residual and original')
ok, why = closure_ok(MR, 10); check(ok, ('R closure', why))
adjR = conflict_graph(10, R)
check(induced_claw(adjR, 6, (0, 3, 9)), 'R induced claw center 7 leaves 1,4,10')
check(any(m[0] and m[3] and m[9] for m in MR) and any(m[6] for m in MR), 'claw leaves jointly true; center true somewhere')
# map original models to residual models: is there a coordinate map? (consistency only)
print('    R closed (nonconstant, pairwise distinct, non-complementary); claw (7;1,4,10) induced, leaves jointly true in {1,4,8,10}, center true in {3,6,7}')

# ---------------- (B) port hypotheses ----------------
Q = 7   # variable 8 (1-indexed)
M0 = [m for m in MR if m[Q] == 0]
check(len(set(m[Q] for m in MR)) == 2, 'q nonconstant')
for i in range(10):
    if i != Q: check(len(set(m[i] for m in M0)) == 2, ('nonconstant on M0', i + 1))
check(Q not in (6, 0, 3, 9), 'port outside claw')
print('(B) port q=8: nonconstant; |M0|=%d; all other 9 variables nonconstant on M0; q not in claw' % len(M0))
good_ports = [i + 1 for i in range(10) if len(set(m[i] for m in MR)) == 2 and all(len(set(m[j] for m in MR if m[i] == 0)) == 2 for j in range(10) if j != i)]
print('    all admissible ports in R (1-indexed):', good_ports)

# ---------------- (C) glued instances ----------------
def glue(G_edges, k):
    clauses = []
    var = lambda u, i: 10 * u + i
    for u in range(k):
        for c in R: clauses.append(tuple(var(u, i) for i in c))
    z0 = 10 * k
    for e, (u, v) in enumerate(G_edges):
        clauses.append((var(u, Q), var(v, Q), z0 + e))
    return clauses, 10 * k + len(G_edges)

def structural_models(G_edges, k):
    nb = defaultdict(set)
    for u, v in G_edges: nb[u].add(v); nb[v].add(u)
    out = []
    for choice in itertools.product(range(5), repeat=k):
        sig = [MR[c] for c in choice]
        S = [u for u in range(k) if sig[u][Q]]
        if any(v in nb[u] for u in S for v in S): continue
        a = [x for u in range(k) for x in sig[u]]
        for (u, v) in G_edges: a.append(1 - sig[u][Q] - sig[v][Q])
        out.append(tuple(a))
    return sorted(out)

graphs = {
    'P2': (2, [(0, 1)]),
    'P3': (3, [(0, 1), (1, 2)]),
    'C4': (4, [(0, 1), (1, 2), (2, 3), (3, 0)]),
    'K4': (4, [(a, b) for a, b in itertools.combinations(range(4), 2)]),
    'K33': (6, [(a, b) for a in range(3) for b in range(3, 6)]),
    'Prism6': (6, [(0, 1), (1, 2), (2, 0), (3, 4), (4, 5), (5, 3), (0, 3), (1, 4), (2, 5)]),
}
print('(C) glued instances F_G')
for name, (k, E) in graphs.items():
    clauses, n = glue(E, k)
    Ms = structural_models(E, k)
    if n <= 12:
        Mb = sorted(models_bruteforce(n, clauses)); method = 'bruteforce'
    else:
        Mb = sorted(models_dpll(n, clauses)); method = 'dpll'
    check(Ms == Mb, (name, 'structural model description'))
    ok, why = closure_ok(Ms, n); check(ok, (name, 'closure', why))
    adj = conflict_graph(n, clauses)
    claws = [(10 * u + 6, (10 * u + 0, 10 * u + 3, 10 * u + 9)) for u in range(k)]
    for c, L in claws:
        check(induced_claw(adj, c, L), (name, 'claw induced'))
        check(any(m[L[0]] and m[L[1]] and m[L[2]] for m in Ms), (name, 'leaves jointly true'))
        check(any(m[c] for m in Ms), (name, 'center true somewhere'))
    # every hitting set D of the k claws: minimum over choices of one claw vertex per copy of #distinct patterns
    worst = None
    for pick in itertools.product(range(4), repeat=k):
        cols = [ (claws[u][0], *claws[u][1])[pick[u]] for u in range(k)]
        pats = len(set(tuple(m[x] for x in cols) for m in Ms))
        worst = pats if worst is None else min(worst, pats)
    check(worst >= 2 ** k, (name, 'pattern bound'))
    occ = defaultdict(int)
    for c in clauses:
        for v in c: occ[v] += 1
    connected = True
    seen = {0}; stack = [0]
    while stack:
        x = stack.pop()
        for y in adj[x]:
            if y not in seen: seen.add(y); stack.append(y)
    connected = len(seen) == n
    check(connected, (name, 'connected'))
    print('    %-8s k=%2d n=%3d m=%3d maxocc=%d models=%6d (%s agrees) closed=yes connected=yes; min over claw transversals of #patterns = %d >= 2^k=%d'
          % (name, k, n, len(clauses), max(occ.values()), len(Ms), method, worst, 2 ** k))
print('ALL CHECKS PASSED')
