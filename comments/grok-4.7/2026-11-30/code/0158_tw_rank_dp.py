#!/usr/bin/env python3
"""Grok 4.7 hourly work 2026-11-30 01:58 KST (j15marti/pnp).

FPT-in-(effective rank r + treewidth) exact support DP for explicit 2-CNF + XOR
(AFF-SEED setting), plus a falsifier for the naive '2^r-state, one witness per
syndrome' search on conflict-free (implications-only) charts.

Pure Python, deterministic seeds. Everything is checked against brute force.
"""
import itertools, random, json, sys, time

# ---------------- instances ----------------
# literal: (var, sign) meaning x_var == sign ; clause = (lit1, lit2) ; unit = (lit, lit)
def rand_instance(rng, n, m_cl, m_x, conflict_free=False):
    cls = []
    for _ in range(m_cl):
        a, b = rng.sample(range(n), 2)
        if conflict_free:
            # implication a -> b in terms of x : (not a or b); baseline 0 feasible
            cls.append(((a, 0), (b, 1)))
        else:
            cls.append(((a, rng.randint(0, 1)), (b, rng.randint(0, 1))))
    H = [[rng.randint(0, 1) for _ in range(n)] for _ in range(m_x)]
    t = [rng.randint(0, 1) for _ in range(m_x)]
    return cls, H, t

def sat_clause(x, c):
    return any(x[v] == s for v, s in c)

def brute_support(n, cls, H):
    sup = {}
    for bits in itertools.product((0, 1), repeat=n):
        if all(sat_clause(bits, c) for c in cls):
            syn = tuple(sum(h[i] * bits[i] for i in range(n)) % 2 for h in H)
            sup.setdefault(syn, bits)
    return sup

# ---------------- 2-SAT baseline (own SCC code) ----------------
def two_sat(n, cls):
    # node 2v+s represents literal x_v == s
    N = 2 * n
    g = [[] for _ in range(N)]
    for (a, sa), (b, sb) in cls:
        # (la or lb): not la -> lb, not lb -> la
        g[2 * a + (1 - sa)].append(2 * b + sb)
        g[2 * b + (1 - sb)].append(2 * a + sa)
    comp = scc(N, g)
    x = [0] * n
    for v in range(n):
        if comp[2 * v] == comp[2 * v + 1]:
            return None
        # Tarjan numbers SCCs in reverse topological order: pick literal with smaller comp id
        x[v] = 1 if comp[2 * v + 1] < comp[2 * v] else 0
    return x

def scc(N, g):
    sys.setrecursionlimit(10000)
    idx = [0]; index = [-1] * N; low = [0] * N; on = [False] * N; st = []; comp = [-1] * N; c = [0]
    def strong(v):
        index[v] = low[v] = idx[0]; idx[0] += 1; st.append(v); on[v] = True
        for w in g[v]:
            if index[w] < 0:
                strong(w); low[v] = min(low[v], low[w])
            elif on[w]:
                low[v] = min(low[v], index[w])
        if low[v] == index[v]:
            while True:
                w = st.pop(); on[w] = False; comp[w] = c[0]
                if w == v: break
            c[0] += 1
    for v in range(N):
        if index[v] < 0: strong(v)
    return comp

# ---------------- AFF-SEED normal form ----------------
def normal_form(n, cls, H, x0=None):
    if x0 is None:
        x0 = two_sat(n, cls)
    if x0 is None:
        return None
    imp = [set() for _ in range(n)]; conf = set(); forb = set()
    for (a, sa), (b, sb) in cls:
        # in flip vars d = x xor x0: literal x_a==sa  <=>  d_a == sa xor x0[a]
        la, lb = sa ^ x0[a], sb ^ x0[b]
        if a == b:
            if la == lb == 0: forb.add(a)
            continue
        if la == 1 and lb == 1:
            raise AssertionError('baseline violates clause')
        if la == 0 and lb == 0:
            conf.add((min(a, b), max(a, b)))
        elif la == 0 and lb == 1:
            imp[a].add(b)          # d_a -> d_b
        else:
            imp[b].add(a)
    clo = []
    for v in range(n):
        seen = {v}; stk = [v]
        while stk:
            u = stk.pop()
            for w in imp[u]:
                if w not in seen: seen.add(w); stk.append(w)
        clo.append(frozenset(seen))
    def valid(S):
        if S & forb: return False
        return not any(a in S and b in S for a, b in conf)
    flex = [v for v in range(n) if valid(clo[v])]
    # SCC classes = equal closures
    cls_of = {}
    for v in flex:
        cls_of.setdefault(clo[v], []).append(v)
    nodes = list(cls_of.values())
    node_of = {}
    for i, vs in enumerate(nodes):
        for v in vs: node_of[v] = i
    m = len(H)
    lab = []
    for vs in nodes:
        lab.append(tuple(sum(H[r][v] for v in vs) % 2 for r in range(m)))
    # node graph: implication edges (condensation, both flexible) and conflicts
    E_imp = set(); E_conf = set()
    for a in flex:
        for b in imp[a]:
            if node_of[a] != node_of[b]:
                E_imp.add((node_of[a], node_of[b]))   # node a -> node b (b flexible since in closure)
    for a, b in conf:
        if a in node_of and b in node_of and node_of[a] != node_of[b]:
            E_conf.add((min(node_of[a], node_of[b]), max(node_of[a], node_of[b])))
    base = tuple(sum(H[r][v] * x0[v] for v in range(n)) % 2 for r in range(m))
    return dict(x0=x0, nodes=nodes, lab=lab, E_imp=E_imp, E_conf=E_conf, base=base)

