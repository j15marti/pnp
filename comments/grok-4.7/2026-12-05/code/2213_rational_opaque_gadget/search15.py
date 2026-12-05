import sys, numpy as np
from gadget_search import graphs, bipartition, qrank, gf2rank, opened_system, unit
def exact_rel(A, a, b, nv):
    X = ((np.arange(1 << nv)[:, None] >> np.arange(nv)[None, :]) & 1).astype(np.int64)
    Ax = np.array([r[:nv] for r in A], dtype=np.int64)
    S = X @ Ax.T
    y = 1 - S[:, b]
    ok = np.ones(len(X), bool)
    for c in range(len(A)):
        if c != b: ok &= (S[:, c] == 1)
    ok &= (y >= 0) & (y <= 1)
    return sorted(set(zip(X[ok, a].tolist(), y[ok].tolist()))), int(ok.sum())
n = int(sys.argv[1])
cands = hits = 0
for gi, g in enumerate(graphs(n)):
    P0, P1 = bipartition(g)
    for side, (V, C) in enumerate([(P0, P1), (P1, P0)]):
        vi = {v: i for i, v in enumerate(V)}; ci = {c: i for i, c in enumerate(C)}
        M = [[0] * len(V) for _ in C]
        for c in C:
            for v in g[c]: M[ci[c]][vi[v]] = 1
        rk = qrank(M)
        if rk == len(V): continue  # nonsingular: never opaque
        for c in C:
            for v in g[c]:
                a, b = vi[v], ci[c]; nv = len(V); k = nv + 1
                A = opened_system(M, a, b)
                rq = qrank(A)
                if qrank(A + [unit(k, a), unit(k, nv)]) - rq < 2: continue
                cands += 1
                rel, cnt = exact_rel(A, a, b, nv)
                f2 = gf2rank(A + [unit(k, a), unit(k, nv)]) - gf2rank(A)
                print(f'cand g{gi} s{side} e({a},{b}) Qnull={nv-rk} rel={rel} nsol={cnt} F2dim={f2}', flush=True)
                if rel == [(0, 0), (1, 1)] and f2 == 2: hits += 1; print('  HIT')
print('n', n, 'Q-opaque candidates', cands, 'full hits', hits)
