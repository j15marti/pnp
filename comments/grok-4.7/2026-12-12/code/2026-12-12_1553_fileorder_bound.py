#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 15:53 KST.
Checks the file-order bound
    vs(L_pi(Gamma)) <= 1 + max_i |X_{i-1} u X_i| <= 3*vs_pi(C*) + 1   and  <= n + 1
for the earlier-endpoint layout L_pi of Gamma_pi (K_i, then every Y_{x,t} with i_t = i).
Definitions follow the 11:10-15:00 logs: Gamma_pi has K_i, Y_{x,t} (0<=t<=d_x-2), edges
K_iK_{i+1}, Y_{x,t}K_{i_t}, Y_{x,t}K_{i_{t+1}}, Y_{x,t}Y_{x,t+1}; C*_pi has K_iK_{i+1}, K_{i_t}K_{i_{t+1}}.
Pure Python 3, no dependencies.
"""
import random, sys
from collections import defaultdict

def occ_lists(F):
    L = defaultdict(list)
    for i, cl in enumerate(F):
        assert len(set(cl)) == len(cl) == 3, "proper 3-CNF"
        for x in cl:
            L[x].append(i)
    return L

def build(F):
    m = len(F); L = occ_lists(F)
    adjG = defaultdict(set); adjC = defaultdict(set)
    def e(a, b, adj): adj[a].add(b); adj[b].add(a)
    for i in range(m):
        adjG[('K', i)]; adjC[('K', i)]
        if i + 1 < m:
            e(('K', i), ('K', i + 1), adjG); e(('K', i), ('K', i + 1), adjC)
    for x, l in L.items():
        for t in range(len(l) - 1):
            y = ('Y', x, t)
            e(y, ('K', l[t]), adjG); e(y, ('K', l[t + 1]), adjG)
            if t + 1 < len(l) - 1:
                e(y, ('Y', x, t + 1), adjG)
            e(('K', l[t]), ('K', l[t + 1]), adjC)
    return adjG, adjC, L

def vsep(order, adj):
    """vertex separation of a linear layout: max over prefixes of #prefix vertices with a neighbour outside."""
    pos = {v: p for p, v in enumerate(order)}
    assert len(pos) == len(adj) and set(pos) == set(adj)
    # vertex v is active for prefixes ending at positions pos[v] .. last(v)-1, last(v)=max pos of neighbours
    m = len(order); diff = [0] * (m + 1)
    for v in order:
        lv = max([pos[u] for u in adj[v]] + [pos[v]])
        if lv > pos[v]:
            diff[pos[v]] += 1; diff[lv] -= 1
    best = cur = 0
    for p in range(m):
        cur += diff[p]; best = max(best, cur)
    return best

def layout_gamma(F, L):
    block = defaultdict(list)
    for x, l in L.items():
        for t in range(len(l) - 1):
            block[l[t]].append(('Y', x, t))
    order = []
    for i in range(len(F)):
        order.append(('K', i)); order.extend(sorted(block[i], key=str))
    return order

def X_sets(F, L):
    m = len(F); first = {x: l[0] for x, l in L.items()}; last = {x: l[-1] for x, l in L.items()}
    return [set(x for x in L if first[x] <= i < last[x]) for i in range(m)]

def check(F, name):
    adjG, adjC, L = build(F)
    m = len(F); n = len(L)
    vsG = vsep(layout_gamma(F, L), adjG)
    vsC = vsep([('K', i) for i in range(m)], adjC)
    X = X_sets(F, L)
    U = max(len((X[i - 1] if i > 0 else set()) | X[i]) for i in range(m))
    ok = vsG <= 1 + U <= 3 * vsC + 1 and vsG <= n + 1
    return dict(name=name, m=m, n=n, V=len(adjG), vsG=vsG, U1=1 + U, maxX=max(len(s) for s in X),
                vsC=vsC, bound3=3 * vsC + 1, ok=ok)

def torus(k, Lc):
    F = []
    for c in range(Lc):
        for r in range(k):
            F.append((('h', r), ('d', (r - c) % k), ('e', (r + c) % k)))
    return F

def rand_cnf(n, m, rng, local=None):
    F = []
    for i in range(m):
        if local:  # variables drawn from a sliding window -> small file-order separation
            lo = max(0, min(n - local, int(i * (n - local) / max(1, m - 1))))
            F.append(tuple(rng.sample(range(lo, lo + local), 3)))
        else:
            F.append(tuple(rng.sample(range(n), 3)))
    return F

if __name__ == '__main__':
    rng = random.Random(20261212)
    rows = []
    for k in range(3, 21):
        rows.append(check(torus(k, 6 * k + 1), f"T_{{{k},{6*k+1}}}"))
    for trial in range(400):
        n = rng.randint(4, 40); m = rng.randint(2, 120)
        loc = rng.choice([None, 4, 6, 10]) if n >= 10 else None
        rows.append(check(rand_cnf(n, m, rng, loc), f"rand{trial}(n={n},m={m},w={loc})"))
    bad = [r for r in rows if not r['ok']]
    print("name m n |V(Gamma)| vs(L_pi Gamma) 1+max|X_{i-1}uX_i| max|X_i| vs_pi(C*) 3vs_pi(C*)+1 ok")
    for r in rows[:18] + rows[18:40]:
        print(r['name'], r['m'], r['n'], r['V'], r['vsG'], r['U1'], r['maxX'], r['vsC'], r['bound3'], r['ok'])
    print(f"... total instances: {len(rows)}; violations: {len(bad)}")
    tor = rows[:18]
    print("torus: vs(L_pi Gamma) == 3k+1 for all k=3..20:", all(r['vsG'] == 3 * k + 1 for r, k in zip(tor, range(3, 21))))
    eq = sum(1 for r in rows if r['vsG'] == r['U1'])
    print(f"instances with vs(L_pi Gamma) == 1+max|X_(i-1) u X_i|: {eq}/{len(rows)}")
    ratio = max((r['vsG'] - 1) / r['vsC'] for r in rows if r['vsC'] > 0)
    print(f"max (vs(L_pi Gamma)-1)/vs_pi(C*) over all instances: {ratio:.4f} (theorem: <= 3)")
    sys.exit(1 if bad else 0)