def gf2_basis_coords(vecs):
    """Return (r, coord) where coord maps each vector (tuple) to an int in F_2^r w.r.t. a basis of span(vecs)."""
    basis = []  # list of (pivot_int, coord_bit) reduced
    ints = [int(''.join(map(str, v)), 2) if v else 0 for v in vecs]
    piv = {}  # pivot bit -> (vector int, coordinate mask)
    r = 0
    for x in ints:
        y = x; cm = 0
        while y:
            p = y.bit_length() - 1
            if p in piv:
                y ^= piv[p][0]; cm ^= piv[p][1]
            else:
                piv[p] = (y, cm ^ (1 << r)); r += 1; break
    def coord(v):
        y = int(''.join(map(str, v)), 2) if v else 0; cm = 0
        while y:
            p = y.bit_length() - 1
            if p not in piv: return None
            y ^= piv[p][0]; cm ^= piv[p][1]
        return cm
    return r, coord

# ---------------- bucket-elimination DP (tree-decomposition DP) ----------------
def xor_conv(A, B):
    """A,B: bitmask sets of elements of F_2^r (bit s set <=> s in set). Return {a^b}."""
    if A == 0 or B == 0: return 0
    if bin(A).count('1') > bin(B).count('1'): A, B = B, A
    out = 0; s = 0; a = A
    while a:
        if a & 1:
            # shift-by-xor: permute B's bits by s
            out |= xor_shift(B, s)
        a >>= 1; s += 1
    return out

_cache = {}
def xor_shift(B, s):
    out = 0; b = B; i = 0
    while b:
        if b & 1: out |= 1 << (i ^ s)
        b >>= 1; i += 1
    return out

class Factor:
    def __init__(self, scope, table):
        self.scope = tuple(scope); self.table = table  # dict assignment-tuple -> bitmask

def multiply(f, g):
    scope = tuple(sorted(set(f.scope) | set(g.scope)))
    tab = {}
    for asg in itertools.product((0, 1), repeat=len(scope)):
        d = dict(zip(scope, asg))
        a = f.table[tuple(d[v] for v in f.scope)]
        if not a: tab[asg] = 0; continue
        b = g.table[tuple(d[v] for v in g.scope)]
        tab[asg] = xor_conv(a, b)
    return Factor(scope, tab)

def sum_out(f, v):
    i = f.scope.index(v); scope = f.scope[:i] + f.scope[i + 1:]
    tab = {}
    for asg, val in f.table.items():
        k = asg[:i] + asg[i + 1:]
        tab[k] = tab.get(k, 0) | val
    return Factor(scope, tab)

