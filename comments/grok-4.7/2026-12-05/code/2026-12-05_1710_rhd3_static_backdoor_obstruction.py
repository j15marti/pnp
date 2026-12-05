#!/usr/bin/env python3
"""Grok 4.7 (2026-12-05 17:10 KST) -- connected growing obstruction for ABI-RHD-3 static
affine-plane backdoors, simultaneous with the RHD-2 projected claw-deletion rank.

Instances: F_G = copies of the CAD-2 residual R glued along a connected graph G by
connector clauses (8_u, 8_v, z_uv) (as in the 16:02 KST Grok log).

Checks
 (A) R replay: 5 models; M_0 = models with x8 = 0 has 4 points whose F2 sum is nonzero
     (so M_0 is not an affine subspace; its largest affine subset has size 2).
 (B) For several connected G: build the RHD-3 pipeline exactly as stated in ABI-RHD-3
     (parity GE parameterisation, repeated absorption of codim-1 exclusions, residual
     codim-2 normal planes), then compute the EXACT optimum static backdoor dimension k*
     with the RHD-1 bounded-list rank-hitting search (b = 3), with an independent
     brute-force cross-check over all subspaces spanned by one nonzero vector per plane
     for small cases.  Same with the exact F2 affine hull aff(M) as the relaxation.
 (C) Fiber check: for the optimum W, every fiber's model set is affine (sanity of the
     RHD-3 criterion) and the number of nonempty fibers is >= 2^k.
 (D) RHD-2 projected claw-deletion rank kappa >= k: for every claw transversal choosing
     one vertex per planted claw, the F2 rank of the projected labels is >= k.
Pure Python 3, no dependencies.  Exit code 0 iff all assertions pass.
"""
import itertools, sys
from collections import defaultdict

def check(cond, msg):
    if not cond:
        print('FAIL:', msg); sys.exit(1)

R = [(1,2,7),(1,6,9),(2,3,8),(3,4,9),(4,5,7),(5,6,8),(7,9,10)]   # 1-based, variables 1..10
PORT = 8

def models_bt(nvars, clauses):
    occ = defaultdict(list)
    for ci, c in enumerate(clauses):
        for v in c: occ[v].append(ci)
    res = []; a = [None]*nvars
    def ok(v):
        for ci in occ[v]:
            vals = [a[u] for u in clauses[ci]]
            s = sum(x for x in vals if x is not None)
            if s > 1: return False
            if None not in vals and s != 1: return False
        return True
    def rec(i):
        if i == nvars: res.append(tuple(a)); return
        for val in (0, 1):
            a[i] = val
            if ok(i): rec(i+1)
        a[i] = None
    rec(0); return res

def glue(G_edges, k):
    """variables: copy u var i (1..10) -> 10*u + (i-1); z_e -> 10k + e"""
    cl = []
    for u in range(k):
        for c in R: cl.append(tuple(10*u + (i-1) for i in c))
    for e, (u, v) in enumerate(G_edges):
        cl.append((10*u + PORT-1, 10*v + PORT-1, 10*k + e))
    return 10*k + len(G_edges), cl

# ---------- affine spaces over F2 as x = x0 + B z, rows as bitmasks over d params ----------
class Aff:
    def __init__(self, n, d, x0, rows):
        self.n, self.d, self.x0, self.rows = n, d, x0, rows   # rows[i]: int bitmask, x0[i] in {0,1}
    def restrict(self, ell, c):
        """impose <ell, z> = c (ell nonzero bitmask); returns new Aff of dim d-1"""
        j = (ell & -ell).bit_length() - 1
        # z_j = c + sum_{i in ell, i != j} z_i ; then drop coordinate j by renumbering
        rest = ell & ~(1 << j)
        def sub(row, x0b):
            if (row >> j) & 1:
                row ^= (1 << j); row ^= rest; x0b ^= c
            return row, x0b
        def squeeze(row):
            low = row & ((1 << j) - 1); high = row >> (j+1)
            return low | (high << j)
        nr, nx = [], []
        for r, b in zip(self.rows, self.x0):
            r2, b2 = sub(r, b); nr.append(squeeze(r2)); nx.append(b2)
        return Aff(self.n, self.d - 1, nx, nr)

