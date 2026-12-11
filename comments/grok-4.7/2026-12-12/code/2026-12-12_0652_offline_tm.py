#!/usr/bin/env python3
# Grok 4.7, 2026-12-12 06:52 KST.
# (A) Structural checks of the 05:45 family x(u,v) (pinned compile.js, blob 7cb03035) used by the off-line TM M0:
#     #B = 12n-8 (n>=3), |U| = |W| = 4n, and sign(U_i) XOR sign(W_i) = u_j XOR v_j with j = floor(i/4).
# (B) Step-faithful simulation of the off-line TM M0 (read-only two-way input tape + ONE work tape).
#     Each simulated step moves each head by at most one cell; the finite control holds only O(1) data
#     (phase, a mod-3 counter, the last input character, a bracket depth in {0,1,2,3}, one mismatch bit).
#     Reports T (steps), S (work cells visited), CM_work = sum_t s(t), and correctness [accept iff u != v].
import json, subprocess, random, math
def gen(tasks):
    out = subprocess.run(["node", "2026-12-12_0545_eb4_ineq_family.js"], input=json.dumps({"tasks": tasks}),
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)
log = []
def P(*a):
    s = " ".join(str(x) for x in a); print(s, flush=True); log.append(s)

class M0:
    PREFIX = '{"format":"STRICT-EB4-v1","types":['
    def __init__(self, x):
        self.inp = "\x02" + x + "\x03"          # end markers
        self.i = 0; self.w = 0; self.tape = {}  # work tape: cell -> symbol
        self.visited = {0}; self.T = 0; self.CM = 0
    def step(self, di=0, dw=0, write=None):
        if write is not None: self.tape[self.w] = write
        self.i += di; self.w += dw
        assert self.w >= 0 and 0 <= self.i < len(self.inp)
        self.visited.add(self.w); self.T += 1; self.CM += len(self.visited)
    def ch(self): return self.inp[self.i]
    def cell(self): return self.tape.get(self.w, " ")
    def run(self):
        # phase 0: skip the fixed prefix (finite-state check)
        self.step(di=1)
        for c in self.PREFIX:
            assert self.ch() == c; self.step(di=1)
        # phase 1: count B's of the types array in unary; cell 0 gets a left-end variant
        first = True
        while self.ch() != "]":
            if self.ch() == "B":
                self.step(di=1, dw=1, write="L" if first else "1"); first = False
            else:
                self.step(di=1)
        # phase 2: append 8 marks (input head waits) -> 12n cells, head on first blank
        for _ in range(8): self.step(dw=1, write="1")
        self.step(dw=-1)                         # to last cell 12n-1
        k = 0                                    # mod-3 counter: select cells 12n-1, 12n-4, ..., 2
        while True:
            c = self.cell(); left = (c in "LM")  # 'L'/'M' = left end (unselected/selected)
            sel = (k == 0)
            sym = ("M" if sel else "L") if left else ("S" if sel else "1")
            if left: self.step(write=sym); break
            self.step(dw=-1, write=sym); k = (k + 1) % 3
        # phase 3: copy signs of the first 4n records into the selected cells
        for c in ',"edges":[':
            self.step(di=1)
        depth = 1; last = None; done = False
        while not done:
            c = self.ch()
            if c == "[": depth = 2
            elif c == "]" and depth == 2:
                # record ended; 'last' is its sign. move work head right to next selected cell
                self.step(dw=1)
                while self.cell() not in ("S", "M") or self.cell() == "M":
                    self.step(dw=1)
                self.step(write="0" if last == "0" else "+")   # '0'/'+' = selected cell holding sign 0/1
                self.step(dw=1)                                # peek right
                if self.cell() == " ": done = True
                self.step(dw=-1)
                depth = 1
            last = c
            self.step(di=1)
        # phase 4: input head to the right end marker
        while self.ch() != "\x03": self.step(di=1)
        # phase 5: scan records backwards, compare with selected cells right-to-left
        mismatch = False; prev_close = False; d = 0
        self.step(di=-1)                                       # on '\n'
        while True:
            c = self.ch()
            if prev_close and c in "01":
                # c is the sign of a record (read right to left); compare with current selected cell
                held = "0" if self.cell() == "0" else "1"
                if held != c: mismatch = True
                # move work head left to previous selected cell, or detect the left end
                self.step(dw=-1)
                end = False
                while self.cell() not in ("0", "+"):
                    if self.cell() in ("L", "M"): end = True; break
                    self.step(dw=-1)
                if end: break
            prev_close = (c == "]") and d >= 1
            if c == "]": d += 1
            self.step(di=-1)
        return mismatch

