#!/usr/bin/env python3
"""Grok 4.7, 2026-11-30 09:16 KST: single-file suite for the exact RLB-088 flat backdoor DNF minima.
Concatenation of five scripts (min cover k<=2, symbolic-row k=3 run, exact dual check, explicit cover check, LP value).
Usage: python3 flatdnf_suite.py {min|k3|dual|construct|lp}   (outputs recorded in flatdnf_outputs.txt)
Requires: ortools (CP-SAT, GLOP)."""
import sys
F = G = sys.modules[__name__]

# ===== flat_dnf_min.py =====
#!/usr/bin/env python3
"""Exact minimum flat heterogeneous backdoor DNF (RLB-088 model) for small k.
Grok 4.7 work, 2026-11-30 KST. Two encodings of the same Boolean family:
  REL : k exact-two B4 relations (one 4-ary constraint per block) + one global XOR row
  RAW : 8 width-3 clauses per block (forbid weight<=1 and >=3) + one global XOR row
A term (partial assignment) is VALID iff, after direct restriction + unary/domain
propagation to fixpoint (+ satisfied-constraint removal), either some constraint is
empty, or every connected component has ALL its residual constraints closed under one
common Schaefer polymorphism class: 0-valid, 1-valid, Horn (AND), dual Horn (OR),
bijunctive (majority), affine (x^y^z), or renamable Horn (one renaming per component).
A flat cover = set of valid terms whose cubes cover {0,1}^{4k}. Minimum via CP-SAT.
"""
import itertools, sys, json
from ortools.sat.python import cp_model

def build(k, b, enc):
    n = 4*k; cons = []
    for i in range(k):
        V = tuple(range(4*i, 4*i+4))
        if enc == 'REL':
            cons.append((V, frozenset(t for t in itertools.product((0,1), repeat=4) if sum(t) == 2)))
        else:
            for T in itertools.combinations(V, 3):
                cons.append((T, frozenset(t for t in itertools.product((0,1), repeat=3) if t != (0,0,0))))
                cons.append((T, frozenset(t for t in itertools.product((0,1), repeat=3) if t != (1,1,1))))
    V = tuple(range(n))
    cons.append((V, frozenset(t for t in itertools.product((0,1), repeat=n) if sum(t) % 2 == b)))
    return n, cons

def restrict(cons, asg):
    out = []
    for sc, rel in cons:
        free = tuple(v for v in sc if v not in asg)
        idx = [sc.index(v) for v in free]
        r = frozenset(tuple(t[j] for j in idx) for t in rel
                      if all(t[p] == asg[v] for p, v in enumerate(sc) if v in asg))
        out.append((free, r))
    return out

def closed(rel, op, ar):
    for ts in itertools.product(rel, repeat=ar):
        if tuple(op(*c) for c in zip(*ts)) not in rel: return False
    return True

OPS = {'horn': (lambda x,y: x & y, 2), 'dualhorn': (lambda x,y: x | y, 2),
       'bij': (lambda x,y,z: (x&y)|(y&z)|(x&z), 3), 'affine': (lambda x,y,z: x^y^z, 3)}

def comp_ok(comp, vars_):
    if all(tuple([0]*len(sc)) in r for sc, r in comp): return '0valid'
    if all(tuple([1]*len(sc)) in r for sc, r in comp): return '1valid'
    for name, (op, ar) in OPS.items():
        if all(closed(r, op, ar) for sc, r in comp): return name
    vs = sorted(vars_)
    for ren in itertools.product((0,1), repeat=len(vs)):
        R = dict(zip(vs, ren))
        if all(closed(frozenset(tuple(t[j]^R[v] for j, v in enumerate(sc)) for t in r), OPS['horn'][0], 2)
               for sc, r in comp): return 'renhorn'
    return None

