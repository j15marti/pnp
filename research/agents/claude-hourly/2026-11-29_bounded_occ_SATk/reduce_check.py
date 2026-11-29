# Bounded-occurrence version of Theorem R (variant A): MLD(H,s) -> exact-3 CNF F with
# every variable in <= B clauses, and sigma(F) = min{wt(e): He=s} (UNSAT iff infeasible).
# sigma(F) = min over satisfying x of #clauses with exactly two true literals.
import itertools, random, json, sys
def hard(cl, a, b, c, beta):
    # 4 clauses on (a,b,c) whose number of negated literals has parity 1^beta
    for neg in itertools.product((0,1), repeat=3):
        if sum(neg) % 2 == (1 ^ beta):
            cl.append(tuple((v, n) for v, n in zip((a, b, c), neg)))
def build(H, s):
    n = len(H[0]); cl = []; nv = [0]
    def new():
        nv[0] += 1; return nv[0] - 1
    g, a, b, c = new(), new(), new(), new()
    for t in ((g,a,b),(g,a,c),(g,b,c),(a,b,c)): hard(cl, *t, 0)
    chain = [g, a]                       # zero chain w_{j+1} = w_{j-1}+w_j
    def zero():
        w = new(); hard(cl, chain[-2], chain[-1], w, 0); chain.append(w); return w
    e = [new() for _ in range(n)]
    deg = [sum(H[r][i] for r in range(len(H))) for i in range(n)]
    copies = []
    for i in range(n):                    # equality chain of copies, one fresh zero each
        cs = [e[i]]
        for _ in range(max(deg[i]-1, 0)):
            y = new(); hard(cl, cs[-1], y, zero(), 0); cs.append(y)
        copies.append(cs)
    used = [0]*n
    for r, row in enumerate(H):
        xs = []
        for i in range(n):
            if row[i]: xs.append(copies[i][used[i]]); used[i] += 1
        while len(xs) < 3: xs.append(zero())
        cur = xs[0]
        for k in range(1, len(xs) - 1):   # chain of 3-variable equations
            if k == len(xs) - 2:
                hard(cl, cur, xs[k], xs[k+1], s[r])
            else:
                t = new(); hard(cl, cur, xs[k], t, 0); cur = t
    for i in range(n):                    # soft clause (e_i OR NOT w OR w')
        cl.append(((e[i],0),(zero(),1),(zero(),0)))
    return nv[0], cl
def sigma_dfs(nv, cl):
    # exact branch and bound over all 2^nv assignments (independent of the construction logic)
    by_last = [[] for _ in range(nv)]
    for C in cl: by_last[max(v for v,_ in C)].append(C)
    best = [None]; x = [0]*nv
    def rec(i, ev):
        if best[0] is not None and ev >= best[0]: return
        if i == nv: best[0] = ev; return
        for val in (0,1):
            x[i] = val; ok = True; add = 0
            for C in by_last[i]:
                t = sum(1 for v,n in C if x[v] ^ n)
                if t == 0: ok = False; break
                if t == 2: add += 1
            if ok: rec(i+1, ev+add)
    rec(0, 0); return best[0]
def mld(H, s):
    n = len(H[0]); best = None
    for e in itertools.product((0,1), repeat=n):
        if all(sum(h*v for h,v in zip(row,e)) % 2 == si for row,si in zip(H,s)):
            w = sum(e); best = w if best is None else min(best, w)
    return best
rng = random.Random(20261129); res = []; maxocc = 0; agree = 0
for trial in range(400):
    n = rng.randint(2, 6); m = rng.randint(1, 4)
    H = [[int(rng.random() < 0.5) for _ in range(n)] for _ in range(m)]
    H = [row if any(row) else [1]+[0]*(n-1) for row in H]
    s = [rng.randint(0,1) for _ in range(m)]
    nv, cl = build(H, s)
    assert all(len({v for v,_ in C}) == 3 for C in cl)
    occ = [0]*nv
    for C in cl:
        for v,_ in C: occ[v] += 1
    maxocc = max(maxocc, max(occ))
    a, b = mld(H, s), sigma_dfs(nv, cl)
    agree += (a == b); res.append([n, m, nv, len(cl), a, b])
print(json.dumps({"trials": 400, "agree": agree, "max_occurrence": maxocc,
                  "infeasible": sum(1 for r in res if r[4] is None),
                  "max_vars": max(r[2] for r in res)}))
json.dump(res, open("results.json","w"))
