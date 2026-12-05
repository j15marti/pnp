#!/usr/bin/env python3
"""Part 2: (i) explicit INTEGER solution of M x = 1 for the 552-variable expanded UNSAT
instance (so unbounded integer-lattice elimination does not refute it);
(ii) CP-SAT search for a violated d=3 uniform rounding cut (sum_{i in S} x_i <= floor(|N(S)|/3)
at x = 1/3) on the expanded instance; (iii) d=2 half-cuts follow from zero GF(2) pins (ABI-PBT-2)."""
import itertools
from ortools.sat.python import cp_model
exec(open('verify_gadget15.py').read().split('# ---------------------------------------------------------------- G15 gadget')[0])
nv = 15
# rebuild base + expansion (same construction as verify_gadget15.py)
perms = list(itertools.permutations(range(4)))
def parity(p): return sum(1 for i in range(4) for j in range(i+1, 4) if p[i] > p[j]) % 2
Vb = [p for p in perms if parity(p) == 0]; Cb = [p for p in perms if parity(p) == 1]
def swaps(p):
    for i in range(3):
        q = list(p); q[i], q[i+1] = q[i+1], q[i]; yield tuple(q)
base = [[Vb.index(q) for q in swaps(c)] for c in Cb]
clauses = []; nvar = 12; gad = []
edges = [(v, c) for c, cl in enumerate(base) for v in cl]
port_of_clause = {c: [] for c in range(12)}
for (v, c) in edges:
    off = nvar; nvar += 15; gad.append((v, c, off))
    for gc, cl in enumerate(G15):
        lits = [off + u for u in cl if not (gc == B_PORT and u == A_PORT)]
        if gc == B_PORT: lits.append(v)
        clauses.append(lits)
    port_of_clause[c].append(off + A_PORT)
for c in range(12): clauses.append(port_of_clause[c])

# (i) integer solution.  base u with M_b u = 1 (mod 3) by brute force over {0,1,2}^12 (first hit)
u = None
for t in itertools.product(range(3), repeat=12):
    if all(sum(t[v] for v in cl) % 3 == 1 for cl in base): u = list(t); break
print('base residue solution u (mod 3):', u)
# per-clause port values alpha_e = u_v + 3 k_e, fix sums exactly
alpha = {}
for c, cl in enumerate(base):
    es = [i for i, (v, cc, off) in enumerate(gad) if cc == c]
    vals = [u[gad[i][0]] for i in es]
    k0 = (1 - sum(vals)) // 3; assert (1 - sum(vals)) % 3 == 0
    for j, i in enumerate(es): alpha[i] = vals[j] + (3 * k0 if j == 0 else 0)
# gadget integer completion: start at model 9300 (ports 0,0); kernel K1,K3 move ports by (-3,0),(-2,1)
m00 = [(9300 >> j) & 1 for j in range(15)] + [0]
K1 = [1, -3, 2, 0, -1, 0, 0, 1, -2, 1, -1, 1, -1, 1, 0, 0]
K3 = [1, -2, 1, 0, -1, 0, -1, 1, -1, 1, -1, 1, 0, 0, 0, 1]
x = [None] * nvar
for v in range(12): x[v] = u[v]
for i, (v, c, off) in enumerate(gad):
    al, be = alpha[i], u[v]
    bcoef = be; rem = al + 2 * be          # al = -3a - 2b  -> a = -(al + 2b)/3
    assert rem % 3 == 0; acoef = -rem // 3
    z = [m00[j] + acoef * K1[j] + bcoef * K3[j] for j in range(16)]
    assert z[A_PORT] == al and z[15] == be
    for j in range(15): x[off + j] = z[j]
bad = [cl for cl in clauses if sum(x[i] for i in cl) != 1]
print('explicit integer vector satisfies all', len(clauses), 'equations:', not bad,
      ' min/max entry', min(x), max(x))

# (ii) d=3 cut violation search
nC = len(clauses); m = cp_model.CpModel()
s = [m.NewBoolVar(f's{i}') for i in range(nvar)]; t = [m.NewBoolVar(f't{c}') for c in range(nC)]
for c, cl in enumerate(clauses):
    for i in cl: m.AddImplication(s[i], t[c])
q = m.NewIntVar(0, nC, 'q'); r = m.NewIntVar(0, 2, 'r')
m.Add(sum(t) == 3 * q + r)
m.Add(sum(s) >= 3 * q + 1)        # sum_{S} 1/3 > floor(|T|/3)
sol = cp_model.CpSolver(); sol.parameters.max_time_in_seconds = 300; sol.parameters.num_workers = 8
st = sol.Solve(m)
print('d=3 violated-cut search on expanded instance:', sol.StatusName(st), '(INFEASIBLE = every d=3 cut passes at 1/3)')
# same search on the BASE (expect infeasible as well, per ABI-PBT-3) and on closed G15
for name, cls, n_ in [('base', base, 12), ('closed G15', G15, 15)]:
    m = cp_model.CpModel(); s = [m.NewBoolVar('') for _ in range(n_)]; t = [m.NewBoolVar('') for _ in cls]
    for c, cl in enumerate(cls):
        for i in cl: m.AddImplication(s[i], t[c])
    q = m.NewIntVar(0, len(cls), ''); r = m.NewIntVar(0, 2, ''); m.Add(sum(t) == 3*q + r); m.Add(sum(s) >= 3*q + 1)
    print('  d=3 violated-cut search on', name, ':', cp_model.CpSolver().StatusName(cp_model.CpSolver().Solve(m)) if False else sol.StatusName(sol.Solve(m)))
