#!/usr/bin/env python3
"""For unsigned strict structures (each variable in 4 clauses, 3 distinct vars/clause) that admit a W=0 signing,
enumerate ALL 2P2N signings with W=0 (backtracking on pair constraints C_uv=0) and test XOR consistency.
Structures come from annealing (pair_weight_xp.anneal_lowW). Also checks the self-orthogonality M^T M = 0 (mod 2)."""
import itertools, random, json, sys
from collections import defaultdict
from pair_weight_xp import anneal_lowW, xor_rows, gf2_solve, connected

def signings_w0(struct, n):
    occ = defaultdict(list)  # v -> list of (clause, pos)
    for c, tri in enumerate(struct):
        for p, v in enumerate(tri): occ[v].append((c, p))
    choices = {v: list(itertools.combinations(range(4), 2)) for v in range(n)}
    order = list(range(n))
    sign = {}  # (c,p) -> +-1
    partners = defaultdict(set)
    for tri in struct:
        for a, b in itertools.combinations(tri, 2): partners[a].add(b); partners[b].add(a)
    out = []
    def pairC(u, w):
        s = 0
        for c, tri in enumerate(struct):
            if u in tri and w in tri:
                s += sign[(c, tri.index(u))] * sign[(c, tri.index(w))]
        return s
    def rec(k):
        if k == n:
            out.append(dict(sign)); return
        v = order[k]
        for pos in choices[v]:
            for i, (c, p) in enumerate(occ[v]): sign[(c, p)] = 1 if i in pos else -1
            ok = all(pairC(v, u) == 0 for u in partners[v] if order.index(u) < k)
            if ok: rec(k + 1)
        for (c, p) in occ[v]: sign.pop((c, p), None)
    rec(0)
    return out

def main():
    rng = random.Random(424242)
    res = {'structures': 0, 'signings_total': 0, 'inconsistent_total': 0, 'per_n': {}, 'self_orthogonal_all': True}
    seen = set()
    for n in (6, 9, 12):
        st = {'structures': 0, 'signings': 0, 'inconsistent': 0, 'rank_deficit_over_selfdual': []}
        for t in range(40):
            cls = anneal_lowW(n, rng, target=0)
            if cls is None: continue
            struct = tuple(tuple(sorted(v for v, s in c)) for c in cls)
            key = tuple(sorted(struct))
            if key in seen: continue
            seen.add(key)
            sg = signings_w0([list(t_) for t_ in struct], n)
            st['structures'] += 1
            # GF(2) self-orthogonality and rank
            rows = [sum(1 << v for v in tri) for tri in struct]
            for u in range(n):
                for w in range(n):
                    if sum(1 for r in rows if (r >> u) & 1 and (r >> w) & 1) % 2: res['self_orthogonal_all'] = False
            # rank
            basis = []
            for r in rows:
                for b in basis: r = min(r, r ^ b)
                if r: basis.append(r)
            st['rank_deficit_over_selfdual'].append(len(rows) // 2 - len(basis))
            for s in sg:
                cl = [[(v, s[(c, p)]) for p, v in enumerate(tri)] for c, tri in enumerate(struct)]
                st['signings'] += 1
                if gf2_solve(xor_rows(cl), n) is None: st['inconsistent'] += 1
        res['per_n'][str(n)] = st
        res['structures'] += st['structures']; res['signings_total'] += st['signings']; res['inconsistent_total'] += st['inconsistent']
        print(n, st['structures'], st['signings'], st['inconsistent'], flush=True)
    json.dump(res, open('exhaust_signs_w0_results.json', 'w'), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != 'per_n'}))
main()
