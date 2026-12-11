#!/usr/bin/env python3
# Grok 4.7, 2026-12-12 05:45 KST. Independent checks for the UNSAT-diagonal one-tape fooling family
# x(u,v) in STRICT-EB4-v1 produced by eb4_ineq_family.js (which calls the pinned compile.js verbatim).
# Checks: (i) validator (simple, 4-regular, every port once, signs in {0,1});
# (ii) SAT(x(u,v)) <=> u != v by a SAT solver on a direct port-bit encoding of the EB4 semantics;
# (iii) only sign characters vary, at fixed offsets, u-offsets < muStart <= muEnd < v-offsets;
# (iv) splice identity prefix_b(x(u,u)) + suffix_b(x(u',u')) == x(u,u') at boundaries b in mu;
# (v) |mu|/N and growth N = Theta(n log n).
import json, subprocess, random, itertools, math, sys
from pysat.solvers import Minisat22

def gen(tasks):
    out = subprocess.run(["node", "2026-12-12_0545_eb4_ineq_family.js"], input=json.dumps({"tasks": tasks}),
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)

def validate(net):
    t, E = net["types"], net["edges"]
    assert net["format"] == "STRICT-EB4-v1" and all(x in ("E", "B") for x in t)
    seen, ports = set(), set()
    for a, b, s in E:
        u, v = a // 4, b // 4
        k = (min(u, v), max(u, v))
        assert u != v and k not in seen and a not in ports and b not in ports and s in (0, 1)
        seen.add(k); ports.add(a); ports.add(b)
    assert ports == set(range(4 * len(t)))

def eb4_sat(net):
    t, E = net["types"], net["edges"]
    var = lambda p: p + 1
    S = Minisat22()
    for x, ty in enumerate(t):
        P = [var(4 * x + k) for k in range(4)]
        if ty == "E":
            for k in range(1, 4):
                S.add_clause([-P[0], P[k]]); S.add_clause([P[0], -P[k]])
        else:  # exactly two of four
            for tri in itertools.combinations(P, 3):
                S.add_clause([-q for q in tri]); S.add_clause(list(tri))
    for a, b, s in E:
        A, B = var(a), var(b)
        if s == 0: S.add_clause([-A, B]); S.add_clause([A, -B])
        else:      S.add_clause([A, B]);  S.add_clause([-A, -B])
    r = S.solve(); S.delete(); return r

def bits(n, k): return format(k, "0%db" % n)
log = []
def P(*a):
    s = " ".join(str(x) for x in a); print(s); log.append(s)

random.seed(20261212)
P("== (i)+(ii) exhaustive: all 4^n pairs for n<=4; random pairs + diagonals for 5<=n<=10 ==")
fails = 0; total = 0
for n in range(1, 11):
    if n <= 4:
        tasks = [[n, bits(n, a), bits(n, b)] for a in range(2**n) for b in range(2**n)]
    else:
        tasks = []
        for _ in range(12):
            a = bits(n, random.randrange(2**n)); tasks.append([n, a, a])
            b = list(a); j = random.randrange(n); b[j] = "1" if b[j] == "0" else "0"
            tasks.append([n, a, "".join(b)])  # Hamming distance 1 (hardest SAT case)
            tasks.append([n, a, bits(n, random.randrange(2**n))])
    res = gen(tasks)
    nf = 0
    for r in res:
        net = json.loads(r["x"]); validate(net)
        sat = eb4_sat(net); want = r["u"] != r["v"]
        if sat != want: nf += 1
    fails += nf; total += len(res)
    r0 = res[0]
    P(f"n={n}: instances={len(res)} failures={nf} N={len(r0['x'])} V={r0['V']} B-vertices={r0['nB']} "
      f"records U/M/W={r0['nU']}/{r0['nM']}/{r0['nW']}")
P(f"TOTAL instances={total} failures={fails}")

P("== (iii)+(iv) fixed offsets, separation and splice identity ==")
for n in [1, 2, 3, 5, 8, 16]:
    pairs = [(bits(n, random.randrange(2**n)), bits(n, random.randrange(2**n))) for _ in range(4)]
    tasks = []
    for a, b in pairs: tasks += [[n, a, a], [n, b, b], [n, a, b]]
    res = gen(tasks)
    ok = True
    for i in range(0, len(res), 3):
        xa, xb, xab = res[i], res[i+1], res[i+2]
        L = {len(r["x"]) for r in (xa, xb, xab)}
        ok &= len(L) == 1 and xa["offU"] == xb["offU"] == xab["offU"] and xa["offV"] == xab["offV"]
        diff = [k for k in range(len(xa["x"])) if xa["x"][k] != xb["x"][k]]
        ok &= set(diff) <= set(xa["offU"]) | set(xa["offV"])
        ok &= max(xa["offU"]) < xa["muStart"] and xa["muEnd"] < min(xa["offV"])
        for bnd in random.sample(range(xa["muStart"], xa["muEnd"] + 1), 20) + [xa["muStart"], xa["muEnd"]]:
            ok &= xa["x"][:bnd] + xb["x"][bnd:] == xab["x"]
    P(f"n={n}: offsets fixed, only signs vary, separation, splice identity: {ok}")
    assert ok

P("== (v) |mu|/N and N/(n log2 n) ==")
for n in [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048]:
    r = gen([[n, "0" * n, "0" * n]])[0]
    N = len(r["x"]); mu = r["muEnd"] - r["muStart"]
    P(f"n={n}: N={N} |mu|={mu} |mu|/N={mu/N:.4f} V={r['V']} B={r['nB']} "
      f"varying records={r['nU']+r['nW']} N/(n*log2(n+1))={N/(n*math.log2(n+1)):.1f}")
open("2026-12-12_0545_eb4_ineq_check_output.txt", "w").write("\n".join(log) + "\n")
