#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 11:53 KST. Occurrence-free comparison of pw(Gamma_pi) with pw(H_pi),
H_pi = I(F) u Q_pi (incidence graph plus clause path in file order), for proper 3-CNF.
Part A: exact pathwidth (vertex separation, C subset DP ./vsep) on small random formulas:
        check pw(H)-1 <= pw(Gamma) <= floor((2p+3)^2/8)-1, p = pw(H); record the largest gaps.
Part B: larger formulas with unbounded occurrences: build a path decomposition of H from a greedy
        vertex order, lift it to Gamma by the Theorem's construction, verify it, check the per-bag bound
        q(1+2r) and the width bound."""
import random, subprocess, sys, itertools, time
random.seed(20261212)

def rand_formula(n, m, skew=None):
    cls = []
    while len(cls) < m:
        if skew:  # heavy-tailed variable choice -> unbounded occurrences
            vs = set()
            while len(vs) < 3:
                vs.add(min(n - 1, int(random.paretovariate(skew)) - 1))
            vs = list(vs)
        else:
            vs = random.sample(range(n), 3)
        cls.append(tuple(v if random.random() < .5 else ~v for v in vs))
    return cls

def var(l): return l if l >= 0 else ~l

def build(F):
    """F in file order. Returns (nH, EH, nG, EG, meta)."""
    m = len(F); used = sorted({var(l) for c in F for l in c}); vid = {x: m + k for k, x in enumerate(used)}
    EH = [(i, i + 1) for i in range(m - 1)] + [(i, vid[var(l)]) for i, c in enumerate(F) for l in c]
    L = {x: [i for i, c in enumerate(F) if any(var(l) == x for l in c)] for x in used}
    EG = [(i, i + 1) for i in range(m - 1)]; Y = {}; k = m
    for x in used:
        for t in range(len(L[x]) - 1):
            Y[(x, t)] = k; k += 1
    for x in used:
        d = len(L[x])
        for t in range(d - 1):
            EG += [(Y[(x, t)], L[x][t]), (Y[(x, t)], L[x][t + 1])]
            if t + 1 < d - 1: EG.append((Y[(x, t)], Y[(x, t + 1)]))
    return m + len(used), EH, k, EG, (m, used, vid, L, Y)

def vsep_batch(graphs):
    inp = "".join(f"{n} {len(E)}\n" + "".join(f"{u} {v}\n" for u, v in E) for n, E in graphs)
    out = subprocess.run(["./vsep"], input=inp, capture_output=True, text=True, check=True).stdout.split()
    return list(map(int, out))

def bound(p): return (2 * p + 3) ** 2 // 8 - 1

def partA(log):
    log("== Part A: exact pathwidth on small random proper 3-CNFs (random line order = file order) ==")
    t0 = time.time(); stats = []; viol = 0; cnt = 0
    configs = [(4, 4), (4, 5), (5, 5), (5, 6), (5, 7), (6, 6), (6, 7), (4, 6), (4, 7)]
    for (n, m) in configs:
        batch = []; recs = []
        for _ in range(60):
            F = rand_formula(n, m); random.shuffle(F)
            nH, EH, nG, EG, meta = build(F)
            if nG > 24: continue
            batch += [(nH, EH), (nG, EG)]; recs.append((F, nH, nG))
        res = vsep_batch(batch)
        for j, (F, nH, nG) in enumerate(recs):
            pH, pG = res[2 * j], res[2 * j + 1]; cnt += 1
            ok = (pH - 1 <= pG <= bound(pH))
            viol += (not ok)
            stats.append((pG - pH, pG, pH, n, m, nG, F))
        log(f"  n={n} m={m}: {len(recs)} formulas, cumulative {cnt}, violations {viol}, {time.time()-t0:.1f}s")
    gaps = {}
    for g, pG, pH, *_ in stats: gaps[g] = gaps.get(g, 0) + 1
    log(f"  total {cnt} formulas; violations of pw(H)-1 <= pw(Gamma) <= floor((2p+3)^2/8)-1: {viol}")
    log(f"  distribution of pw(Gamma)-pw(H): {dict(sorted(gaps.items()))}")
    stats.sort(key=lambda s: (-s[0], -s[1]))
    for g, pG, pH, n, m, nG, F in stats[:3]:
        log(f"  max-gap example: pw(H)={pH} pw(Gamma)={pG} (|V(Gamma)|={nG}) F={F}")
    return viol

def greedy_order(n, E):
    adj = [set() for _ in range(n)]
    for u, v in E: adj[u].add(v); adj[v].add(u)
    placed = [False] * n; order = []; front = set()
    def cost(v):  # boundary size after placing v
        newfront = {u for u in front | {v} if any(not placed[w] and w != v for w in adj[u])}
        return len(newfront)
    start = min(range(n), key=lambda v: len(adj[v]))
    cur = start
    for _ in range(n):
        order.append(cur); placed[cur] = True
        front = {u for u in front | {cur} if any(not placed[w] for w in adj[u])}
        cand = {w for u in front for w in adj[u] if not placed[w]} or {v for v in range(n) if not placed[v]}
        if len(order) < n: cur = min(cand, key=lambda v: (cost(v), v))
    return order, adj

def order_to_intervals(n, order, adj):
    pos = {v: i for i, v in enumerate(order)}
    iv = {v: (pos[v], max([pos[v]] + [pos[w] for w in adj[v]])) for v in range(n)}
    # bag i = {v_i} u {u before i with a neighbour at >= i}: interval of u is [pos u, last neighbour pos]
    return iv

def check_decomp(n, E, iv):
    for u, v in E:
        a, b = iv[u]; c, d = iv[v]
        if max(a, c) > min(b, d): return False
    return True

def partB(log):
    log("== Part B: lifting a path decomposition of H to Gamma (unbounded occurrences) ==")
    viol = 0
    for (n, m, skew) in [(30, 60, 1.2), (60, 150, 1.1), (100, 300, 1.05), (100, 300, None), (200, 500, 1.1), (300, 900, 1.05)]:
        F = rand_formula(n, m, skew); random.shuffle(F)
        nH, EH, nG, EG, (mm, used, vid, L, Y) = build(F)
        order, adj = greedy_order(nH, EH); iv = order_to_intervals(nH, order, adj)
        assert check_decomp(nH, EH, iv)
        T = nH; bags = [[] for _ in range(T)]
        for v, (a, b) in iv.items():
            for t in range(a, b + 1): bags[t].append(v)
        p = max(len(B) for B in bags) - 1
        # lift: K_i keeps the clause interval; p_{x,i} = any point of I(x) cap I(c_i); Y_{x,t} = hull
        ivG = {i: iv[i] for i in range(mm)}
        for x in used:
            ax, bx = iv[vid[x]]
            pt = {i: max(ax, iv[i][0]) for i in L[x]}
            for i in L[x]: assert pt[i] <= min(bx, iv[i][1])
            for t in range(len(L[x]) - 1):
                a, b = sorted((pt[L[x][t]], pt[L[x][t + 1]])); ivG[Y[(x, t)]] = (a, b)
        valid = check_decomp(nG, EG, ivG)
        cnt = [0] * T
        for v, (a, b) in ivG.items():
            for t in range(a, b + 1): cnt[t] += 1
        perbag_ok = all(cnt[t] <= (lambda q, r: q * (1 + 2 * r))(sum(1 for v in bags[t] if v < mm), sum(1 for v in bags[t] if v >= mm)) for t in range(T))
        wG = max(cnt) - 1
        dmax = max(len(L[x]) for x in used)
        ok = valid and perbag_ok and wG <= bound(p)
        viol += (not ok)
        log(f"  n={n} m={m} skew={skew}: max occ d={dmax}, |V(Gamma)|={nG}; width(H dec)=p={p}; lifted Gamma dec valid={valid}, "
            f"width={wG}, per-bag q(1+2r) ok={perbag_ok}, floor((2p+3)^2/8)-1={bound(p)}, Delta-bound p*(d-1)-ish={(p+1)*(dmax-1)}")
    log(f"  Part B violations: {viol}")
    return viol

if __name__ == "__main__":
    out = open(sys.argv[1] if len(sys.argv) > 1 else "/dev/stdout", "w")
    def log(s): print(s); out.write(s + "\n"); out.flush()
    t = time.time(); v = partA(log) + partB(log)
    log(f"ALL CHECKS {'PASSED' if v == 0 else 'FAILED'} ({time.time()-t:.1f}s)")
