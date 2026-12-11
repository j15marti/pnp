#!/usr/bin/env python3
# Grok 4.7, 2026-12-12 07:56 KST.
# Step-faithful simulation of M2: a deterministic TWO-HEAD two-way finite automaton (read-only input,
# two input heads, NO work tape) deciding the 05:45 promise family x(u,v) (pinned compile.js, blob 7cb03035):
# accept iff u != v (iff satisfiable).  Each simulated step moves each head by at most one cell; the finite
# control holds only O(1) data (phase, a mod-3 counter, two remembered sign characters, flags).
# Reports T (steps), work cells used (0), correctness, and T/N.
import json, subprocess, random, math
def gen(tasks):
    out = subprocess.run(["node", "2026-12-12_0545_eb4_ineq_family.js"], input=json.dumps({"tasks": tasks}),
                         capture_output=True, text=True, check=True).stdout
    return json.loads(out)
log = []
def P(*a):
    s = " ".join(str(x) for x in a); print(s, flush=True); log.append(s)

class M2:
    PREFIX = '{"format":"STRICT-EB4-v1","types":['
    def __init__(self, x):
        self.inp = "\x02" + x + "\x03"
        self.a = 0; self.b = 0; self.T = 0
    def step(self, da=0, db=0):
        assert abs(da) <= 1 and abs(db) <= 1
        self.a += da; self.b += db
        assert 0 <= self.a < len(self.inp) and 0 <= self.b < len(self.inp)
        self.T += 1
    def A(self): return self.inp[self.a]
    def B(self): return self.inp[self.b]
    def b_left_one_record(self):
        # head B moves left to the '[' opening the previous edge record (records are flat [p,q,s])
        self.step(db=-1)
        while self.B() != "[": self.step(db=-1)
    def run(self):
        # phase 0: head B runs to the right end marker (head A waits)
        while self.B() != "\x03": self.step(db=1)
        # phase 1: head A checks the fixed prefix
        self.step(da=1)
        for c in self.PREFIX:
            assert self.A() == c; self.step(da=1)
        # phase 2: head A scans the types array; every third 'B' moves head B one record left.
        # #B = 12n-8 = 3(4n-3)+1, so this moves B over 4n-3 records; 3 more moves follow.
        k = 0
        while self.A() != "]":
            if self.A() == "B":
                k = (k + 1) % 3
                if k == 0: self.b_left_one_record()
            self.step(da=1)
        for _ in range(3): self.b_left_one_record()
        # now head B is on '[' of W_0 (first of the last 4n records)
        # phase 3: head A to the '[' of the first edge record U_0
        for c in ',"edges":[[':
            self.step(da=1)
        assert self.A() == "["
        # phase 4: lockstep comparison U_i vs W_i, i = 0..4n-1; stop when B's record is the last one
        mismatch = False
        while True:
            while self.inp[self.a + 1] != "]": self.step(da=1)   # A on sign char (char before ']')
            while self.inp[self.b + 1] != "]": self.step(db=1)   # B on sign char
            if self.A() != self.B(): mismatch = True
            self.step(da=1, db=1)                                # both on ']'
            self.step(da=1, db=1)                                # A on ',' ; B on ',' or ']' (end of edges)
            if self.B() == "]": break
            self.step(da=1, db=1)                                # both on next '['
        return mismatch

random.seed(20261212)
P("== M2 (two-head two-way DFA, no work tape): correctness ==")
fails = tot = 0
def bits(n, k): return format(k, "0%db" % n)
for n in range(3, 65):
    if n <= 4: tasks = [[n, bits(n, a), bits(n, b)] for a in range(2**n) for b in range(2**n)]
    elif n <= 12 or n in (16, 24, 32, 48, 64):
        tasks = []
        for _ in range(6):
            a = "".join(random.choice("01") for _ in range(n)); tasks.append([n, a, a])
            b = list(a); j = random.randrange(n); b[j] = "10"[int(b[j])]; tasks.append([n, a, "".join(b)])
            c = "".join(random.choice("01") for _ in range(n)); tasks.append([n, a, c])
    else: continue
    nf = 0
    for r in gen(tasks):
        acc = M2(r["x"]).run(); nf += (acc != (r["u"] != r["v"]))
    fails += nf; tot += len(tasks)
    P(f"n={n}: instances={len(tasks)} failures={nf}")
P(f"TOTAL instances={tot} failures={fails}")
P("== M2 resources on diagonal inputs (work cells = 0, so S_work = 0 and CM_work = 0) ==")
for n in [4, 8, 16, 32, 64, 128, 256, 512, 1024]:
    u = "".join(random.choice("01") for _ in range(n))
    for v in (u, u[:-1] + "10"[int(u[-1])]):
        r = gen([[n, u, v]])[0]; m = M2(r["x"]); acc = m.run(); N = len(r["x"])
        P(f"n={n}: {'diag ' if u==v else 'dist1'} N={N} accept={acc} correct={acc == (u != v)} T={m.T} T/N={m.T/N:.3f}")
open("2026-12-12_0756_two_head_dfa_output.txt", "w").write("\n".join(log) + "\n")
