#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-29 19:51 KST.
Checks, on small random 3-CNFs, the scoped lemma:
  every polynomial admitted by guarded quadratic consensus (degree<=2 ledger,
  affine guards x_i and x_i+x_j, branch closure = multiply affine members by
  coordinates, consensus = intersection of the two branch spaces) lies in the
  degree-3 GF(2) polynomial-calculus closure of the local identities L.
Also checks the compile.js NAE gadget substitution sigma (local, degree<=3).
Pure Python standard library. Deterministic seeds.
"""
import itertools, random, json, sys

def monomials(n, d):
    out = []
    for k in range(d + 1):
        out += [frozenset(c) for c in itertools.combinations(range(n), k)]
    return out

class Space:
    """GF(2) span of multilinear polys (int bitmasks over a monomial index), pivot = highest bit."""
    def __init__(self):
        self.piv = {}
    def reduce(self, v):
        while v:
            h = v.bit_length() - 1
            if h in self.piv: v ^= self.piv[h]
            else: return v
        return 0
    def add(self, v):
        v = self.reduce(v)
        if v: self.piv[v.bit_length() - 1] = v; return True
        return False
    def basis(self): return list(self.piv.values())
    def dim(self): return len(self.piv)

class Ring:
    def __init__(self, n, d):
        self.n, self.d = n, d
        # order monomials by degree so that higher-degree monomials get higher bits
        self.mons = monomials(n, d)
        self.idx = {m: i for i, m in enumerate(self.mons)}
    def poly(self, terms):
        v = 0
        for m in terms:
            v ^= 1 << self.idx[frozenset(m)]
        return v
    def deg(self, v):
        return 0 if v == 0 else len(self.mons[v.bit_length() - 1])
    def mulvar(self, v, i):
        """x_i * v multilinearised; returns None if degree exceeds d."""
        out = 0
        while v:
            b = v & -v; v ^= b
            m = self.mons[b.bit_length() - 1] | {i}
            if m not in self.idx: return None
            out ^= 1 << self.idx[m]
        return out
    def embed(self, other, v):
        out = 0
        while v:
            b = v & -v; v ^= b
            out ^= 1 << self.idx[other.mons[b.bit_length() - 1]]
        return out
    def evaluate(self, v, x):
        s = 0
        while v:
            b = v & -v; v ^= b
            m = self.mons[b.bit_length() - 1]
            s ^= all(x[i] for i in m)
        return s

def vanishing_deg2(R, scope, feasible):
    """All polys of degree<=2 in variables of scope vanishing on feasible points (list of dicts)."""
    mons = [m for m in R.mons if m <= set(scope)]
    # solve linear system: coefficient vector c over mons with sum_m c_m * m(x) = 0 for x in feasible
    rows = []
    for x in feasible:
        r = 0
        for j, m in enumerate(mons):
            if all(x[i] for i in m): r |= 1 << j
        rows.append(r)
    # kernel of matrix rows (len(feasible) x len(mons)) over GF(2)
    piv = {}
    for r in rows:
        for p, pr in piv.items():
            if r >> p & 1: r ^= pr
        if r:
            p = r.bit_length() - 1
            for q in list(piv):
                if piv[q] >> p & 1: piv[q] ^= r
            piv[p] = r
    free = [j for j in range(len(mons)) if j not in piv]
    ker = []
    for f in free:
        c = 1 << f
        for p, pr in piv.items():
            if pr >> f & 1: c |= 1 << p
        ker.append(sum(1 << R.idx[mons[j]] for j in range(len(mons)) if c >> j & 1))
    return ker

def local_identities(R, n, clauses):
    L = Space()
    scopes = [sorted({abs(l) - 1 for l in c}) for c in clauses]
    groups = [[c] for c in range(len(clauses))]
    for a, b in itertools.combinations(range(len(clauses)), 2):
        if set(scopes[a]) & set(scopes[b]): groups.append([a, b])
    for g in groups:
        scope = sorted(set().union(*[scopes[c] for c in g]))
        feas = []
        for bits in itertools.product([0, 1], repeat=len(scope)):
            x = dict(zip(scope, bits))
            if all(any((x[abs(l) - 1] == 1) == (l > 0) for l in clauses[c]) for c in g):
                feas.append(x)
        if not feas:
            L.add(R.poly([()])); continue
        for v in vanishing_deg2(R, scope, feas): L.add(v)
    return L

def pc_closure(R, axioms):
    S = Space()
    todo = [a for a in axioms]
    while todo:
        v = todo.pop()
        v = S.reduce(v)
        if not v: continue
        S.add(v)
        for i in range(R.n):
            w = R.mulvar(v, i)
            if w is not None and S.reduce(w): todo.append(w)
    return S

def branch_closure(R2, gens):
    """degree<=2 span closed under multiplying affine members by coordinates."""
    S = Space()
    for g in gens: S.add(g)
    aff_bound = R2.n + 1  # monomials of degree<=1 occupy indices 0..n
    done = set()
    changed = True
    while changed:
        changed = False
        # affine members = basis vectors whose pivot has degree<=1 (degree-first order)
        for v in list(S.basis()):
            if v.bit_length() <= aff_bound and v not in done:
                done.add(v)
                for i in range(R2.n):
                    w = R2.mulvar(v, i)
                    if w is not None and S.add(w): changed = True
        if S.reduce(1) == 0: break
    return S

def intersect(U, V):
    rows = Space()
    shift = 1 << 4096
    ws = []
    # Zassenhaus: rows (u|u), (v|0) with left block in high bits
    big = max([b.bit_length() for b in U.basis() + V.basis()] + [1])
    sh = big + 1
    Z = Space()
    for u in U.basis(): Z.add((u << sh) | u)
    for v in V.basis(): Z.add(v << sh)
    return [r for r in Z.basis() if r >> sh == 0]

def engine(R2, n, L, guards, max_rounds=50):
    W = Space()
    one = R2.poly([()])
    rounds = 0
    while rounds < max_rounds:
        rounds += 1
        grew = False
        for g in guards:
            S = []
            refuted = []
            for b in (0, 1):
                gb = g ^ (one if b else 0)
                Sb = branch_closure(R2, W.basis() + L.basis() + [gb])
                S.append(Sb); refuted.append(Sb.reduce(one) == 0)
            if all(refuted):
                W.add(one); return W, True, rounds
            if refuted[0]: new = S[1].basis()
            elif refuted[1]: new = S[0].basis()
            else: new = intersect(S[0], S[1])
            for p in new:
                if W.add(p): grew = True
            if W.reduce(one) == 0: return W, True, rounds
        if not grew: break
    return W, W.reduce(one) == 0, rounds

def rand3cnf(n, m, rng):
    return [[v * rng.choice([1, -1]) for v in rng.sample(range(1, n + 1), 3)] for _ in range(m)]

def is_sat(n, clauses):
    for bits in itertools.product([0, 1], repeat=n):
        if all(any((bits[abs(l) - 1] == 1) == (l > 0) for l in c) for c in clauses): return True
    return False

def gadget_check():
    """compile.js clause gadget: NAE(a,b,z), NAE(~z,c,f), w_j = 2 - sum(T_j) duplicated.
    sigma: f:=0, z:=(~a & ~b), w_j := [sum(T_j) <= 1]. Check every native B constraint
    holds whenever clause (a|b|c) holds (all 8 assignments)."""
    checks = 0
    for a, b, c in itertools.product([0, 1], repeat=3):
        f = 0; z = int(not a and not b)
        T = [[a, b, z], [1 - z, c, f]]
        ok = True
        for j in range(2):
            w = int(sum(T[j]) <= 1)
            for k in range(2):
                checks += 1
                ok &= (sum(T[j]) + w == 2)
        clause = bool(a or b or c)
        if clause and not ok: return {"pass": False, "at": [a, b, c]}
        if not clause and ok: return {"pass": False, "unsat_lifts": [a, b, c]}
    return {"pass": True, "B_checks": checks}

def main():
    rng = random.Random(20261129)
    out = {"gadget_sigma": gadget_check(), "instances": []}
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 8
    trials = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    R2, R3 = Ring(n, 2), Ring(n, 3)
    one3 = R3.poly([()])
    tally = {"violations": 0, "engine_refutes": 0, "pc3_refutes": 0, "unsat": 0, "sat": 0,
             "engine_refutes_sat": 0}
    guards = [R2.poly([(i,)]) for i in range(n)] + \
             [R2.poly([(i,), (j,)]) for i, j in itertools.combinations(range(n), 2)]
    for t in range(trials):
        m = rng.choice([int(4.0 * n), int(4.5 * n), int(5.0 * n), int(6 * n)])
        cl = rand3cnf(n, m, rng)
        sat = is_sat(n, cl)
        L = local_identities(R2, n, cl)
        W, ref, rounds = engine(R2, n, L, guards)
        C3 = pc_closure(R3, [R3.embed(R2, v) for v in L.basis()])
        pc3 = C3.reduce(one3) == 0
        viol = sum(1 for p in W.basis() if C3.reduce(R3.embed(R2, p)) != 0) if not pc3 else 0
        tally["violations"] += viol
        tally["engine_refutes"] += ref; tally["pc3_refutes"] += pc3
        tally["sat" if sat else "unsat"] += 1
        tally["engine_refutes_sat"] += (ref and sat)
        out["instances"].append({"t": t, "n": n, "m": m, "sat": sat, "dimL": L.dim(),
                                 "dimW": W.dim(), "engine_refutes": ref, "rounds": rounds,
                                 "pc3_refutes": pc3, "dimC3": C3.dim(),
                                 "W_not_in_C3": viol})
        if ref and not pc3: tally["violations"] += 1
    out["tally"] = tally
    print(json.dumps(out["tally"])); print(json.dumps(out["gadget_sigma"]))
    json.dump(out, open(f"gqc_pc_sim_n{n}.json", "w"), indent=1)

if __name__ == "__main__":
    main()
