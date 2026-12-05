#!/usr/bin/env python3
"""Grok 4.7 / j15marti/pnp, 2026-12-06 KST.
Hostile control for M49-ACQ (adaptive-cut quadratic, ACQ-3 OPEN 'input-dependent / arbitrary repeats').

f_G(x) = XOR_{ij in E} x_i x_j.  ACQ-2 proves Omega(eta n^2) state-CM for SEMANTIC READ-ONCE
evaluators on constant-degree expanders.  ACQ-3 notes the edge scan (each x_v read deg(v) times).
Here: an OBLIVIOUS program that reads every x_v exactly ceil(deg(v)/2) times with O(log n) writable
bits, via an Euler-trail decomposition of G + (virtual matching on odd-degree vertices).
For max degree <= 4 this is READ-TWICE.

The checker: builds the public trail listing (Hierholzer, implemented here), runs the streaming
evaluator with an instrumented read counter, compares with direct f_G on random / exhaustive x,
and reports read multiplicities, writable-state bits, and the spectral second eigenvalue of G.
"""
import random, math, itertools, sys
import networkx as nx
import numpy as np

def trail_listing(n, edges):
    """Public, input-independent program: list of trails (vertex sequences) such that the
    consecutive pairs of all trails are exactly the edges of G, each once; every vertex v occurs
    ceil(deg(v)/2) times in total, counting a closed circuit's start/end occurrence once."""
    deg = [0]*n
    for u, v in edges: deg[u] += 1; deg[v] += 1
    odd = [v for v in range(n) if deg[v] % 2]
    adj = [[] for _ in range(n)]          # entries (nbr, edge_id)
    real = []
    for eid, (u, v) in enumerate(edges):
        adj[u].append((v, eid)); adj[v].append((u, eid)); real.append(True)
    eid = len(edges)
    for k in range(0, len(odd), 2):       # virtual perfect matching on odd vertices
        u, v = odd[k], odd[k+1]
        adj[u].append((v, eid)); adj[v].append((u, eid)); real.append(False); eid += 1
    used = [False]*eid
    ptr = [0]*n
    trails = []
    for s in range(n):
        if ptr[s] >= len(adj[s]) and all(used[e] for _, e in adj[s]):
            continue
        # Hierholzer from s on its (now Eulerian) component, recording edge ids
        stack = [(s, None)]; circ = []
        while stack:
            v, e_in = stack[-1]
            while ptr[v] < len(adj[v]) and used[adj[v][ptr[v]][1]]:
                ptr[v] += 1
            if ptr[v] == len(adj[v]):
                circ.append((v, e_in)); stack.pop()
            else:
                w, e = adj[v][ptr[v]]; used[e] = True; stack.append((w, e))
        if len(circ) <= 1:
            continue
        circ.reverse()                    # circ[i] = (vertex, edge used to arrive), circ[0] edge None
        verts = [c[0] for c in circ]      # closed: verts[0] == verts[-1]
        eids = [c[1] for c in circ[1:]]   # eids[i] joins verts[i], verts[i+1]
        L = len(eids)
        virt = [i for i in range(L) if not real[eids[i]]]
        if not virt:
            trails.append(('closed', verts[:-1]))      # cyclic sequence; wrap edge closes it
        else:
            # rotate so that the circuit starts right after a virtual edge, then cut at virtual edges
            r = virt[0] + 1
            vseq = verts[:-1]; vseq = vseq[r % L:] + vseq[:r % L]
            eseq = eids[r % L:] + eids[:r % L]
            cur = [vseq[0]]
            for i in range(L):
                nxt = vseq[(i+1) % L]
                if real[eseq[i]]:
                    cur.append(nxt)
                else:
                    trails.append(('open', cur)); cur = [nxt]
            assert cur == [vseq[0]]       # last edge in rotated order is virtual
    return trails, deg

class Source:
    def __init__(self, x): self.x = x; self.reads = [0]*len(x)
    def read(self, v): self.reads[v] += 1; return self.x[v]

