#!/usr/bin/env python3
"""Grok 4.7, 2026-11-30 04:01 KST.  Tightness of the RLB-017 retention/read bound
(query-last parity model) by linear sketches = covering codes.

Parts
 A. Greedy linear covering codes (Lemma G): for n<=18 and every q, build a linear
    sketch H (s = dim of rowspace) such that every mask y is within Hamming
    distance q of rowspace(H); verify the covering radius exactly by BFS and compare
    s with the RLB-017 floor  n - log2 D(n,q)  and the Lemma G ceiling
    ceil(n - log2 D(n,q) + log2(n ln 2)).
 B. Exact optimal LINEAR sketch size for n<=7 (all subspaces enumerated).
 C. Exact optimal NONLINEAR (arbitrary partition, adaptive decoder, free compute)
    sketch size for n<=4: min number of fibers S partitioning F2^n such that every
    parity x.y has an adaptive decision tree of depth <=q on S (C helper).
 D. Block (direct-sum) construction with table decoding: rate vs 1-H2(a).
 E. Tail check: for the produced codes, Pr_y[Q<=j] = |C+B(j)|/2^n <= 2^(s-n) D(n,j).
Deterministic (seeded).  No SAT-hardness, no native transfer.
"""
import itertools, math, random, subprocess, sys, json, os
import numpy as np

def D(n, q):
    return sum(math.comb(n, j) for j in range(q + 1))

def ball_masks(n, q):
    out = []
    for j in range(q + 1):
        for c in itertools.combinations(range(n), j):
            m = 0
            for i in c: m |= 1 << i
            out.append(m)
    return out

def span(gens):
    S = {0}
    for g in gens:
        S |= {v ^ g for v in S}
    return S

def covering_radius(n, code):
    """exact covering radius of a set of codewords via multi-source BFS."""
    N = 1 << n
    dist = np.full(N, -1, dtype=np.int64)
    frontier = np.array(sorted(code), dtype=np.int64)
    dist[frontier] = 0
    d = 0
    while True:
        nxt = []
        for i in range(n):
            nb = frontier ^ (1 << i)
            nb = nb[dist[nb] < 0]
            nxt.append(nb)
        nb = np.unique(np.concatenate(nxt)) if nxt else np.array([], dtype=np.int64)
        if nb.size == 0:
            break
        d += 1
        dist[nb] = d
        frontier = nb
    return int(dist.max()), dist

def greedy_code(n, q, rng, cand=256):
    N = 1 << n
    xs = np.arange(N, dtype=np.int64)
    cov = np.zeros(N, dtype=bool)
    cov[np.array(ball_masks(n, q), dtype=np.int64)] = True
    gens = []
    while not cov.all():
        unc = ~cov
        best, bestu = None, None
        pool = set(rng.randrange(N) for _ in range(cand))
        for g in pool:
            u = int(np.count_nonzero(unc & ~cov[xs ^ g]))
            if bestu is None or u < bestu:
                best, bestu = g, u
        if bestu == int(np.count_nonzero(unc)):
            continue  # no progress from this sample; resample
        cov = cov | cov[xs ^ best]
        gens.append(best)
    return gens

def lemma_ceiling(n, q):
    return min(n, math.ceil(n - math.log2(D(n, q)) + math.log2(n * math.log(2))))

def partA(rng, nmax=18):
    rows = []
    for n in range(2, nmax + 1):
        for q in range(0, n + 1):
            gens = greedy_code(n, q, rng)
            C = span(gens)
            s = int(round(math.log2(len(C))))
            R, dist = covering_radius(n, C)
            assert R <= q, (n, q, R)
            floor_ = n - math.log2(D(n, q))
            lb = max(0, math.ceil(floor_ - 1e-12))
            ub = lemma_ceiling(n, q)
            assert lb <= s, (n, q, s, lb)
            assert s <= max(ub, 0) or s == 0, (n, q, s, ub)
            # tail check E: Pr_y[Q<=j] = |{y: dist<=j}|/2^n <= 2^(s-n) D(n,j)
            for j in range(0, q + 1):
                cnt = int(np.count_nonzero(dist <= j))
                assert cnt <= len(C) * D(n, j), (n, q, j)
            rows.append(dict(n=n, q=q, s_greedy=s, R=R, rlb017_floor=round(floor_, 4),
                             lb=lb, lemmaG_ceiling=ub, gap=s - lb))
    return rows