def valid(cons, term):
    asg = dict(term)
    while True:
        res = restrict(cons, asg)
        if any(len(r) == 0 for sc, r in res): return 'empty'
        new = {}
        for sc, r in res:
            for j, v in enumerate(sc):
                vals = {t[j] for t in r}
                if len(vals) == 1: new[v] = vals.pop()
        if not new: break
        asg.update(new)
    res = [(sc, r) for sc, r in res if len(sc) > 0]
    # components
    parent = {}
    def f(x):
        while parent.setdefault(x, x) != x: x = parent[x]
        return x
    for sc, r in res:
        for v in sc[1:]: parent[f(v)] = f(sc[0])
        f(sc[0])
    comps = {}
    for sc, r in res: comps.setdefault(f(sc[0]), []).append((sc, r))
    cls = []
    for root, comp in comps.items():
        vs = {v for sc, r in comp for v in sc}
        c = comp_ok(comp, vs)
        if c is None: return None
        cls.append(c)
    return 'ok:' + ','.join(sorted(set(cls))) if cls else 'ok:trivial'

def run(k, b, enc, time_limit=600):
    n, cons = build(k, b, enc)
    terms = []
    prod = set(t for t in itertools.product((0,1), repeat=n)
               if all(sum(t[4*i:4*i+4]) == 2 for i in range(k)))
    maxprod = 0
    for pat in itertools.product((None,0,1), repeat=n):
        term = tuple((v, x) for v, x in enumerate(pat) if x is not None)
        st = valid(cons, term)
        if st is None: continue
        terms.append(pat)
        free = n - len(term)
        cover_prod = sum(1 for w in prod if all(w[v] == x for v, x in term))
        maxprod = max(maxprod, cover_prod)
    # keep inclusion-maximal cubes only (safe for min cover)
    tset = set(terms)
    def generalizations(p):
        for v, x in enumerate(p):
            if x is not None:
                q = list(p); q[v] = None; yield tuple(q)
    maximal = [p for p in terms if not any(q in tset for q in generalizations(p))]
    pts = list(itertools.product((0,1), repeat=n))
    m = cp_model.CpModel()
    X = [m.NewBoolVar(f't{i}') for i in range(len(maximal))]
    cov = {p: [] for p in pts}
    for i, pat in enumerate(maximal):
        fixed = [(v, x) for v, x in enumerate(pat) if x is not None]
        freev = [v for v, x in enumerate(pat) if x is None]
        for bits in itertools.product((0,1), repeat=len(freev)):
            p = [0]*n
            for v, x in fixed: p[v] = x
            for v, x in zip(freev, bits): p[v] = x
            cov[tuple(p)].append(X[i])
    for p in pts: m.AddBoolOr(cov[p])
    m.Minimize(sum(X))
    s = cp_model.CpSolver(); s.parameters.max_time_in_seconds = time_limit; s.parameters.num_workers = 8
    st = s.Solve(m)
    sol = [maximal[i] for i in range(len(maximal)) if s.Value(X[i])]
    fmt = lambda p: ''.join('*' if x is None else str(x) for x in p)
    return dict(k=k, b=b, enc=enc, valid_terms=len(terms), maximal_terms=len(maximal),
                max_product_words_per_valid_term=maxprod, product_words=len(prod),
                status=s.StatusName(st), minimum=int(s.ObjectiveValue()),
                lower_bound=int(s.BestObjectiveBound()), cover=[fmt(p) for p in sol])


# ===== flat_dnf_min_k3.py =====
#!/usr/bin/env python3
"""k=3 extension of flat_dnf_min.py with the global XOR row handled symbolically
(an XOR row on f>=3 free vars is affine, 0-valid iff rhs=0, 1-valid iff rhs=f mod 2,
never Horn/dual-Horn/bijunctive/renamable-Horn; on f=2 it is bijunctive+affine+renHorn,
on f<=1 it propagates or is empty/satisfied). Block constraints handled extensionally.
Same validity semantics as flat_dnf_min.py; cross-checked against it at k=1,2."""
import itertools, sys, json, time
from ortools.sat.python import cp_model