def support_dp(nf, transitive_reduce=True):
    nodes, lab = nf['nodes'], nf['lab']
    f = len(nodes)
    r, coord = gf2_basis_coords(lab)
    c = [coord(l) for l in lab]
    E_imp = set(nf['E_imp'])
    if transitive_reduce:
        E_imp = transitive_reduction(f, E_imp)
    factors = []
    for v in range(f):
        factors.append(Factor((v,), {(0,): 1 << 0, (1,): 1 << c[v]}))
    for a, b in E_imp:  # a -> b : forbid a=1,b=0
        sc = tuple(sorted((a, b)))
        tab = {}
        for asg in itertools.product((0, 1), repeat=2):
            d = dict(zip(sc, asg))
            tab[asg] = 0 if (d[a] == 1 and d[b] == 0) else 1
        factors.append(Factor(sc, tab))
    for a, b in nf['E_conf']:
        factors.append(Factor((a, b), {(0, 0): 1, (0, 1): 1, (1, 0): 1, (1, 1): 0}))
    # min-degree elimination order on the interaction graph
    adj = {v: set() for v in range(f)}
    for a, b in list(E_imp) + list(nf['E_conf']):
        adj[a].add(b); adj[b].add(a)
    order = []; live = set(range(f)); width = 0
    adj2 = {v: set(adj[v]) for v in adj}
    while live:
        v = min(live, key=lambda u: (len(adj2[u]), u))
        width = max(width, len(adj2[v]))
        for a in adj2[v]:
            adj2[a] |= adj2[v] - {a}; adj2[a].discard(v)
        live.remove(v); order.append(v)
    pool = factors
    for v in order:
        inv = [g for g in pool if v in g.scope]; pool = [g for g in pool if v not in g.scope]
        prod = inv[0]
        for g in inv[1:]: prod = multiply(prod, g)
        pool.append(sum_out(prod, v))
    res = 1
    for g in pool: res = xor_conv(res, g.table[()])
    return r, coord, res, width

def transitive_reduction(f, E):
    succ = {v: set() for v in range(f)}
    for a, b in E: succ[a].add(b)
    reach = {}
    def R(v):
        if v in reach: return reach[v]
        s = set()
        for w in succ[v]:
            s.add(w); s |= R(w)
        reach[v] = s; return s
    for v in range(f): R(v)
    out = set()
    for a, b in E:
        if not any(b in reach[c] for c in succ[a] if c != b):
            out.add((a, b))
    return out

def decode_support(nf, r, coord, res, m):
    """Return set of syndromes (tuples) = base + span-combination for each element in res."""
    # rebuild vectors from coordinates: need basis vectors; recover by brute over labels
    lab = nf['lab']; basisvec = {}
    for l in lab:
        cm = coord(l)
        if cm is not None and bin(cm).count('1') == 1: basisvec[cm.bit_length() - 1] = l
    # if some basis coordinate never appears alone (coord system from elimination), solve generally
    vec_of = {}
    for l in lab: vec_of[coord(l)] = l
    # build all 2^r combos by closure under xor
    span = {0: tuple([0] * m)}
    frontier = [0]
    items = list(vec_of.items())
    while frontier:
        nxt = []
        for s in frontier:
            for cm, l in items:
                u = s ^ cm
                if u not in span:
                    span[u] = tuple((a + b) % 2 for a, b in zip(span[s], l)); nxt.append(u)
        frontier = nxt
    out = set()
    s = 0; x = res
    while x:
        if x & 1:
            out.add(tuple((a + b) % 2 for a, b in zip(nf['base'], span[s])))
        x >>= 1; s += 1
    return out

# ---------------- naive one-witness-per-syndrome search (conflict-free) ----------------
def naive_bfs(nf):
    """Keep ONE ideal per attained label-sum (first found, BFS), extend by addable nodes.
    Here 'ideal' = successor-closed set of flip nodes (d_a -> d_b)."""
    f = len(nf['nodes']); lab = nf['lab']
    succ = {v: set() for v in range(f)}
    for a, b in nf['E_imp']: succ[a].add(b)
    m = len(nf['base'])
    def add(S, v):  # v addable iff all successors already in S
        return succ[v] <= S
    start = frozenset(); seen = {tuple([0] * m): start}; q = [start]
    while q:
        S = q.pop(0); s = sum_lab(S, lab, m)
        for v in range(f):
            if v not in S and add(S, v):
                T = S | {v}; st = sum_lab(T, lab, m)
                if st not in seen: seen[st] = T; q.append(T)
    return {tuple((a + b) % 2 for a, b in zip(nf['base'], k)) for k in seen}

def naive_bfs_maxwit(nf):
    """Variant: per syndrome keep the LARGEST ideal seen so far (replace and re-expand)."""
    f = len(nf['nodes']); lab = nf['lab']
    succ = {v: set() for v in range(f)}
    for a, b in nf['E_imp']: succ[a].add(b)
    m = len(nf['base'])
    seen = {tuple([0] * m): frozenset()}; q = [frozenset()]
    while q:
        S = q.pop(0)
        if seen.get(sum_lab(S, lab, m)) != S: continue
        for v in range(f):
            if v not in S and succ[v] <= S:
                T = S | {v}; st = sum_lab(T, lab, m)
                if st not in seen or len(T) > len(seen[st]):
                    seen[st] = T; q.append(T)
    return {tuple((a + b) % 2 for a, b in zip(nf['base'], k)) for k in seen}