def subspaces(n):
    """all subspaces of F2^n as frozensets (n<=7)."""
    seen = set()
    stack = [frozenset([0])]
    seen.add(stack[0])
    while stack:
        S = stack.pop()
        for v in range(1, 1 << n):
            if v in S: continue
            T = frozenset(S | {x ^ v for x in S})
            if T not in seen:
                seen.add(T); stack.append(T)
    return seen

def partB(nmax=7):
    out = {}
    for n in range(1, nmax + 1):
        subs = subspaces(n)
        best = {}
        for S in subs:
            k = int(round(math.log2(len(S))))
            R, _ = covering_radius(n, S)
            for q in range(R, n + 1):
                if q not in best or k < best[q]:
                    best[q] = k
        out[n] = dict(num_subspaces=len(subs), s_lin_opt={q: best[q] for q in range(n + 1)})
    return out

def partC():
    here = os.path.dirname(os.path.abspath(__file__))
    src = os.path.join(here, "0401_nonlinear_opt.c")
    exe = os.path.join(here, "0401_nonlinear_opt")
    subprocess.check_call(["gcc", "-O2", "-o", exe, src])
    res = {}
    for n in (1, 2, 3, 4):
        for q in range(0, n + 1):
            o = subprocess.check_output([exe, str(n), str(q)]).decode().split()
            F, maxgood = int(o[0]), int(o[1])
            res[f"{n},{q}"] = dict(min_fibers=F, s_nonlin_opt=math.ceil(math.log2(F)) if F > 1 else 0,
                                   max_good_fiber=maxgood, D=D(n, q))
    return res

def H2(a):
    return 0.0 if a in (0, 1) else -a * math.log2(a) - (1 - a) * math.log2(1 - a)

def partD(rng):
    out = []
    for a in (0.05, 0.1, 0.2, 0.3):
        for b in (8, 12, 16):
            rho = int(math.floor(a * b))
            gens = greedy_code(b, rho, rng)
            k = len(span(gens)).bit_length() - 1
            R, _ = covering_radius(b, span(gens))
            out.append(dict(a=a, b=b, rho=rho, R=R, k=k, rate=k / b,
                            q_over_n=rho / b, one_minus_H2_q_over_n=round(1 - H2(rho / b), 4),
                            one_minus_H2_a=round(1 - H2(a), 4)))
    return out

if __name__ == "__main__":
    rng = random.Random(20261130)
    A = partA(rng)
    print("Part A: greedy linear sketches, n=2..18, all q")
    print(" max gap s_greedy - ceil(n - log2 D(n,q)) =", max(r["gap"] for r in A))
    print(" all s_greedy <= Lemma G ceiling:", all(r["s_greedy"] <= max(r["lemmaG_ceiling"], 0) or r["s_greedy"] == 0 for r in A))
    hist = {}
    for r in A: hist[r["gap"]] = hist.get(r["gap"], 0) + 1
    print(" gap histogram:", dict(sorted(hist.items())))
    for r in A:
        if r["n"] in (7, 12, 18) and r["q"] <= 6:
            print("  ", r)
    B = partB()
    print("Part B: exact optimal linear sketch dimension s_lin(n,q)")
    for n, v in B.items():
        lbs = {q: max(0, math.ceil(n - math.log2(D(n, q)) - 1e-12)) for q in range(n + 1)}
        print(f"  n={n} subspaces={v['num_subspaces']} s_lin={v['s_lin_opt']} rlb017_lb={lbs}")
    C = partC()
    print("Part C: exact optimal NONLINEAR sketch (min #fibers), n<=4")
    for k, v in C.items():
        n, q = map(int, k.split(","))
        print(f"  n={n} q={q}: {v}  s_lin={B[n]['s_lin_opt'][q]}")
    Dd = partD(rng)
    print("Part D: block codes (direct sums, table decoding)")
    for r in Dd: print("  ", r)
    json.dump(dict(A=A, B={str(k): v for k, v in B.items()}, C=C, D=Dd),
              open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "0401_results.json"), "w"), indent=1, default=str)
    print("ALL ASSERTIONS PASSED")