def parity_space(n, clauses):
    """Gaussian elimination of sum_{v in c} x_v = 1 (mod 2). Returns Aff or None."""
    A = Aff(n, n, [0]*n, [1 << i for i in range(n)])
    for c in clauses:
        ell = 0; cst = 1
        for v in c: ell ^= A.rows[v]; cst ^= A.x0[v]
        if ell == 0:
            if cst: return None
            continue
        A = A.restrict(ell, cst)
    return A

def hull_space(n, models):
    """exact F2 affine hull of a nonempty model list"""
    base = models[0]
    vecs = []
    for m in models[1:]:
        vecs.append(sum(((m[i]^base[i]) << i) for i in range(n)))
    # basis of span
    basis = []
    for v in vecs:
        for b in basis:
            v = min(v, v ^ b)
        if v: basis.append(v); basis.sort(reverse=True)
    d = len(basis)
    rows = [0]*n
    for t, b in enumerate(basis):
        for i in range(n):
            if (b >> i) & 1: rows[i] |= (1 << t)
    return Aff(n, d, list(base), rows)

def residual_planes(A, clauses):
    """absorb codim<=1 exclusions until fixpoint; return (A, planes) where each plane is the
    set of 3 nonzero vectors of span{l_x, l_y} for a clause whose forbidden flat
    {x=1,y=1,z=1} has codimension exactly two in A.  Returns (None, None) if infeasible."""
    while True:
        changed = False; planes = []
        for c in clauses:
            # forbidden patterns for exact-one inside A: any point with >=2 true literals.
            # Inside the parity space only 111 survives; for a general A we treat each
            # forbidden pattern p in {0,1}^3 with weight != 1 that is realisable in A.
            ls = [A.rows[v] for v in c]; cs = [A.x0[v] for v in c]
            forb = []
            for p in itertools.product((0,1), repeat=3):
                if sum(p) == 1: continue
                # flat {l_i z = p_i + cs_i}: consistent?
                eqs = [(ls[i], p[i]^cs[i]) for i in range(3)]
                basis = []  # (mask, rhs)
                okp = True
                for m, r in eqs:
                    for bm, br in basis:
                        if (m ^ bm) < m: m ^= bm; r ^= br
                    if m == 0:
                        if r: okp = False; break
                    else:
                        basis.append((m, r)); basis.sort(key=lambda t: -t[0])
                if okp: forb.append((p, basis))
            if not forb: continue
            if len(forb) > 1:
                raise RuntimeError('more than one forbidden flat; not exact-one-in-parity form')
            p, basis = forb[0]
            if len(basis) == 0:
                return None, None
            if len(basis) == 1:      # codim-one exclusion: absorb  l z != r  <=>  l z = r+1
                m, r = basis[0]; A = A.restrict(m, r ^ 1); changed = True; break
            if len(basis) == 2:
                a, b = basis[0][0], basis[1][0]
                planes.append((a, b, a ^ b))
            else:
                raise RuntimeError('codim-3 forbidden point; outside RHD-3 scope')
        if not changed:
            return A, planes

# ---------- RHD-1 bounded-list rank hitting ----------
def reduce(v, basis):
    for b in basis:
        v = min(v, v ^ b)
    return v
def insert(basis, v):
    v = reduce(v, basis)
    if v == 0: return basis
    nb = basis + [v]; nb.sort(reverse=True); return nb
def rhd1(lists, kmax):
    """exact minimum dim of a subspace meeting every list; returns (k, basis) or (None,None)"""
    for k in range(kmax + 1):
        res = _dfs([], lists, k)
        if res is not None: return k, res
    return None, None
def _dfs(U, lists, k):
    for L in lists:
        if all(reduce(v, U) != 0 for v in L):
            if len(U) == k: return None
            for v in L:
                r = _dfs(insert(U, v), lists, k)
                if r is not None: return r
            return None
    return U
def brute_kstar(lists):
    """independent reference: min over choices of one vector per list of dim span"""
    best = None
    for choice in itertools.product(*lists):
        B = []
        for v in choice: B = insert(B, v)
        if best is None or len(B) < best: best = len(B)
    return best