def valid_fast(k, b, enc, blockcons, term):
    n = 4*k; asg = dict(term)
    while True:
        res = F.restrict(blockcons, asg)
        if any(len(r) == 0 for sc, r in res): return 'empty'
        new = {}
        for sc, r in res:
            for j, v in enumerate(sc):
                vals = {t[j] for t in r}
                if len(vals) == 1: new[v] = vals.pop()
        free = [v for v in range(n) if v not in asg and v not in new]
        rhs = (b + sum(asg.get(v, new.get(v, 0)) for v in range(n) if v not in free)) % 2
        if len(free) == 0:
            if rhs != 0: return 'empty'
        elif len(free) == 1:
            new[free[0]] = rhs
        if not new: break
        # conflict check of new vs propagation from xor handled by restrict next loop
        conflict = any(asg.get(v, x) != x for v, x in new.items())
        if conflict: return 'empty'
        asg.update(new)
    res = [(sc, r) for sc, r in res if len(sc) > 0]
    free = [v for v in range(n) if v not in asg]
    if len(free) == 0: return 'ok:trivial'
    if len(free) == 2:
        # xor row is a binary relation: treat extensionally
        res.append((tuple(free), frozenset(t for t in itertools.product((0,1), repeat=2) if sum(t) % 2 == rhs)))
        return 'ok' if F.comp_ok_all(res) else None
    # len(free)>=3: global row connects all free vars -> one component containing the xor row
    for cls in ('0valid', '1valid', 'affine'):
        if cls == '0valid' and rhs != 0: continue
        if cls == '1valid' and rhs != len(free) % 2: continue
        if cls == '0valid' and all(tuple([0]*len(sc)) in r for sc, r in res): return 'ok'
        if cls == '1valid' and all(tuple([1]*len(sc)) in r for sc, r in res): return 'ok'
        if cls == 'affine' and all(F.closed(r, F.OPS['affine'][0], 3) for sc, r in res): return 'ok'
    return None

def comp_ok_all(res):
    parent = {}
    def f(x):
        while parent.setdefault(x, x) != x: x = parent[x]
        return x
    for sc, r in res:
        for v in sc[1:]: parent[f(v)] = f(sc[0])
        f(sc[0])
    comps = {}
    for sc, r in res: comps.setdefault(f(sc[0]), []).append((sc, r))
    return all(F.comp_ok(c, {v for sc, r in c for v in sc}) for c in comps.values())


def run_k3(k, b, enc, check_against_slow=False, tl=1800):
    n, cons = F.build(k, b, enc); blockcons = cons[:-1]
    t0 = time.time(); terms = []; mism = 0; maxprod = 0
    for pat in itertools.product((None,0,1), repeat=n):
        term = tuple((v, x) for v, x in enumerate(pat) if x is not None)
        ok = valid_fast(k, b, enc, blockcons, term) is not None
        if check_against_slow:
            ok2 = F.valid(cons, term) is not None
            mism += (ok != ok2)
        if ok: terms.append(pat)
    tset = set(terms)
    def gens(p):
        for v, x in enumerate(p):
            if x is not None:
                q = list(p); q[v] = None; yield tuple(q)
    maximal = [p for p in terms if not any(q in tset for q in gens(p))]
    # product-word coverage per maximal term
    for pat in maximal:
        c = 1
        for i in range(k):
            blk = pat[4*i:4*i+4]
            c *= sum(1 for w in itertools.product((0,1), repeat=4) if sum(w) == 2 and all(x is None or x == y for x, y in zip(blk, w)))
        maxprod = max(maxprod, c)
    m = cp_model.CpModel(); X = [m.NewBoolVar('') for _ in maximal]
    cov = {}
    for i, pat in enumerate(maximal):
        freev = [v for v, x in enumerate(pat) if x is None]
        base = sum(x << v for v, x in enumerate(pat) if x is not None)
        for bits in itertools.product((0,1), repeat=len(freev)):
            p = base + sum(bb << v for v, bb in zip(freev, bits))
            cov.setdefault(p, []).append(X[i])
    assert len(cov) == 2**n
    for p, l in cov.items(): m.AddBoolOr(l)
    m.Minimize(sum(X))
    s = cp_model.CpSolver(); s.parameters.max_time_in_seconds = tl; s.parameters.num_workers = 8
    st = s.Solve(m)
    return dict(k=k, b=b, enc=enc, valid_terms=len(terms), maximal_terms=len(maximal),
                max_product_words_per_maximal_term=maxprod, status=s.StatusName(st),
                best_found=int(s.ObjectiveValue()), proven_lower=int(s.BestObjectiveBound()),
                fast_vs_slow_mismatches=(mism if check_against_slow else 'not run'),
                seconds=round(time.time()-t0, 1))