def stream_eval(trails, src, n):
    """Oblivious streaming evaluator.  Writable state: trail index, position index (both
    O(log n) bits), parity, prev, first: 3 bits.  Returns (value, max_writable_bits)."""
    parity = 0
    total_len = sum(len(t[1]) for t in trails)
    idx_bits = 2*max(1, math.ceil(math.log2(max(2, len(trails), total_len+1))))
    for kind, seq in trails:
        first = prev = src.read(seq[0])
        for v in seq[1:]:
            b = src.read(v); parity ^= (prev & b); prev = b
        if kind == 'closed':
            parity ^= (prev & first)     # wrap edge, uses stored first bit, no reread
    return parity, idx_bits + 3

def f_direct(edges, x):
    p = 0
    for u, v in edges: p ^= x[u] & x[v]
    return p

def check_graph(name, G, rng, trials, exhaustive=False):
    n = G.number_of_nodes(); edges = list(G.edges())
    trails, deg = trail_listing(n, edges)
    # structural check: consecutive pairs = E exactly once
    pairs = []
    for kind, seq in trails:
        pairs += [frozenset((seq[i], seq[i+1])) for i in range(len(seq)-1)]
        if kind == 'closed': pairs.append(frozenset((seq[-1], seq[0])))
    assert sorted(map(sorted, pairs)) == sorted(map(sorted, [frozenset(e) for e in edges])), name
    fails = 0; maxread_viol = 0; tested = 0; state_bits = 0
    xs = itertools.product([0, 1], repeat=n) if exhaustive else \
         ([rng.randint(0, 1) for _ in range(n)] for _ in range(trials))
    for x in xs:
        x = list(x); src = Source(x)
        val, sb = stream_eval(trails, src, n); state_bits = sb
        if val != f_direct(edges, x): fails += 1
        for v in range(n):
            if src.reads[v] != math.ceil(deg[v]/2): maxread_viol += 1
        tested += 1
        last_reads = src.reads
    A = nx.to_numpy_array(G); ev = sorted(np.linalg.eigvalsh(A), reverse=True)
    lam2 = max(abs(ev[1]), abs(ev[-1]))
    print(f"{name:28s} n={n:5d} m={len(edges):6d} maxdeg={max(deg)} trails={len(trails):4d} "
          f"inputs={tested:6d} fails={fails} read_mult_violations={maxread_viol} "
          f"max_reads={max(last_reads)} total_reads={sum(last_reads)} state_bits={state_bits} "
          f"lambda={lam2:.4f}")
    return fails + maxread_viol

def main():
    rng = random.Random(20261206)
    bad = 0
    print("== exhaustive over all x in {0,1}^n ==")
    for n, d, seed in [(8, 3, 1), (10, 3, 2), (12, 3, 3), (8, 4, 4), (10, 4, 5), (12, 4, 6),
                       (12, 5, 7), (14, 6, 8)]:
        G = nx.random_regular_graph(d, n, seed=seed)
        bad += check_graph(f"rr(d={d},n={n},s={seed})", G, rng, 0, exhaustive=True)
    G = nx.petersen_graph(); bad += check_graph("petersen", G, rng, 0, exhaustive=True)
    G = nx.complete_graph(5); bad += check_graph("K5", G, rng, 0, exhaustive=True)
    print("== random inputs, larger random regular graphs (expanders whp) ==")
    for n, d in [(200, 3), (1000, 3), (4000, 3), (200, 4), (1000, 4), (4000, 4),
                 (1000, 5), (1000, 6), (1000, 8)]:
        G = nx.random_regular_graph(d, n, seed=n*10+d)
        bad += check_graph(f"rr(d={d},n={n})", G, rng, 200)
    print("== random non-regular bounded-degree graphs ==")
    for k in range(20):
        n = rng.randint(6, 13); G = nx.gnp_random_graph(n, rng.uniform(0.2, 0.6), seed=1000+k)
        if G.number_of_edges() == 0: continue
        bad += check_graph(f"gnp(n={n},k={k})", G, rng, 0, exhaustive=True)
    print(f"TOTAL failures (value mismatches + read-multiplicity deviations): {bad}")
    print("Ramanujan reference 2*sqrt(d-1): d=3 ->", round(2*math.sqrt(2), 4),
          " d=4 ->", round(2*math.sqrt(3), 4))
    sys.exit(1 if bad else 0)

if __name__ == "__main__":
    main()
