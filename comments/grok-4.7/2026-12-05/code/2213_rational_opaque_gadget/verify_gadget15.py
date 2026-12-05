#!/usr/bin/env python3
"""Grok 4.7 work 2026-12-05 2154 KST -- exact verification of the 15-variable
rational-opaque, parity-blind native equality gadget G15, its closed d=3 rounding-cut
pass, the expanded truncated-octahedron UNSAT instance, and spot-checks of ABI-PBT-1/3."""
import itertools, sys
import networkx as nx
from sympy import Matrix, Rational
from sympy.polys.matrices import DomainMatrix
from sympy import QQ, GF
from ortools.sat.python import cp_model

G15 = [[0,1,2],[0,3,4],[0,4,5],[1,5,6],[1,2,7],[2,3,8],[3,4,9],[5,10,11],[6,11,12],
       [6,7,12],[7,8,13],[8,9,13],[9,10,14],[10,11,14],[12,13,14]]
A_PORT, B_PORT = 1, 3          # delete incidence (variable 1, clause 3)
PBT = [(0,1,6),(1,2,7),(2,3,8),(0,3,9),(4,5,10),(4,5,11),(6,7,11),(1,6,7),(2,8,11),(3,8,9),(4,9,10),(0,5,10)]

def incidence_graph(clauses, nv):
    g = nx.Graph()
    for c, cl in enumerate(clauses):
        for v in cl: g.add_edge(('v', v), ('c', c))
    return g

def check_native(clauses, nv, name):
    g = incidence_graph(clauses, nv)
    degs = set(d for _, d in g.degree())
    ok = (degs == {3} and nx.is_connected(g) and nx.check_planarity(g)[0]
          and nx.is_bipartite(g) and len(set(map(tuple, map(sorted, clauses)))) == len(clauses))
    ec = nx.edge_connectivity(g); vc = nx.node_connectivity(g)
    print(f'[{name}] cubic simple planar connected bipartite: {ok}; edge-conn {ec}; vertex-conn {vc}; |V|={nv} |C|={len(clauses)}')
    return g

def mat(clauses, nv):
    M = [[0]*nv for _ in clauses]
    for c, cl in enumerate(clauses):
        for v in cl: M[c][v] = 1
    return M

def opened(M, a, b):
    A = [r[:] + [0] for r in M]; A[b][a] = 0; A[b][-1] = 1; return A

def qkernel(A):
    return Matrix(A).nullspace()

def exact_models(clauses, nv):
    out = []
    for xs in range(1 << nv):
        if all(sum((xs >> v) & 1 for v in cl) == 1 for cl in clauses): out.append(xs)
    return out

def opened_relation(A, nv, b):
    rel = {}
    for xs in range(1 << nv):
        x = [(xs >> j) & 1 for j in range(nv)]
        good = True
        for c, r in enumerate(A):
            s = sum(r[j]*x[j] for j in range(nv))
            if c == b:
                y = 1 - s
                if y not in (0, 1): good = False; break
            elif s != 1: good = False; break
        if good: rel.setdefault((x[A_PORT], y), []).append(xs)
    return rel

def gf2_rank(rows):
    basis = []
    for r in rows:
        v = sum((int(x) & 1) << j for j, x in enumerate(r))
        for bb in basis: v = min(v, v ^ bb)
        if v: basis.append(v)
    return len(basis)

