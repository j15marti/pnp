#!/usr/bin/env python3
"""Grok 4.7, 2026-12-12 04:58 KST.
Cut-equality family for STRICT-EB4-v1 (format of research/coordination/shared-eb-2026-11-27/compile.js).

Gadget j: two copies of K5 minus an edge (the same 'wire' block used by compile.js),
L_j on l0..l4 (edge l0-l1 removed), R_j on r0..r4 (edge r0-r1 removed),
plus cross edges (l0,r0) with sign u_j and (l1,r1) with sign v_j.  All vertices are E.
Edge-list order: n u-records, then 18n fixed internal records, then n v-records.
Checks:
  (1) every network is simple, 4-regular, every port used once (the compile.js validator);
  (2) satisfiable  <=>  u == v   (exhaustive for n<=3 by parity propagation; n=1 also by brute force);
  (3) the canonical JSON string is  prefix + alpha(u) + middle + beta(v) + suffix, where only the
      sign characters vary, at fixed offsets (left offsets all < start of middle < all right offsets);
  (4) the middle fraction |middle|/N for growing n (N = string length in characters).
"""
import itertools, json, sys
from collections import deque

def build(u, v):
    n = len(u); assert len(v) == n
    types, used = [], []
    def V():
        types.append("E"); used.append(0); return len(types) - 1
    def P(x):
        assert used[x] < 4; p = 4 * x + used[x]; used[x] += 1; return p
    gad = []
    for j in range(n):
        L = [V() for _ in range(5)]; R = [V() for _ in range(5)]
        gad.append((L, R))
    internal = []
    for (L, R) in gad:
        for B in (L, R):
            for a in range(5):
                for b in range(a + 1, 5):
                    if (a, b) != (0, 1):
                        internal.append([P(B[a]), P(B[b]), 0])
    left = [[P(L[0]), P(R[0]), u[j]] for j, (L, R) in enumerate(gad)]
    right = [[P(L[1]), P(R[1]), v[j]] for j, (L, R) in enumerate(gad)]
    edges = left + internal + right
    return {"format": "STRICT-EB4-v1", "types": types, "edges": edges}

def validate(net):  # mirrors compile.js simplicity / degree check
    seen, ports = set(), set()
    for a, b, s in net["edges"]:
        x, y = a // 4, b // 4
        key = (min(x, y), max(x, y))
        if x == y or key in seen or a in ports or b in ports or s not in (0, 1):
            return False
        seen.add(key); ports.add(a); ports.add(b)
    return len(ports) == 4 * len(net["types"])

def sat_pure_E(net):
    nv = len(net["types"]); adj = [[] for _ in range(nv)]
    for a, b, s in net["edges"]:
        adj[a // 4].append((b // 4, s)); adj[b // 4].append((a // 4, s))
    col = [-1] * nv
    for st in range(nv):
        if col[st] >= 0: continue
        col[st] = 0; q = deque([st])
        while q:
            x = q.popleft()
            for y, s in adj[x]:
                if col[y] < 0: col[y] = col[x] ^ s; q.append(y)
                elif col[y] != col[x] ^ s: return False
    return True

def sat_brute(net):  # E vertex: all four port bits equal -> one bit per vertex
    nv = len(net["types"])
    for m in range(1 << nv):
        if all(((m >> (a // 4)) & 1) ^ ((m >> (b // 4)) & 1) == s for a, b, s in net["edges"]):
            return True
    return False

def enc(net):  # JS JSON.stringify(network) + "\n"
    return json.dumps(net, separators=(",", ":")) + "\n"

def bond_check():
    net = build([0], [0]); nv = len(net["types"])
    cross = {tuple(net["edges"][0][:2]), tuple(net["edges"][-1][:2])}
    adj = [[] for _ in range(nv)]
    for a, b, s in net["edges"]:
        if (a, b) in cross: continue
        adj[a // 4].append(b // 4); adj[b // 4].append(a // 4)
    comp = [-1] * nv; c = 0
    for st in range(nv):
        if comp[st] >= 0: continue
        comp[st] = c; q = [st]
        while q:
            x = q.pop()
            for y in adj[x]:
                if comp[y] < 0: comp[y] = c; q.append(y)
        c += 1
    return c

out = []
out.append("bond check: components of gadget minus its two cross edges = %d (expect 2)" % bond_check())
# (1)+(2)
for n in (1, 2, 3):
    total = bad = 0
    for u in itertools.product((0, 1), repeat=n):
        for v in itertools.product((0, 1), repeat=n):
            net = build(list(u), list(v)); total += 1
            ok = validate(net); s = sat_pure_E(net)
            if n == 1: assert s == sat_brute(net)
            if not ok or s != (u == v): bad += 1
    out.append("n=%d: %d (u,v) pairs, valid STRICT-EB4-v1 + [sat <=> u==v] failures: %d" % (n, total, bad))
# (3) fixed-offset decomposition, (4) middle fraction
for n in (1, 2, 4, 8, 16, 64, 256, 1024, 4096):
    z = [0] * n
    base = enc(build(z, z)); N = len(base)
    offs_u, offs_v = [], []
    for j in range(n):
        e = [0] * n; e[j] = 1
        su = enc(build(e, z)); sv = enc(build(z, e))
        assert len(su) == N and len(sv) == N
        du = [i for i in range(N) if su[i] != base[i]]; dv = [i for i in range(N) if sv[i] != base[i]]
        assert len(du) == 1 and len(dv) == 1
        offs_u.append(du[0]); offs_v.append(dv[0])
        if n > 64 and j >= 3: break  # spot-check offsets for large n; structure is identical
    # middle = substring strictly between the last u-record and the first v-record
    net = build(z, z); n_int = 18 * n
    s_left = json.dumps(net["edges"][:n], separators=(",", ":"))
    s_mid = json.dumps(net["edges"][n:n + n_int], separators=(",", ":"))
    mid = len(s_mid) - 2  # drop brackets
    out.append("n=%5d  N=%8d chars  max u-offset=%8d  min v-offset=%8d  |middle|=%8d  |middle|/N=%.4f  N/(n*log2(n+1))=%.2f"
               % (n, N, max(offs_u), min(offs_v), mid, mid / N, N / (n * max(1.0, __import__('math').log2(n + 1)))))
    assert max(offs_u) < base.index(s_mid[1:-1]) and min(offs_v) > base.index(s_mid[1:-1]) + mid
print("\n".join(out))
