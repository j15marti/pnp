#!/usr/bin/env python3
"""Grok 4.7 work 2026-11-30 (KST): FPN-CD1 parity-cluster NAE3 family.
(1) Build FPN-CD1 clustered NAE3 images of signed 4-uniform odd-parity systems (paired SAT/UNSAT).
(2) Perturbations: P1 = equality gadget on every private z (defeats FPN-CD1's syntactic private-variable
    signature); P2 = P1 + one subsumed padding clause per private.
(3) Standard preprocessing escape: subsumption elimination -> bounded variable elimination (occ=4, <=2
    resolvents) -> XOR detection on width-4 supports -> GF(2) elimination with provenance; SAT witness
    reconstructed through the BVE stack and checked on ORIGINAL clauses.
(4) Cross-check with MiniSat22 (python-sat) and report its conflicts on growing sizes.
Deterministic: seed 20261130."""
import random, itertools, json, sys, time
from pysat.solvers import Minisat22

SEED = 20261130
N_SRC = [0]   # diagnostic counter only

def gen_system(n, m, rng, want_sat):
    """m signed 4-tuples over n vars with distinct supports; constraint: XOR of literals = 1."""
    while True:
        sups = set(); tuples = []
        while len(tuples) < m:
            s = tuple(sorted(rng.sample(range(1, n + 1), 4)))
            if s in sups: continue
            sups.add(s); tuples.append([s, [rng.randint(0, 1) for _ in range(4)]])
        if want_sat:
            x = {v: rng.randint(0, 1) for v in range(1, n + 1)}
            for t in tuples:   # adjust sign of 4th literal so literal parity is 1
                s, sg = t
                par = sum(x[v] ^ sg[i] for i, v in enumerate(s)) & 1
                if par != 1: sg[3] ^= 1
            return tuples, x
        # UNSAT: start consistent, flip one sign; retry until inconsistent
        x = {v: rng.randint(0, 1) for v in range(1, n + 1)}
        for t in tuples:
            s, sg = t
            if (sum(x[v] ^ sg[i] for i, v in enumerate(s)) & 1) != 1: sg[3] ^= 1
        tuples[rng.randrange(m)][1][0] ^= 1
        if gf2_consistent(tuples) is False: return tuples, None

def gf2_consistent(tuples):
    rows = []
    for s, sg in tuples:
        mask = 0
        for v in s: mask ^= 1 << v
        rhs = 1 ^ (sum(sg) & 1)          # XOR x_v = 1 xor XOR sg
        rows.append((mask, rhs))
    piv = {}
    for mask, rhs in rows:
        while mask:
            h = mask.bit_length() - 1
            if h in piv: pm, pr = piv[h]; mask ^= pm; rhs ^= pr
            else: piv[h] = (mask, rhs); break
        if mask == 0 and rhs == 1: return False
    return True

def lit(v, neg): return -v if neg else v

def nae3(a, b, c): return [[a, b, c], [-a, -b, -c]]

def build(tuples, n, mode, rng):
    """mode 0: FPN-CD1 image; 1: P1; 2: P2."""
    cl = []; nv = n
    for s, sg in tuples:
        for sfx in itertools.product([0, 1], repeat=3):
            sv = (0,) + sfx
            if sum(sv) % 2: continue                 # even patterns with s1 = 0
            L = [lit(v, sg[i] ^ sv[i]) for i, v in enumerate(s)]   # literal l_i xor s_i
            nv += 1; z = nv
            cl += nae3(L[0], L[1], z)
            if mode == 0:
                cl += nae3(-z, L[2], L[3])
            else:
                nv += 1; z2 = nv; nv += 1; u = nv
                cl += nae3(-z2, L[2], L[3])
                cl += nae3(z, -z2, u) + nae3(z, -z2, -u)    # forces z != not z2, i.e. z = z2
                if mode == 2:
                    y = rng.choice([w for w in range(1, n + 1) if w not in s])
                    cl.append([L[0], L[1], z, y])          # subsumed by (L0 v L1 v z)
    return cl, nv

