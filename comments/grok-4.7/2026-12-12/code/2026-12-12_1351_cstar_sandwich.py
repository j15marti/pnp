"""Grok 4.7, 2026-12-12 13:51 KST.  COMPUTATIONAL checks for the C*-sandwich
    pw(C*_pi) <= pw(Gamma_pi) <= 4 pw(C*_pi) + 3
(proper 3-CNF F, line order pi; definitions as in the 11:10/11:58/12:55 logs).
Part A: exact pathwidth (vertex separation; ./vsep, subset DP from 11:58) of C* and Gamma
        on random small proper 3-CNF under random orders.
Part B: mechanical check of the charging construction: from the layout path decomposition
        of C* (file order and a min-degree greedy order) build the charged decomposition
        of Gamma and verify it is a valid path decomposition of width <= 4w+3,
        including the 12:55 cube family F_k for k = 2..8.
Run: gcc -O2 -o vsep 2026-12-12_1351_vsep.c && python3 2026-12-12_1351_cstar_sandwich.py
"""
import random, subprocess, itertools, sys

def occ_lists(F):
    L = {}
    for i, c in enumerate(F):
        for x in c:
            L.setdefault(x, []).append(i)
    return L

def build(F):
    """Return (Gamma: n_vertices, edges, label list) and (C*: m, edges); and charge map."""
    m = len(F); L = occ_lists(F)
    labels = [('K', i) for i in range(m)]
    idx = {('K', i): i for i in range(m)}
    E = set((i, i + 1) for i in range(m - 1))
    Ec = set(E)
    charge = {}
    for x, Lx in L.items():
        for t in range(len(Lx) - 1):
            v = len(labels); labels.append(('Y', x, t)); idx[('Y', x, t)] = v
            charge[v] = Lx[t + 1]
    for x, Lx in L.items():
        for t in range(len(Lx) - 1):
            v = idx[('Y', x, t)]
            E.add((v, Lx[t])); E.add((v, Lx[t + 1]))
            if t + 1 < len(Lx) - 1:
                E.add((v, idx[('Y', x, t + 1)]))
            a, b = Lx[t], Lx[t + 1]
            if a != b: Ec.add((min(a, b), max(a, b)))
    return len(labels), sorted(E), m, sorted(Ec), charge

def vsep_batch(graphs):
    inp = "".join(f"{n} {len(E)}\n" + "".join(f"{u} {v}\n" for u, v in E) for n, E in graphs)
    out = subprocess.run(["./vsep"], input=inp, capture_output=True, text=True, check=True).stdout.split()
    return list(map(int, out))

def layout_pd(n, E, order):
    pos = {v: j for j, v in enumerate(order)}
    nb = [[] for _ in range(n)]
    for u, v in E: nb[u].append(v); nb[v].append(u)
    last = [max([pos[v]] + [pos[w] for w in nb[v]]) for v in range(n)]
    bags = []
    for j, v in enumerate(order):
        bags.append({v} | {order[i] for i in range(j) if last[order[i]] >= j})
    return bags

def check_pd(n, E, bags):
    where = [[j for j, B in enumerate(bags) if v in B] for v in range(n)]
    for v in range(n):
        if not where[v]: return False
        if where[v] != list(range(where[v][0], where[v][-1] + 1)): return False
    for u, v in E:
        if not any(u in B and v in B for B in bags): return False
    return True

def charged(bags, charge):
    inv = {}
    for y, j in charge.items(): inv.setdefault(j, []).append(y)
    return [set(B) | {y for j in B for y in inv.get(j, [])} for B in bags]

def mindeg_order(n, E):
    nb = {v: set() for v in range(n)}
    for u, v in E: nb[u].add(v); nb[v].add(u)
    order = []; left = set(range(n))
    while left:
        v = min(left, key=lambda z: (len(nb[z] & left), z)); order.append(v); left.remove(v)
    return order

def rand_proper(nv, m, rng):
    F = set()
    while len(F) < m:
        F.add(tuple(sorted(rng.sample(range(nv), 3))))
    F = list(F); rng.shuffle(F); return F