random.seed(20261212)
P("== (A) structure: #B, |U|=|W|=4n, per-record sign relation ==")
okA = True
for n in [3, 4, 5, 7, 10, 16, 33, 64, 100, 257, 512, 1024, 2048]:
    tasks = []
    for _ in range(3 if n <= 512 else 1):
        u = "".join(random.choice("01") for _ in range(n)); v = "".join(random.choice("01") for _ in range(n))
        tasks.append([n, u, v])
    for r in gen(tasks):
        net = json.loads(r["x"]); E = net["edges"]
        U = E[:r["nU"]]; W = E[len(E) - r["nW"]:]
        rel = all((U[i][2] ^ W[i][2]) == (int(r["u"][i // 4]) ^ int(r["v"][i // 4])) for i in range(4 * n))
        ok = r["nB"] == 12 * n - 8 and r["nU"] == r["nW"] == 4 * n and rel and r["x"].startswith(M0.PREFIX)
        okA &= ok
    P(f"n={n}: nB={r['nB']} (12n-8={12*n-8}) nU={r['nU']} nW={r['nW']} sign-relation ok={rel} -> {ok}")
P(f"(A) all ok: {okA}")

P("== (B) off-line TM M0: correctness on all 4^n pairs (n=3,4) and random pairs (5<=n<=64) ==")
fails = 0; tot = 0
def bits(n, k): return format(k, "0%db" % n)
for n in range(3, 65):
    if n <= 4: tasks = [[n, bits(n, a), bits(n, b)] for a in range(2**n) for b in range(2**n)]
    elif n <= 12 or n in (16, 24, 32, 48, 64):
        tasks = []
        for _ in range(6):
            a = "".join(random.choice("01") for _ in range(n)); tasks.append([n, a, a])
            b = list(a); j = random.randrange(n); b[j] = "10"[int(b[j])]; tasks.append([n, a, "".join(b)])
    else: continue
    nf = 0
    for r in gen(tasks):
        acc = M0(r["x"]).run(); nf += (acc != (r["u"] != r["v"]))
    fails += nf; tot += len(tasks)
    P(f"n={n}: instances={len(tasks)} failures={nf}")
P(f"(B) TOTAL instances={tot} failures={fails}")

P("== (C) resources of M0 on diagonal inputs: T/N, S/n, CM_work/(N n) ==")
for n in [4, 8, 16, 32, 64, 128, 256, 512, 1024]:
    u = "".join(random.choice("01") for _ in range(n))
    r = gen([[n, u, u]])[0]; m = M0(r["x"]); acc = m.run(); N = len(r["x"]); mu = r["muEnd"] - r["muStart"]
    rhs = (mu + 1) * (n - 3) / 2
    P(f"n={n}: N={N} accept={acc} T={m.T} T/N={m.T/N:.3f} S={len(m.visited)} S/n={len(m.visited)/n:.3f} "
      f"CM={m.CM} CM/(N*n)={m.CM/(N*n):.3f} LB-RHS(|mu|+1)(n-3)/2={rhs:.0f} CM/RHS={m.CM/max(rhs,1):.2f} "
      f"N/(n log2 n)={N/(n*math.log2(n)):.2f}")
open("2026-12-12_0652_offline_tm_output.txt", "w").write("\n".join(log) + "\n")