def nae_level_signature(cl, n):
    """Group CNF clause pairs (C, -C) back into NAE3 constraints and test FPN-CD1's private signature."""
    keyed = {}
    naes = []
    for c in cl:
        if len(c) != 3: continue
        k = tuple(sorted(c)); kn = tuple(sorted(-l for l in c))
        if kn in keyed: naes.append(keyed.pop(kn))
        else: keyed[k] = list(c)
    occ = {}
    for i, c in enumerate(naes):
        for l in c: occ.setdefault(abs(l), []).append((l > 0, i))
    cnt = 0; aux = 0
    for v, oc in occ.items():
        if v <= n: continue
        aux += 1
        if len(oc) != 2 or oc[0][0] == oc[1][0]: continue
        nb = set(abs(l) for _, i in oc for l in naes[i]) - {v}
        if len(nb) == 4 and all(w <= n for w in nb): cnt += 1
    return cnt, aux, len(naes)

# ---------------- standard preprocessing escape ----------------
def preprocess_decide(cl_orig, nv):
    stats = {"subsumed": 0, "bve": 0, "bve_on_source_vars": 0, "xor_rows": 0, "gf2_row_xors": 0}
    clauses = {i: frozenset(c) for i, c in enumerate(cl_orig)}
    # (a) subsumption elimination (naive but polynomial: compare clauses sharing a literal)
    occ = {}
    for i, c in clauses.items():
        for l in c: occ.setdefault(l, set()).add(i)
    for i in sorted(clauses, key=lambda j: len(clauses[j])):
        if i not in clauses: continue
        c = clauses[i]; l0 = min(c, key=lambda l: len(occ[l]))
        for j in list(occ[l0]):
            if j != i and j in clauses and c <= clauses[j]:
                for l in clauses[j]: occ[l].discard(j)
                del clauses[j]; stats["subsumed"] += 1
    # (b) bounded variable elimination: var with exactly 2 pos + 2 neg occurrences and <=2 nontautological resolvents
    stack = []; nid = len(cl_orig)
    changed = True
    while changed:
        changed = False
        for v in range(1, nv + 1):          # ALL variables; source/aux labels are not used
            P = [i for i in occ.get(v, ()) if i in clauses]; N = [i for i in occ.get(-v, ()) if i in clauses]
            if len(P) + len(N) != 4 or len(P) != 2: continue
            res = []
            for i in P:
                for j in N:
                    r = (clauses[i] - {v}) | (clauses[j] - {-v})
                    if any(-l in r for l in r): continue
                    res.append(frozenset(r))
            if len(res) > 2: continue
            stack.append((v, [clauses[i] for i in P + N]))
            for i in P + N:
                for l in clauses[i]: occ[l].discard(i)
                del clauses[i]
            for r in res:
                clauses[nid] = r
                for l in r: occ.setdefault(l, set()).add(nid)
                nid += 1
            stats["bve"] += 1; changed = True
            if v <= N_SRC[0]: stats["bve_on_source_vars"] += 1   # diagnostic only, not used by the algorithm
    # (c) XOR detection on width-4 clause groups with identical support
    groups = {}
    for c in clauses.values():
        if len(c) == 4: groups.setdefault(tuple(sorted(abs(l) for l in c)), set()).add(c)
    rows = []
    for sup, cs in groups.items():
        # clause forbids the assignment making all its literals false: x_v = 1 iff literal is -v
        forb = set()
        for c in cs:
            d = {abs(l): (1 if l < 0 else 0) for l in c}
            forb.add(tuple(d[v] for v in sup))
        for par in (0, 1):
            cls = [w for w in itertools.product([0, 1], repeat=4) if sum(w) % 2 == par]
            if all(w in forb for w in cls):
                mask = 0
                for v in sup: mask ^= 1 << v
                rows.append((mask, 1 - par, 1 << len(rows)))   # forbidding parity par => XOR = 1-par
    stats["xor_rows"] = len(rows)
    stats["residual_clauses_not_in_xor_groups"] = sum(1 for c in clauses.values() if len(c) != 4)
    # (d) GF(2) elimination with provenance
    piv = {}
    for mask, rhs, prov in rows:
        while mask:
            h = mask.bit_length() - 1
            if h in piv:
                pm, pr, pp = piv[h]; mask ^= pm; rhs ^= pr; prov ^= pp; stats["gf2_row_xors"] += 1
            else:
                piv[h] = (mask, rhs, prov); break
        if mask == 0 and rhs == 1:
            return "UNSAT", stats, bin(prov).count("1")
    # SAT: back-substitute (free vars 0), then reconstruct eliminated vars in reverse BVE order
    x = {v: 0 for v in range(1, nv + 1)}
    for h in sorted(piv):
        pm, pr, _ = piv[h]
        val = pr
        mm = pm & ~(1 << h)
        while mm:
            b = mm.bit_length() - 1; val ^= x[b]; mm &= ~(1 << b)
        x[h] = val
    def sat(c): return any((x[abs(l)] == 1) == (l > 0) for l in c)
    for v, cs in reversed(stack):
        x[v] = 0
        if not all(sat(c) for c in cs): x[v] = 1
    ok = all(sat(c) for c in cl_orig)
    return ("SAT" if ok else "FAIL"), stats, None