def d3_pass(clauses, nv):
    nC = len(clauses); nbr = [[] for _ in range(nv)]
    for c, cl in enumerate(clauses):
        for v in cl: nbr[v].append(c)
    vmask = [sum(1 << c for c in nbr[v]) for v in range(nv)]
    worst = None
    for T in range(1 << nC):
        S = sum(1 for v in range(nv) if vmask[v] & T == vmask[v])
        t = bin(T).count('1')
        if S > 3 * (t // 3): return False, T
    return True, None

def section(t): print('\n=== ' + t)

# ---------------------------------------------------------------- G15 gadget
section('G15 gadget')
nv = 15
check_native(G15, nv, 'G15 closed')
M = mat(G15, nv)
print('closed Q-rank', Matrix(M).rank(), ' GF2-rank', gf2_rank(M), ' det', Matrix(M).det())
models = exact_models(G15, nv)
print('closed exact models (bit i = var i):', models, ' x_a values', [(m >> A_PORT) & 1 for m in models])
A = opened(M, A_PORT, B_PORT)
rel = opened_relation(A, nv, B_PORT)
print('opened exact port relation (x_a, y) -> models:', rel)
K = qkernel(A)          # kernel of opened system (unknowns x_0..x_14, y)
print('opened Q-rank', Matrix(A).rank(), ' kernel dim', len(K))
for z in K: print('   kernel vector', list(z))
# rational opacity: projection of kernel onto (x_a, y) has rank 2  <=> affine hull projects onto Q^2
P = Matrix([[z[A_PORT], z[nv]] for z in K])
print('rank of kernel projected to (x_a,y):', P.rank(), '(2 = rational-opaque)')
# rational pins: coordinate i constant on affine hull iff every kernel vector has z_i = 0
print('Q-pinned coordinates:', [i for i in range(nv+1) if all(z[i] == 0 for z in K)])
# left kernel of closed M avoids clause b; right kernel of closed M touches a
LK = Matrix(M).T.nullspace(); RK = Matrix(M).nullspace()
print('closed left-kernel basis:', [list(v) for v in LK], ' b-coordinates', [v[B_PORT] for v in LK])
print('closed right-kernel basis:', [list(v) for v in RK], ' a-coordinates', [v[A_PORT] for v in RK])
# GF(2): projection dimension and pins
r2 = gf2_rank(A); k = nv + 1
e = lambda i: [1 if j == i else 0 for j in range(k)]
print('GF2 projection dim onto (x_a,y):', gf2_rank(A + [e(A_PORT), e(nv)]) - r2,
      ' GF2 pins:', [i for i in range(k) if gf2_rank(A + [e(i)]) == r2])
# integer conservation identity: sum of all opened rows = 3*sum(x) - x_a + y = 15
s = [sum(A[c][j] for c in range(nv)) for j in range(k)]
print('column sums of opened system:', s, ' RHS sum', nv)
ok, T = d3_pass(G15, nv)
print('closed G15 passes all d=3 uniform rounding cuts (2^15 clause subsets):', ok)

# ---------------------------------------------------------------- ABI-PBT spot checks
section('ABI-PBT-1 spot check (12-variable gadget)')
check_native([list(c) for c in PBT], 12, 'PBT closed')
Mp = mat([list(c) for c in PBT], 12)
print('exact models', exact_models([list(c) for c in PBT], 12), '(report: 401,612,3082)')
Ap = opened(Mp, 4, 4)
Kp = qkernel(Ap)
print('PBT opened: rank of Q-kernel projected to (x_a,y):', Matrix([[z[4], z[12]] for z in Kp]).rank(), '(report: rational elimination forces y=x_a -> expect 1)')
ell = [0,0,1,-1,-2,1,0,0,-1,0,1,1]
print('ell^T M =', list(Matrix([ell]) * Matrix(Mp)), ' ell_b =', ell[4], ' ell.1 =', sum(ell))
ok, _ = d3_pass([list(c) for c in PBT], 12); print('PBT closed passes d=3 cuts:', ok)

# ---------------------------------------------------------------- truncated octahedron base
section('Expanded instance: truncated octahedron base with every edge replaced by opened G15')
perms = list(itertools.permutations(range(4)))
def parity(p): return sum(1 for i in range(4) for j in range(i+1, 4) if p[i] > p[j]) % 2
Vb = [p for p in perms if parity(p) == 0]; Cb = [p for p in perms if parity(p) == 1]
def swaps(p):
    for i in range(3):
        q = list(p); q[i], q[i+1] = q[i+1], q[i]; yield tuple(q)
base = [[Vb.index(q) for q in swaps(c)] for c in Cb]
check_native(base, 12, 'base')
Mb = Matrix(mat(base, 12)); print('base det', Mb.det(), ' base exact models', len(exact_models(base, 12)))
# expansion
clauses = []; nvar = 12
edges = [(v, c) for c, cl in enumerate(base) for v in cl]
port_of_clause = {c: [] for c in range(12)}
for (v, c) in edges:
    off = nvar; nvar += 15
    for gc, cl in enumerate(G15):
        lits = [off + u for u in cl if not (gc == B_PORT and u == A_PORT)]
        if gc == B_PORT: lits.append(v)               # original variable enters open clause b
        clauses.append(lits)
    port_of_clause[c].append(off + A_PORT)            # gadget port variable joins original clause
for c in range(12): clauses.append(port_of_clause[c])
print('expanded: vars', nvar, ' clauses', len(clauses))
gE = check_native(clauses, nvar, 'expanded')
# UNSAT by CP-SAT
m = cp_model.CpModel(); X = [m.NewBoolVar(f'x{i}') for i in range(nvar)]
for cl in clauses: m.Add(sum(X[i] for i in cl) == 1)
sol = cp_model.CpSolver(); sol.parameters.max_time_in_seconds = 120; sol.parameters.num_workers = 8
st = sol.Solve(m); print('CP-SAT status:', sol.StatusName(st))
# GF(2) pins
ME = mat(clauses, nvar); r2 = gf2_rank(ME)
pins2 = [i for i in range(nvar) if gf2_rank(ME + [[1 if j == i else 0 for j in range(nvar)]]) == r2]
print('expanded GF2 rank', r2, ' GF2 nullity', nvar - r2, ' GF2 pins', len(pins2))
# Q pins: exact sparse rational kernel
DM = DomainMatrix.from_list_sympy(len(ME), nvar, ME).convert_to(QQ)
NS = DM.to_sparse().nullspace().to_Matrix()
print('expanded Q nullity', NS.rows)
nonzero = [any(NS[r, i] != 0 for r in range(NS.rows)) for i in range(nvar)]
print('expanded Q pins (coordinates zero in every kernel vector):', nvar - sum(nonzero))
# integer obstruction: mod-3 consistency of M x = 1
DM3 = DomainMatrix.from_list_sympy(len(ME), nvar, ME).convert_to(GF(3))
aug3 = DomainMatrix.from_list_sympy(len(ME), nvar + 1, [r + [1] for r in ME]).convert_to(GF(3))
print('mod 3: rank M =', DM3.rank(), ' rank [M|1] =', aug3.rank(), ' (inconsistent => no integer solution)')
DMb3 = DomainMatrix.from_list_sympy(12, 12, mat(base, 12)).convert_to(GF(3))
augb3 = DomainMatrix.from_list_sympy(12, 13, [r + [1] for r in mat(base, 12)]).convert_to(GF(3))
print('base mod 3: rank M =', DMb3.rank(), ' rank [M|1] =', augb3.rank())
