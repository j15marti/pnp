#!/usr/bin/env python3
"""PEEL-DP check (Grok 4.7, 2026-12-05 KST).
Moore-Robson style instances: bipartite cubic multigraph, variable vertices = EQ3,
clause vertices = EXACT1, each edge a Boolean wire.  We (1) peel inclusion-minimal
nontrivial shores with boundary <= 3 (no 3-edge-connectivity assumed), (2) run the
bottom-up laminar DP with exact COUNT tables, (3) compare with brute force #SAT,
(4) check the mod-3 forced/equal values on every original 2-edge cut.
"""
import itertools, random, sys
from collections import defaultdict

def cubic_bipartite(nv, rng):
    """random bipartite cubic multigraph on nv var + nv clause vertices (config model)."""
    while True:
        stubs = [c for c in range(nv) for _ in range(3)]
        rng.shuffle(stubs)
        edges = [(i // 3, stubs[i]) for i in range(3 * nv)]   # (var, clause) local ids
        if connected_local(nv, edges):
            return edges

def connected_local(nv, edges):
    adj = defaultdict(set)
    for v, c in edges:
        adj[('v', v)].add(('c', c)); adj[('c', c)].add(('v', v))
    start = ('v', 0); seen = {start}; st = [start]
    while st:
        x = st.pop()
        for y in adj[x]:
            if y not in seen: seen.add(y); st.append(y)
    return len(seen) == 2 * nv

def build_instance(kind, rng):
    """returns (types, edges) with types[i] in {'v','c'}, edges list of (var_id, clause_id)."""
    types, edges = [], []
    def add_block(nv):
        loc = cubic_bipartite(nv, rng)
        base = len(types)
        types.extend(['v'] * nv + ['c'] * nv)
        return [(base + v, base + nv + c) for v, c in loc]
    if kind == 'random':
        edges = add_block(rng.choice([2, 3, 4, 5, 6, 7, 8]))
    elif kind == 'necklace':     # blocks minus one edge, glued cyclically: many 2-edge cuts
        k = rng.choice([2, 3, 4]); dang = []
        for _ in range(k):
            be = add_block(rng.choice([2, 3]))
            v, c = be.pop(rng.randrange(len(be)))
            edges.extend(be); dang.append((v, c))
        for i in range(k):
            edges.append((dang[i][0], dang[(i + 1) % k][1]))
    elif kind == 'mixed':        # necklace whose pieces may be 3-sum glued pairs; plus one 3-cut join
        k = rng.choice([2, 3]); dang = []
        for _ in range(k):
            be = add_block(rng.choice([2, 3]))
            if rng.random() < 0.6:
                # 3-sum: delete var x of this block and clause y of a new block, join stubs
                be2 = add_block(rng.choice([2, 3]))
                x = be[0][0]; y = be2[0][1]
                cs = [c for v, c in be if v == x]; vs = [v for v, c in be2 if c == y]
                be = [e for e in be if e[0] != x] + [e for e in be2 if e[1] != y]
                be += list(zip(vs, cs))
                types[x] = 'dead'; types[y] = 'dead'
            v, c = be.pop(rng.randrange(len(be)))
            edges.extend(be); dang.append((v, c))
        for i in range(k):
            edges.append((dang[i][0], dang[(i + 1) % k][1]))
    # relabel removing dead vertices
    alive = [i for i, t in enumerate(types) if t != 'dead']
    ren = {o: n for n, o in enumerate(alive)}
    return [types[o] for o in alive], [(ren[a], ren[b]) for a, b in edges]

def brute_count(types, edges):
    V = len(types); vars_ = [i for i in range(V) if types[i] == 'v']
    inc = defaultdict(list)
    for a, b in edges: inc[b].append(a)
    clauses = [i for i in range(V) if types[i] == 'c']
    sols = []
    for bits in itertools.product((0, 1), repeat=len(vars_)):
        val = dict(zip(vars_, bits))
        if all(sum(val[a] for a in inc[c]) == 1 for c in clauses):
            sols.append(val)
    return sols

def components(nodes, edges_cur, removed):
    adj = defaultdict(list)
    for idx, (x, y) in edges_cur.items():
        if idx in removed: continue
        adj[x].append(y); adj[y].append(x)
    seen = set(); comps = []
    for s in nodes:
        if s in seen: continue
        comp = {s}; st = [s]; seen.add(s)
        while st:
            x = st.pop()
            for y in adj[x]:
                if y not in seen: seen.add(y); comp.add(y); st.append(y)
        comps.append(comp)
    return comps

def peel_dp(types, edges, root=0):
    V = len(types)
    owner = list(range(V))            # original vertex -> current super id
    members = {i: [('o', i)] for i in range(V)}   # super -> list of members
    table = {}                         # super -> (boundary edge tuple, {tuple: count})
    nxt = V; atoms = []; shores = []
    def cur_edges():
        return {i: (owner[a], owner[b]) for i, (a, b) in enumerate(edges) if owner[a] != owner[b]}
    def boundary(U, ec):
        return sorted(i for i, (x, y) in ec.items() if (x in U) != (y in U))
    while True:
        ec = cur_edges(); nodes = sorted(set(owner)); rs = owner[root]
        best = None
        eids = sorted(ec)
        for r in (1, 2, 3):
            for rem in itertools.combinations(eids, r):
                for comp in components(nodes, ec, set(rem)):
                    if rs in comp or len(comp) < 2: continue
                    if len(boundary(comp, ec)) > 3: continue
                    if best is None or len(comp) < len(best): best = comp
        U = best if best is not None else set(nodes)   # final: root atom
        bnd = boundary(U, ec) if best is not None else []
        # enumerate atom
        orig_vars = [s for s in U if s < V and members[s] == [('o', s)] and types[s] == 'v']
        orig_cls = [s for s in U if s < V and members[s] == [('o', s)] and types[s] == 'c']
        kids = [s for s in U if s in table]
        inc_edges = sorted(i for i, (x, y) in ec.items() if x in U or y in U)
        def fixed_by(i):
            a, b = edges[i]
            if owner[a] in orig_vars: return owner[a]
            return None
        free = [i for i in inc_edges if fixed_by(i) is None]
        nfree = len(orig_vars) + len(free); atoms.append((len(U), len(bnd), nfree))
        tab = defaultdict(int)
        clause_inc = defaultdict(list)
        for i in inc_edges:
            a, b = edges[i]
            if owner[b] in orig_cls: clause_inc[owner[b]].append(i)
        for bits in itertools.product((0, 1), repeat=nfree):
            vb = dict(zip(orig_vars, bits[:len(orig_vars)]))
            w = dict(zip(free, bits[len(orig_vars):]))
            def val(i):
                f = fixed_by(i)
                return vb[f] if f is not None else w[i]
            if any(sum(val(i) for i in clause_inc[c]) != 1 for c in orig_cls): continue
            cnt = 1
            for k in kids:
                kb, kt = table[k]
                cnt *= kt.get(tuple(val(i) for i in kb), 0)
                if cnt == 0: break
            if cnt: tab[tuple(val(i) for i in bnd)] += cnt
        if best is None:
            return tab.get((), 0), atoms, shores
        sid = nxt; nxt += 1
        members[sid] = [('s', s) for s in U]
        table[sid] = (tuple(bnd), dict(tab))
        shores.append(frozenset(o for o in range(V) if owner[o] in U))
        for o in range(V):
            if owner[o] in U: owner[o] = sid

def two_cut_check(types, edges, sols):
    """mod-3 prediction on every 2-edge cut of the ORIGINAL graph."""
    V = len(types); ok = 0; n2 = 0
    nodes = list(range(V)); ec = {i: e for i, e in enumerate(edges)}
    for rem in itertools.combinations(range(len(edges)), 2):
        comps = components(nodes, ec, set(rem))
        if len(comps) != 2: continue
        U = comps[0] if 0 not in comps[0] else comps[1]
        bnd = [i for i in rem if (edges[i][0] in U) != (edges[i][1] in U)]
        if len(bnd) != 2: continue
        n2 += 1
        e_in = [i for i in bnd if edges[i][0] in U]     # var endpoint inside (orientation a)
        f_in = [i for i in bnd if edges[i][1] in U]     # clause endpoint inside (orientation b)
        assert len(e_in) == 1 and len(f_in) == 1, 'a=b=1 violated'
        c = sum(1 for x in U if types[x] == 'c') % 3
        pred = {0: {(0, 0), (1, 1)}, 1: {(0, 1)}, 2: {(1, 0)}}[c]
        seen = {(s[edges[e_in[0]][0]], s[edges[f_in[0]][0]]) for s in sols}
        assert seen <= pred, (seen, pred, c)
        ok += 1
    return n2, ok

def three_edge_connected(types, edges):
    V = len(types); ec = {i: e for i, e in enumerate(edges)}
    for r in (1, 2):
        for rem in itertools.combinations(range(len(edges)), r):
            if len(components(list(range(V)), ec, set(rem))) > 1: return False
    return True

def abi_family(types, edges, root=0):
    """all root-free shores U, |U|>=2, |delta U|=3 (by triple removal)."""
    V = len(types); ec = {i: e for i, e in enumerate(edges)}; fam = set()
    for rem in itertools.combinations(range(len(edges)), 3):
        for comp in components(list(range(V)), ec, set(rem)):
            if root in comp or len(comp) < 2: continue
            if sum(1 for i, (a, b) in ec.items() if (a in comp) != (b in comp)) == 3:
                fam.add(frozenset(comp))
    return fam

def main(trials=300, seed=20261205):
    rng = random.Random(seed)
    stats = defaultdict(int); maxfree = 0; maxatom = 0
    for t in range(trials):
        kind = ['random', 'necklace', 'mixed'][t % 3]
        while True:   # bias toward the necessary condition #clauses = 0 mod 3
            types, edges = build_instance(kind, rng)
            if t % 2 == 1 or sum(1 for x in types if x == 'c') % 3 == 0: break
        nv = sum(1 for x in types if x == 'v')
        if nv > 16: continue
        sols = brute_count(types, edges)
        cnt, atoms, shores = peel_dp(types, edges, root=0)
        if three_edge_connected(types, edges):
            stats['3ec_instances'] += 1
            full = abi_family(types, edges)
            assert full == set(shores), 'peeling != ABI laminar family'
            stats['3ec_family_equal'] += 1; stats['3ec_shores'] += len(full)
        assert cnt == len(sols), (kind, cnt, len(sols))
        n2, ok = two_cut_check(types, edges, sols)
        stats['instances'] += 1; stats['inst_' + kind] += 1
        stats['sat'] += cnt > 0; stats['models_total'] += cnt
        stats['two_cuts_checked'] += n2; stats['with_2cut'] += n2 > 0
        stats['atoms'] += len(atoms)
        stats['atoms_bnd2'] += sum(1 for a in atoms if a[1] == 2)
        stats['atoms_bnd3'] += sum(1 for a in atoms if a[1] == 3)
        maxfree = max(maxfree, max(a[2] for a in atoms))
        maxatom = max(maxatom, max(a[0] for a in atoms))
    stats['max_atom_members'] = maxatom; stats['max_free_bits'] = maxfree
    stats['discrepancies'] = 0
    for k in sorted(stats): print(f'{k}: {stats[k]}')

if __name__ == '__main__':
    main(int(sys.argv[1]) if len(sys.argv) > 1 else 300)