def minisat(cl, budget):
    s = Minisat22(bootstrap_with=cl)
    s.conf_budget(budget)
    r = s.solve_limited()
    st = s.accum_stats(); s.delete()
    return {True: "SAT", False: "UNSAT", None: "UNKNOWN"}[r], st["conflicts"]

def bits(cl):
    return sum(len(" ".join(map(str, c)) + " 0\n") for c in cl) * 8

def local_checks():
    """Exhaustive: (i) equality gadget NAE3(z,-z2,u)&NAE3(z,-z2,-u) <=> z=z2, any u allowed when z=z2;
    (ii) P1 NAE4 gadget projects exactly onto NAE4(a,b,c,d); (iii) section z=z2=(1-a)(1-b)+(a+b-2ab)c, u=0 works."""
    def nae(*v): return len(set(v)) > 1
    eq_ok = all(((nae(z, 1 - z2, u) and nae(z, 1 - z2, 1 - u)) == (z == z2)) for z, z2, u in itertools.product([0, 1], repeat=3))
    proj_ok = True; sec_ok = True
    for a, b, c, d in itertools.product([0, 1], repeat=4):
        ex = any(nae(a, b, z) and nae(1 - z2, c, d) and nae(z, 1 - z2, u) and nae(z, 1 - z2, 1 - u)
                 for z, z2, u in itertools.product([0, 1], repeat=3))
        proj_ok &= (ex == nae(a, b, c, d))
        z = (1 - a) * (1 - b) + (a + b - 2 * a * b) * c
        if nae(a, b, c, d):
            sec_ok &= nae(a, b, z) and nae(1 - z, c, d) and nae(z, 1 - z, 0) and nae(z, 1 - z, 1)
    return {"equality_gadget_exact": eq_ok, "P1_projection_is_NAE4": proj_ok, "degree3_section_valid": sec_ok}

def main():
    rng = random.Random(SEED)
    out = {"seed": SEED, "runs": []}
    lc = local_checks(); print("LOCAL_CHECKS", json.dumps(lc)); out["local_checks"] = lc
    allok = True
    for n in [8, 12, 16, 24, 32, 40, 48, 64, 96, 128]:
        m = 2 * n
        for want in (True, False):
            tuples, _ = gen_system(n, m, rng, want)
            truth = "SAT" if gf2_consistent(tuples) else "UNSAT"
            for mode in (0, 1, 2):
                cl, nv = build(tuples, n, mode, rng); N_SRC[0] = n
                sig, aux, nnae = nae_level_signature(cl, n)
                t0 = time.time(); ans, st, cert = preprocess_decide(cl, nv); dt = time.time() - t0
                rec = {"n": n, "m_tuples": m, "label": truth, "mode": ["FPN-CD1", "P1", "P2"][mode],
                       "vars": nv, "clauses": len(cl), "N_bits": bits(cl), "fpn_signature_privates": sig,
                       "aux_vars": aux, "pipeline": ans, "pipeline_s": round(dt, 3), "cert_rows": cert, **st}
                if n <= 64:
                    ms, conf = minisat(cl, 2_000_000)
                    rec["minisat"] = ms; rec["minisat_conflicts"] = conf
                    if ms != "UNKNOWN" and ms != truth: allok = False
                if ans != truth: allok = False
                out["runs"].append(rec)
                print(json.dumps(rec)); sys.stdout.flush()
    out["all_pipeline_answers_match_gf2_truth_and_minisat_when_decided"] = allok and all(lc.values())
    allok = allok and all(lc.values())
    print("ALL_OK", allok)
    json.dump(out, open("nae_cluster_preproc_escape_results.json", "w"), indent=1)

if __name__ == "__main__":
    main()