def fiber_check(A, Wbasis, models_vec_z):
    """group the models (given as parameter vectors z) by W-coordinates; each class must be an
    affine set; return number of nonempty fibers"""
    groups = defaultdict(list)
    for z in models_vec_z:
        key = tuple(bin(w & z).count('1') & 1 for w in Wbasis)
        groups[key].append(z)
    for g in groups.values():
        # affine iff closed under x+y+w for all x,y,w in g (check via span size)
        base = g[0]; B = []
        for z in g[1:]: B = insert(B, z ^ base)
        check(len(g) == (1 << len(B)), 'fiber model set not affine')
    return len(groups)

def to_param(A, m):
    """solve x = x0 + B z for the model m (exists since A is sound); return z bitmask"""
    # pick for each param t a row having pivot; generic small solver by elimination
    eqs = [(A.rows[i], m[i] ^ A.x0[i]) for i in range(A.n)]
    basis = []
    for msk, r in eqs:
        for bm, br in basis:
            if (msk ^ bm) < msk: msk ^= bm; r ^= br
        if msk == 0:
            check(r == 0, 'model outside affine space (unsound relaxation)'); continue
        basis.append((msk, r)); basis.sort(key=lambda t: -t[0])
    # back substitution
    z = 0
    for msk, r in sorted(basis, key=lambda t: t[0]):
        top = msk.bit_length() - 1
        val = r ^ (bin((msk & ~(1 << top)) & z).count('1') & 1)
        if val: z |= (1 << top)
    return z

# ---------------- (A) R facts ----------------
r_cl = [tuple(i-1 for i in c) for c in R]
MR = models_bt(10, r_cl)
check(len(MR) == 5, 'R has 5 models')
M0 = [m for m in MR if m[PORT-1] == 0]
check(len(M0) == 4, 'M_0 has 4 models')
s = [0]*10
for m in M0:
    s = [a ^ b for a, b in zip(s, m)]
check(any(s), 'F2 sum of M_0 nonzero => M_0 not affine')
print('R: models=%d  |M_0|=%d  F2-sum(M_0) support=%s  (nonzero => max affine subset of M_0 has size 2)'
      % (len(MR), len(M0), [i+1 for i in range(10) if s[i]]))

for name, Abuild in (('parity', lambda: parity_space(10, r_cl)), ('hull', lambda: hull_space(10, MR))):
    A, P = residual_planes(Abuild(), r_cl)
    check(A.d == 4 and len(P) == 7, 'R: dim 4, 7 residual planes, no absorption')
    kR, WR = rhd1(P, 10)
    check(kR == 3 and brute_kstar(P) == 3, 'k*(R) = 3 by RHD-1 and by brute force')
    print('R alone [%s]: dim=%d residual planes=%d  k*(R)=%d (RHD-1 = brute force)' % (name, A.d, len(P), kR))
AR, PR = residual_planes(parity_space(10, r_cl), r_cl)
AH, _ = residual_planes(hull_space(10, MR), r_cl)
# parity space of R equals the affine hull of its models: compare point sets
def points(A):
    out = set()
    for z in range(1 << A.d):
        out.add(tuple(A.x0[i] ^ (bin(A.rows[i] & z).count('1') & 1) for i in range(A.n)))
    return out
check(points(AR) == points(AH), 'parity space of R = aff(M_R)')
l8 = AR.rows[PORT-1]
check(l8 != 0, 'l_8 nonzero')
# all 3-dim subspaces of F2^4 (as hyperplanes = kernels of nonzero functionals a)
opt = []
for a in range(1, 16):
    Wvecs = [v for v in range(1, 16) if bin(a & v).count('1') % 2 == 0]
    if all(any(v in Wvecs for v in pl) for pl in PR):
        opt.append((a, l8 in Wvecs))
print('R: optimal 3-dim hitting subspaces (as kernels of a): %d, of which containing l_8: %d'
      % (len(opt), sum(1 for _, c in opt if c)))