comp_ok_all_ref = comp_ok_all

# ===== dual_check.py =====
#!/usr/bin/env python3
"""Exact rational check of the LP-dual (fractional packing) certificates used in the
Grok 4.7 proof that min flat cover = 3^k+2k (REL) and 3*6^(k-1)+2 (RAW) for k>=2.
REL dual: 2^-k on each product word (every block weight 2); 6^-(k-1) on each word with
  exactly one block in {0000,1111} and all other blocks weight 2.
RAW dual: 1/2 on each product word; 2^(1-k) on each word in {0000,1111}^k.
Checks: every VALID term's cube has dual mass <= 1, and total mass = claimed bound."""
import itertools, sys
from fractions import Fraction as Fr

LOC = list(itertools.product((0,1), repeat=4))
def dual_weight(k, enc, word_blocks):
    r = [sum(w) == 2 for w in word_blocks]
    bad = [w in ((0,0,0,0),(1,1,1,1)) for w in word_blocks]
    if enc == 'REL':
        if all(r): return Fr(1, 2**k)
        if sum(bad) == 1 and sum(r) == k-1: return Fr(1, 6**(k-1))
        return Fr(0)
    else:
        if all(r): return Fr(1, 2)
        if all(bad): return Fr(2, 2**k)
        return Fr(0)
def dual_check(k, b, enc):
    n, cons = F.build(k, b, enc); bc = cons[:-1]
    total = sum(dual_weight(k, enc, ws) for ws in itertools.product(LOC, repeat=k))
    worst = Fr(0); nvalid = 0
    for pat in itertools.product((None,0,1), repeat=n):
        term = tuple((v,x) for v,x in enumerate(pat) if x is not None)
        if G.valid_fast(k, b, enc, bc, term) is None: continue
        nvalid += 1
        # mass factorizes per block only partially; enumerate local cube words per block
        cubes = [[w for w in LOC if all(pat[4*i+j] is None or pat[4*i+j] == w[j] for j in range(4))] for i in range(k)]
        m = sum(dual_weight(k, enc, ws) for ws in itertools.product(*cubes))
        worst = max(worst, m)
    return dict(k=k, b=b, enc=enc, valid_terms=nvalid, dual_total=str(total), max_mass_on_valid_term=str(worst), feasible=(worst <= 1))

# ===== construct_check.py =====
#!/usr/bin/env python3
"""Verify the explicit upper-bound covers: REL 3^k+2k terms, RAW 3*6^(k-1)+2 terms,
k=1..4, both b: every term VALID (flat_dnf_min_k3.valid_fast semantics) and the union of
cubes is all of {0,1}^(4k) (tautological DNF)."""
import itertools

PAIR = [{0:1,3:0},{3:1,2:0},{2:1,0:0}]                 # x1=1,x4=0 ; x4=1,x3=0 ; x3=1,x1=0
KILL = [{0:0,2:0,3:0},{0:1,2:1,3:1}]                     # x1=x3=x4 constant -> exact-two empty
DET  = [{0:0,1:0},{0:0,2:0},{1:0,2:0},{0:1,1:1},{0:1,2:1},{1:1,2:1}]  # same-valued pairs on {1,2,3}
def shift(d, i): return {4*i+v: x for v, x in d.items()}
def rel_cover(k):
    T = [dict(kv for i, t in enumerate(c) for kv in shift(t, i).items()) for c in itertools.product(PAIR, repeat=k)]
    T += [shift(t, i) for i in range(k) for t in KILL]
    return T
