#!/usr/bin/env python3
"""DGR-1 checker: port-chain degree reduction R(F) for occupancy-switched 3DM completion.
Checks on random tripartite triple systems F and random occupancy o:
  (1) R(F) is tripartite with max vertex degree <= 3;
  (2) exact completion exists for (F,o) iff it exists for (R(F),o') with o' = gadget-lift of o;
  (3) any R(F) completion restricted to external triples is an F completion, and the
      internal L/R pattern computed from the F completion by prefix rule is a valid R(F) completion.
"""
import random, itertools, sys

def exact_covers(verts, triples, occ, limit=None):
    """all sets of triples covering each unoccupied vertex exactly once, no occupied vertex touched."""
    free = [v for v in verts if not occ.get(v, 0)]
    usable = [t for t in triples if not any(occ.get(v, 0) for v in t)]
    inc = {v: [] for v in free}
    for i, t in enumerate(usable):
        for v in t: inc[v].append(i)
    sols = []
    def rec(covered, chosen):
        if limit and len(sols) >= limit: return
        best = None
        for v in free:
            if v in covered: continue
            opts = [i for i in inc[v] if not any(u in covered for u in usable[i])]
            if best is None or len(opts) < len(best[1]): best = (v, opts)
            if not opts: return
        if best is None:
            sols.append([usable[i] for i in chosen]); return
        for i in best[1]:
            rec(covered | set(usable[i]), chosen + [i])
    rec(frozenset(), [])
    return sols

def reduce_R(F):
    """F: list of triples (x,y,z) with x in part 0, y in part 1, z in part 2 (vertices are (part,id))."""
    occ_list = {}
    for ti, t in enumerate(F):
        for v in t: occ_list.setdefault(v, []).append(ti)
    port = {}           # (v, ti) -> port vertex
    internal = []       # internal triples
    owner = {}          # R-vertex -> F-vertex
    for v, tis in occ_list.items():
        p, vid = v
        ports = []
        for k, ti in enumerate(tis):
            pv = (p, ('port', vid, k)); port[(v, ti)] = pv; owner[pv] = v; ports.append(pv)
        q1, q2 = [r for r in range(3) if r != p]
        for k in range(len(ports) - 1):
            y = (q1, ('h', p, vid, k)); z = (q2, ('h', p, vid, k))
            owner[y] = v; owner[z] = v
            for pv in (ports[k], ports[k + 1]):
                tri = [None] * 3; tri[p] = pv; tri[q1] = y; tri[q2] = z
                internal.append(tuple(tri))
    external = [tuple(port[(v, ti)] for v in t) for ti, t in enumerate(F)]
    return external, internal, owner, occ_list, port

def check_once(rng, m, h, planted=False):
    allT = list(itertools.product(range(m), repeat=3))
    Fidx = rng.sample(allT, min(h, len(allT)))
    if planted:
        py, pz = list(range(m)), list(range(m)); rng.shuffle(py); rng.shuffle(pz)
        Fidx = list(dict.fromkeys([(i, py[i], pz[i]) for i in range(m)] + Fidx))
    F = [((0, a), (1, b), (2, c)) for a, b, c in Fidx]
    verts = sorted({v for t in F for v in t})
    occ = {v: (1 if rng.random() < (0.0 if planted else 0.25) else 0) for v in verts}
    ext, inn, owner, occ_list, port = reduce_R(F)
    RV = sorted({v for t in ext + inn for v in t})
    # (1) tripartite & degree
    deg = {}
    for t in ext + inn:
        assert [v[0] for v in t] == [0, 1, 2], t
        for v in t: deg[v] = deg.get(v, 0) + 1
    assert max(deg.values()) <= 3
    occR = {u: occ[owner[u]] for u in RV}
    sF = exact_covers(verts, F, occ)
    sR = exact_covers(RV, ext + inn, occR)
    assert bool(sF) == bool(sR), (F, occ)
    extset = {e: i for i, e in enumerate(ext)}
    # (2b) projection of R-solutions are F-solutions, and bijection of counts
    projF = set()
    for s in sR:
        proj = frozenset(F[extset[t]] for t in s if t in extset)
        assert proj in {frozenset(x) for x in sF}
        projF.add(proj)
    assert projF == {frozenset(x) for x in sF}
    assert len(sR) == len(sF)      # internal completion is unique
    # (3) explicit lift: for vertex v with chosen port j, use L_k for k<j, R_k for k>=j
    for s in sF:
        chosen = set(ext[F.index(t)] for t in s)
        lift = list(chosen)
        chosenV = {u for t in chosen for u in t}
        for v, tis in occ_list.items():
            if occ[v]: continue
            ports = [port[(v, ti)] for ti in tis]
            j = [k for k, pv in enumerate(ports) if pv in chosenV]
            assert len(j) == 1, (v, j, s, F, occ); j = j[0]
            p = v[0]; q1, q2 = [r for r in range(3) if r != p]
            for k in range(len(ports) - 1):
                pv = ports[k] if k < j else ports[k + 1]
                tri = [None] * 3; tri[p] = pv; tri[q1] = (q1, ('h', p, v[1], k)); tri[q2] = (q2, ('h', p, v[1], k))
                lift.append(tuple(tri))
        cov = {}
        for t in lift:
            for u in t: cov[u] = cov.get(u, 0) + 1
        for u in RV:
            assert cov.get(u, 0) == (0 if occR[u] else 1)
    return bool(sF)

def main():
    rng = random.Random(20261221)
    trials = int(sys.argv[1]) if len(sys.argv) > 1 else 3000
    sat = 0
    for i in range(trials):
        m = rng.choice([2, 3, 4])
        h = rng.randint(2, min(14, m ** 3))
        sat += check_once(rng, m, h)
    psat = 0
    for i in range(trials):
        m = rng.choice([2, 3, 4, 5])
        h = rng.randint(1, 10)
        psat += check_once(rng, m, h, planted=True)
    print(f"random: trials={trials} feasible={sat} infeasible={trials-sat}; planted: trials={trials} feasible={psat}; failures=0")

if __name__ == '__main__':
    main()