def cube(k):
    L = k + 2; T = k * L; F = []
    for a in range(k):
        cols = range(T) if a % 2 == 0 else range(T - 1, -1, -1)
        for s in cols:
            F.append((('y', s), ('y', s - k), ('w', a, s)) if s >= k else (('y', s), ('w', a, s), ('u', a, s)))
    return F

def main():
    rng = random.Random(20261212)
    print("Part A: exact pw(C*), pw(Gamma) on random proper 3-CNF, random line orders")
    stats = {}; inst = []
    for trial in range(3000):
        nv = rng.randint(3, 8); m = rng.randint(2, 9)
        if m > (nv * (nv - 1) * (nv - 2)) // 6: continue
        F = rand_proper(nv, m, rng)
        nG, EG, nC, EC, ch = build(F)
        if nG > 22: continue
        inst.append((F, nG, EG, nC, EC))
    print(f"  instances: {len(inst)}")
    res = []
    for s in range(0, len(inst), 200):
        chunk = inst[s:s + 200]
        g = vsep_batch([(x[1], x[2]) for x in chunk]); c = vsep_batch([(x[3], x[4]) for x in chunk])
        res += list(zip(c, g))
    viol = 0; maxgap = 0; maxratio = 0.0; hist = {}
    for (F, nG, EG, nC, EC), (pc, pg) in zip(inst, res):
        if not (pc <= pg <= 4 * pc + 3): viol += 1
        hist[(pc, pg)] = hist.get((pc, pg), 0) + 1
        maxgap = max(maxgap, pg - pc); maxratio = max(maxratio, (pg + 1) / (pc + 1))
    print(f"  sandwich violations: {viol}")
    print(f"  max pw(Gamma)-pw(C*): {maxgap};  max (pw(Gamma)+1)/(pw(C*)+1): {maxratio:.3f}")
    print("  histogram (pw(C*), pw(Gamma)): count")
    for key in sorted(hist): print(f"    {key}: {hist[key]}")
    best = max(zip(inst, res), key=lambda z: (z[1][1] - z[1][0], -len(z[0][0])))
    print(f"  an instance attaining max gap: pw(C*)={best[1][0]} pw(Gamma)={best[1][1]} F(file order)={best[0][0]}")

    print("Part B: charged decomposition validity (layout PDs of C*), random + cube family")
    bad = 0; worst = 0
    for (F, nG, EG, nC, EC) in inst:
        _, _, _, _, ch = build(F)
        for order in (list(range(nC)), mindeg_order(nC, EC)):
            bc = layout_pd(nC, EC, order); assert check_pd(nC, EC, bc)
            w = max(map(len, bc)) - 1
            bg = charged(bc, ch)
            ok = check_pd(nG, EG, bg); wg = max(map(len, bg)) - 1
            if not ok or wg > 4 * w + 3: bad += 1
            worst = max(worst, (wg + 1) / (w + 1))
    print(f"  random: {2*len(inst)} decompositions, failures: {bad}, max bag-size ratio {worst:.3f} (bound 4)")
    for k in range(2, 9):
        F = cube(k)
        names = {}
        Fi = [tuple(names.setdefault(x, len(names)) for x in c) for c in F]
        nG, EG, nC, EC, ch = build(Fi)
        out = []
        for name, order in (("file", list(range(nC))), ("mindeg", mindeg_order(nC, EC))):
            bc = layout_pd(nC, EC, order); assert check_pd(nC, EC, bc)
            w = max(map(len, bc)) - 1; bg = charged(bc, ch)
            ok = check_pd(nG, EG, bg); wg = max(map(len, bg)) - 1
            assert ok and wg <= 4 * w + 3
            out.append(f"{name}: w(C*)={w} -> w(Gamma)={wg} valid={ok}")
        print(f"  cube k={k} m={nC} |V(Gamma)|={nG}: " + "; ".join(out))
    print("All assertions passed.")

if __name__ == "__main__":
    main()