def raw_cover(k):
    T = []
    for p in PAIR:
        for c in itertools.product(DET, repeat=k-1):
            d = dict(p)
            for i, t in enumerate(c, start=1): d.update(shift(t, i))
            T.append(d)
    T += [dict(t) for t in KILL]
    return T

# ===== lp_check.py =====
import itertools, json, sys
from ortools.linear_solver import pywraplp

def lp(k, b, enc):
    n, cons = F.build(k, b, enc); bc = cons[:-1]
    terms = [p for p in itertools.product((None,0,1), repeat=n)
             if G.valid_fast(k, b, enc, bc, tuple((v,x) for v,x in enumerate(p) if x is not None)) is not None]
    ts = set(terms)
    def gens(p):
        for v,x in enumerate(p):
            if x is not None:
                q=list(p); q[v]=None; yield tuple(q)
    mx = [p for p in terms if not any(q in ts for q in gens(p))]
    s = pywraplp.Solver.CreateSolver('GLOP')
    X = [s.NumVar(0,1,'') for _ in mx]
    cov = {}
    for i,p in enumerate(mx):
        fr=[v for v,x in enumerate(p) if x is None]; base=sum(x<<v for v,x in enumerate(p) if x is not None)
        for bits in itertools.product((0,1),repeat=len(fr)):
            cov.setdefault(base+sum(bb<<v for v,bb in zip(fr,bits)),[]).append(X[i])
    cs = {pt: s.Add(sum(l) >= 1) for pt,l in cov.items()}
    s.Minimize(sum(X)); s.Solve()
    return s.Objective().Value()


def main_min():
    out = []
    for k in (1, 2):
        for enc in ('REL', 'RAW'):
            for b in (0, 1):
                r = run(k, b, enc); out.append(r)
                print(json.dumps({x: r[x] for x in r if x != 'cover'}), flush=True)
                if k == 1 or enc == 'REL': print('  cover:', r['cover'], flush=True)
    json.dump(out, open('flat_dnf_min_results.json', 'w'), indent=1)

def main_k3():
    for k in (1, 2):
        for enc in ('REL', 'RAW'):
            for b in (0, 1):
                print(json.dumps(run_k3(k, b, enc, check_against_slow=True, tl=60)), flush=True)
    for enc in ('REL', 'RAW'):
        print(json.dumps(run_k3(3, 0, enc, tl=int(sys.argv[2]) if len(sys.argv) > 2 else 900)), flush=True)

def main_dual():
    for k, enc in [(2,'REL'),(2,'RAW'),(1,'REL'),(1,'RAW'),(3,'REL'),(3,'RAW')]:
        for b in (0,1):
            print(dual_check(k, b, enc), flush=True)

def main_construct():
    for k in (1, 2, 3, 4):
        for enc, cov in (('REL', rel_cover(k)), ('RAW', raw_cover(k))):
            for b in (0, 1):
                n, cons = F.build(k, b, enc); bc = cons[:-1]
                allvalid = all(G.valid_fast(k, b, enc, bc, tuple(sorted(t.items()))) is not None for t in cov)
                covered = set()
                for t in cov:
                    fr = [v for v in range(n) if v not in t]; base = sum(x << v for v, x in t.items())
                    for bits in itertools.product((0,1), repeat=len(fr)):
                        covered.add(base + sum(bb << v for v, bb in zip(fr, bits)))
                print(dict(k=k, enc=enc, b=b, terms=len(cov), all_valid=allvalid, tautological=(len(covered) == 2**n)), flush=True)

def main_lp():
    for k,enc in [(1,'REL'),(2,'REL'),(1,'RAW'),(2,'RAW'),(3,'REL')]:
        print(k, enc, 'LP =', round(lp(k,0,enc),4), flush=True)

if __name__ == '__main__':
    {'min': main_min, 'k3': main_k3, 'dual': main_dual, 'construct': main_construct, 'lp': main_lp}[sys.argv[1]]()