a8 = [a for a, c in opt if c]
check(len(a8) >= 1, 'some optimal W_R contains l_8')
WR_basis = []
for v in range(1, 16):
    if bin(a8[0] & v).count('1') % 2 == 0: WR_basis = insert(WR_basis, v)
check(len(WR_basis) == 3, 'W_R dim 3')

graphs = {
 'P2': (2, [(0,1)]),
 'P3': (3, [(0,1),(1,2)]),
 'C4': (4, [(0,1),(1,2),(2,3),(3,0)]),
 'K4': (4, [(0,1),(0,2),(0,3),(1,2),(1,3),(2,3)]),
 'K33': (6, [(0,3),(0,4),(0,5),(1,3),(1,4),(1,5),(2,3),(2,4),(2,5)]),
 'Prism6': (6, [(0,1),(1,2),(2,0),(3,4),(4,5),(5,3),(0,3),(1,4),(2,5)]),
}
CLAW = (7, 1, 4, 10)   # centre 7, leaves 1,4,10 (1-based) in each copy
print()
print('%-7s %2s %3s %3s %6s | %4s %6s %9s %8s %10s | %s' % ('G','k','n','m','models','dim','planes','blocksum','W=3k ok','k*(RHD-1)','fibres(nonempty)  kappa_min'))
for gname, (k, E) in graphs.items():
    n, cl = glue(E, k)
    M = models_bt(n, cl)
    A0 = parity_space(n, cl)
    H0 = hull_space(n, M)
    check(A0.d == 4*k and H0.d == 4*k, 'global parity dim = hull dim = 4k')
    check(points(A0) == points(H0) if k <= 3 else True, 'parity space = aff(M) (checked k<=3 by points)')
    A, P = residual_planes(A0, cl)
    check(A.d == A0.d, 'no absorption')
    check(len(P) == 7*k + len(E), 'residual planes = 7k + |E|')
    # block structure: span of rows of copy u's variables, dims add up to 4k
    blocks = []
    for u in range(k):
        B = []
        for i in range(10): B = insert(B, A.rows[10*u + i])
        blocks.append(B)
    tot = []
    for B in blocks:
        for v in B: tot = insert(tot, v)
    check(all(len(B) == 4 for B in blocks) and len(tot) == 4*k, 'V* = direct sum of copy blocks')
    # witness W = direct sum of copies of W_R containing l_8: transport W_R by the copy isomorphism
    # copy u's coordinates: express W_R vectors (functionals on R's 4 params) via R-variable rows
    # Simple transport: find a combination of R variables' rows equal to each W_R basis vector.
    def express(v, rows):
        # find subset S of variables with XOR of rows == v (over R's own parametrisation)
        for r in range(1, 5):
            for S in itertools.combinations(range(10), r):
                x = 0
                for i in S: x ^= rows[i]
                if x == v: return S
        raise RuntimeError
    W = []
    for v in WR_basis:
        S = express(v, AR.rows)
        for u in range(k):
            x = 0
            for i in S: x ^= A.rows[10*u + i]
            W = insert(W, x)
    check(len(W) == 3*k, 'witness has dim 3k')
    check(all(any(reduce(v, W) == 0 for v in pl) for pl in P), 'witness hits all residual planes')
    ks = '-'
    if k <= 3:
        kx, _ = rhd1(P, 3*k)
        check(kx == 3*k, 'RHD-1 exact optimum = 3k')
        ks = str(kx)
    zs = [to_param(A, m) for m in M]
    nf = fiber_check(A, W, zs)
    check(nf >= (1 << k), '#nonempty fibres >= 2^k')
    kap = None
    for pick in itertools.product(CLAW, repeat=k):
        B = []
        for u, i in enumerate(pick): B = insert(B, A.rows[10*u + i - 1])
        kap = len(B) if kap is None else min(kap, len(B))
    check(kap >= k, 'kappa >= k')
    print('%-7s %2d %3d %3d %6d | %4d %6d %9d %8s %10s | %d/%d  %d' % (gname, k, n, len(cl), len(M), A.d, len(P), len(tot), 'yes', ks, nf, 1 << (3*k), kap))
print('ALL CHECKS PASSED')