def sum_lab(S, lab, m):
    out = [0] * m
    for v in S:
        out = [(a + b) % 2 for a, b in zip(out, lab[v])]
    return tuple(out)

# ---------------- experiments ----------------
def main():
    rng = random.Random(20261130)
    stats = dict(trials=0, unsat_Q=0, dp_mismatch=0, max_r=0, max_width=0, supports=0,
                 conflict_free_trials=0, naive_incomplete=0, naive_maxwit_incomplete=0)
    first_cex = None; first_cex2 = None
    for trial in range(1500):
        cf = trial % 2 == 0
        n = rng.randint(3, 11)
        m_cl = rng.randint(1, 2 * n)
        m_x = rng.randint(1, 6)
        cls, H, t = rand_instance(rng, n, m_cl, m_x, conflict_free=cf)
        bs = brute_support(n, cls, H)
        stats['trials'] += 1
        nf = normal_form(n, cls, H, x0=[0]*n if cf else None)
        if nf is None:
            stats['unsat_Q'] += 1
            assert not bs
            continue
        r, coord, res, width = support_dp(nf)
        sup = decode_support(nf, r, coord, res, m_x)
        stats['max_r'] = max(stats['max_r'], r); stats['max_width'] = max(stats['max_width'], width)
        stats['supports'] += len(sup)
        if sup != set(bs.keys()):
            stats['dp_mismatch'] += 1
        if cf:
            assert not nf['E_conf']
            stats['conflict_free_trials'] += 1
            nv2 = naive_bfs_maxwit(nf)
            assert nv2 <= set(bs.keys())
            if nv2 != set(bs.keys()):
                stats['naive_maxwit_incomplete'] += 1
                if first_cex2 is None or (n, len(cls)) < (first_cex2['n'], len(first_cex2['clauses'])):
                    first_cex2 = dict(n=n, clauses=cls, H=H, true_support=sorted(bs.keys()),
                                      maxwit_support=sorted(nv2))
            nv = naive_bfs(nf)
            assert nv <= set(bs.keys())
            if nv != set(bs.keys()):
                stats['naive_incomplete'] += 1
                if first_cex is None or n < first_cex['n']:
                    first_cex = dict(n=n, clauses=cls, H=H, true_support=sorted(bs.keys()),
                                     naive_support=sorted(nv))
    print('== Part A: DP vs brute force ==')
    print(json.dumps(stats, indent=1))
    print('smallest naive counterexample found:', json.dumps(first_cex))
    print('smallest max-witness counterexample found:', json.dumps(first_cex2))

    # Part B: minimal falsifier of one-witness-per-syndrome search: chain x1 -> x0, label(x0)=0, label(x1)=e
    print('== Part B: two-element chain falsifier ==')
    cls = [((1, 0), (0, 1))]       # x1 -> x0
    H = [[0, 1]]
    bs = brute_support(2, cls, H); nf = normal_form(2, cls, H, x0=[0, 0])
    nv = naive_bfs(nf)
    r, coord, res, width = support_dp(nf)
    print('true support', sorted(bs)); print('naive support', sorted(nv))
    print('dp support', sorted(decode_support(nf, r, coord, res, 1)), 'r=', r, 'width=', width)

    # Part C: scaling on conflict-free forests (Hasse diagram a forest), r = 8
    print('== Part C: forest scaling (implications only), r<=8 ==')
    for n in (50, 100, 200, 400):
        rng2 = random.Random(n)
        cls = []
        for v in range(1, n):
            p = rng2.randrange(v)
            cls.append(((v, 0), (p, 1)))   # x_v -> x_parent (parent below child in the closure order)
        H = [[rng2.randint(0, 1) for _ in range(n)] for _ in range(8)]
        nf = normal_form(n, cls, H, x0=[0]*n)
        t0 = time.time(); r, coord, res, width = support_dp(nf); dt = time.time() - t0
        print(f'n={n} flexible_nodes={len(nf["nodes"])} r={r} width={width} |support|={bin(res).count("1")} time={dt:.2f}s')

if __name__ == '__main__':
    main()
