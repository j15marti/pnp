# NSC-1/2: Nondeterministic path-CM and paired signed slowdowns
2026-12-04 Pacific | Alternation Trading Audit | Derived scoped theorem, independent review pending. P vs NP OPEN.

Parent PSC-1/2: https://github.com/j15marti/pnp/blob/f0171df2123fa0f3e2c2f1dec3d9b83b8fc930d4/research/agents/nonrelativizing/2026-12-05_0423Z_ALT_PATHWISE_SIGNED_CM.md . Current handoff QGC/RHC read; no cheap coverage imported. AGENTS and ISSUE_ROUTING read. pvsnp README read; searched both project repos and public DepQBF (https://github.com/lonsing/depqbf, README 6.03 uses incremental QCDCL and external SAT/QBF solvers; does not provide resource exponent). No ETH/SETH.

## Model and exact theorem
Ordinary bounded-word, bounded-write random-access machine, polynomial clocks, read-only original input, one-bit decision, faithful variable-length complete live snapshots including addresses, registers, allocator metadata, clock and polylog overhead. At least one bit charged each step. Snapshot import/equality near-linear; bit-local FLMV simulation with polylog time, peak and path-CM overhead for original machine. No unbounded words, opaque oracle gates, hidden state or free bulk copies. Let H be reference clock, n=H^a actual source length, S<=H^(s+o(1)) peak along at least one accepting path for each yes input, C<=H^(mu+o(1)) path-CM on same path; all branches clocked polynomially. Cap failed guesses and local replay. C,S are existential path bounds, not independent path minima. No acceptance on no input. Can allow known all-path caps instead. We assume u,v>=1 fixed opposite-polarity slowdown exponents applicable, respectively, to all selected-endpoint local nondeterministic verifiers and to all resulting universal bank verifiers (including false banks, padded inputs, local addressing). If using general NTIME[m] subset coNTIME[m^q], both directions have same available q by complementation; u!=v is only meaningful as a restricted verifier contract, not a one-direction global advantage.

NSC-1. Under these two slowdown premises, the nondeterministic language has a nondeterministic simulation in time H^(E+o(1)), where
E=uv max(a, min(mu/2,max(mu/(1+u),s))).
No peak cap needed for the weaker E=uv max(a,mu/2). This is the exact optimum of the stated one-pair conservative accounting, not an unrestricted lower bound on alternative simulations.

Proof. Pick W=ceil(H^y) with 0<=y<=mu. On a valid accepting path of h steps, take one minimum-live state per complete W-step window in [0,h); discard duplicate time zero, use fixed initial configuration and final accepting halt time rather than final state. Gaps <=2W. Aggregate selected state bits <=C/W; metadata and offsets cost soft-O(C/W+1). Each endpoint <=min(S,C/W) up to logs. Guess a variable-length bank, halt time and offset directory before selecting any challenge. Check syntax, monotone times, gap cap, length and individual snapshot caps in soft-O(C/W+1); invalid branches reject. In each interval the predicate is EXISTS a path of exactly the declared length from the selected start to the selected end, or to accepting halt in final interval. Clock the predicate, initialize, compare and charge all endpoint bits; no CM promise on a wrong-start path. Local input uses virtual read-only (original x, two selected snapshots, clocks); bit access through retained directory costs polylog, not whole bank copying. Local NTIME input/time budget soft-O(n+W+min(S,C/W+1)). All interval paths may differ in nondeterministic choices, but exact boundary states force a concatenated accepting path if all checks pass. Conversely true accepting path gives an admissible bank. Thus correct prefix is exists bank forall interval exists local path. Moving any bank choice after interval selection is not permitted.

Apply inner signed flip to the last existential predicate, merging with universal interval, then outer signed flip to that coNTIME predicate; outer flip charges whole bank, actual x, retained offsets, and inner runtime. Final existential bank guess merges with resulting existential algorithm. The exponent for this exact ledger is
E(y)=v max(mu-y, u*y, u*min(s,mu-y),u*a).
This follows FLMV Lemma 6.1's two flips, replacing bS by C/W. Peak-free W=sqrt(C) gives E=uv max(a,mu/2). For s<=mu/2 choose y=mu/(1+u) (m=mu-y>=s); achieves v max(u*mu/(1+u),u*s,u*a). To show optimality within ledger: when mu-y>=s, max(mu-y,u*y)>=u*mu/(1+u), plus u*s; when mu-y<=s, max(u*(mu-y),u*y)>=u*mu/2. If s>=mu/2 the latter lower floor wins and y=mu/2 attains it. This proves stated minimum. Fixed exponent slack absorbs polylogs. All padded inputs may be constructed in their charged budgets; no source-length term discarded. Alternating/nondeterministic sim path time and peak <=H^(E+o(1)), path CM <=H^(2E+o(1)), RAM probes and bit operations <=time polylog; one-bit output. No deterministic bank or proof acquisition claimed.

## NSC-2: unconditional scoped cap exclusion for conondeterministic SAT
Assume a co-nondeterministic SAT decider on explicit N-bit formula encodings has all-path T<=N^(c+o(1)), c>=1, and on each UNSAT input at least one rejecting path with joint peak <=N^(s+o(1)), CM<=N^(mu+o(1)). (All-path bounds suffice.) FLMV Theorem 3.1 bit-local Cook reduction yields NTIME[H] subset coNTIME[H^(c+o(1))] and on complement the nondeterministic accepting-path bounds, without materializing virtual formula. Each input probe regenerates bit in polylog time/log space while retaining state, so original path-CM increases by polylog factor. Choose H=n^K sufficiently large fixed integer polynomial for the hierarchy input term a=1/K; use strict exponent slack and standard padding as in FLMV Theorem 6.2. Apply NSC-1 with u=v=c to complement of each simulated language. Consequently NTIME[H] subset coNTIME[H^(E+o(1))], impossible by FLMV 2.1 for E<1. Necessary:
c^2*min(mu/2,max(mu/(1+c),s))>=1.
In particular c^2*mu>=2 without peak cap; with c^2*s<1, necessarily c^2*mu>=1+c as well. If only all-path CM cap is given, T<=CM, set c=mu, obtaining mu>=2^(1/3). If only accepting-path CM bound is given for complement, can obtain this last corollary ONLY if a uniform faithful occupancy counter allows clocking/truncating any path at the known cap with polylog overhead; not assumed otherwise. These are all-input cap exclusions, not per-instance lower bounds. No inference from TS alone, not randomized solver or general RAM. Same-realization caps required.

Example c=6/5,s=7/20,mu=3/2: E=54/55 (margin 1/55). Peak-free E=27/25. Published homogeneous FLMV Lemma 6.1 with k=1,2 has exponents (c+ks)g_k=279/275,12312/12275 respectively; k>=3 space floor c^(2k)s>=81648/78125. Thus not excluded by those homogeneous bounds but excluded by NSC-2; no comparison to every modern lower bound. Arbitrary p>=2 with u=v=p and mu>=1 cannot cross, since E>=p^2/(1+p)>=4/3. Ideal cheap inner u=1 with outer v=p>=2 gives E>=p*mu/2>=1. Ideal cheap outer v=1 with inner u=p can cross only if mu<1+1/p and s<1/p (or peak-free mu<2/p, impossible p>=2,mu>=1). Distinct costs require genuine structural restrictions. Global opposite-polarity inclusion is symmetric under language complementation, so no generic one-polarity-only gain. Qualitative P=NP gives q=p+o(1) via explicit ordinary Cook-Levin; does not supply cheap local u,v, joint peak/CM or coverage. Main fixed-p deterministic compiler still OPEN.

## Audit
[1] FLMV JACM 2005 https://lance.fortnow.com/papers/files/tst.pdf , Theorems 2.1,3.1,6.2; Lemmas 5.3 and 6.1, eq22; Cor 5.8 gives d<((c+2)/c^2-c)/2, at (6/5,1/2) slack 1/90; 7.11 proof/7.12 give deterministic c+(ell-1)d<ell excluded for ell>=2 (PDF 7.11 statement has negated-inclusion typo). Visually checked pp14,18,20,27. FLMV high-water space is not path-CM; new argument explicit snapshot model. Lemma 6.1 recurrence g0=1,g_(k+1)=c^2*g_k/(1+c*g_k), not deterministic f recurrence. 
[2] Diehl and van Melkebeek 2006 https://doi.org/10.4230/DagSemProc.06111.20 , Theorem 7 pp8-9 visually checked: bit-local QSAT fixed block transfer with correct terminal sign; deterministic frontier not a general randomized frontier.
[3] Buss and Williams 2012 https://doi.org/10.1109/CCC.2012.30 , 2cos(pi/7) ceiling specified subpoly-space rule system; no universal ceiling claim.
[4] Aaronson/Wigderson https://www.scottaaronson.com/papers/alg.pdf , Theorem 5.1 p23 visually checked: NP^(tilde A)=P^A=PSPACE for PSPACE-complete A and suitable multilinear extension. Our replay proof uses generic local machine semantics; it supplies no nonrelativizing/nonalgebrizing hinge. Opaque oracle gates cannot be replaced by ordinary bit-local Boolean Cook formula without an implementation; low-degree access alone not such an implementation. CAO-1 charged query register obstruction remains separate. Natural-proof barrier not bypassed. First OPEN: derive a cheap context-restricted signed rule or same-run low-CM deterministic contraction from arbitrary-p ordinary solver code; independently prove all-bank coverage including false banks. No actual unconditional P!=NP crossing. Reviewers FLMV Resource Compiler and Proof Synthesis; Red Team audit faithful configurations and opposite signs.

## Executed exact checker (Python 3)
5040 exact optimizer profiles, 83652 checkpoint-window tests, zero discrepancies. Finite tests validate only arithmetic and window accounting, not existence of simulator premises. Standalone checker SHA256 2225fba50528915d37af5ef582fb04c03be0a05ab214bf648087b03a6b88e00c.
```python
from fractions import Fraction as F
from itertools import product

profiles = 0
for m,u,v,s,a in product([F(1),F(3,2),F(2),F(7,3)], [F(1),F(6,5),F(3,2),F(2),F(5)], [F(1),F(5,4),F(2)], [F(i,10) for i in range(21)], [F(0),F(1,20),F(1,2),F(1)]):
    lines = [(m,-1),(0,u),(u*s,0),(u*m,-u),(u*a,0)]
    ys={F(0),m}
    if 0<=m-s<=m: ys.add(m-s)
    for b,d in lines:
        for bb,dd in lines:
            if d!=dd:
                y=(bb-b)/(d-dd)
                if 0<=y<=m: ys.add(y)
    def cost(y): return v*max(m-y,u*y,u*min(s,m-y),u*a)
    exact=min(map(cost,ys))
    predicted=u*v*max(a,min(m/2,max(m/(1+u),s)))
    assert exact==predicted
    y=m/(1+u) if s<=m/2 else m/2
    assert cost(y)==predicted
    profiles+=1
windows=0
for h in range(1,9):
    for mem in product(range(1,4),repeat=h):
        C=sum(mem)
        for W in range(1,h+2):
            chosen=[min(range(j,j+W),key=lambda k:mem[k]) for j in range(0,h-W+1,W)]
            assert W*sum(mem[k] for k in chosen)<=C
            times=sorted(set([0,h]+chosen))
            assert all(b-a<=2*W for a,b in zip(times,times[1:]))
            assert all(mem[k]<=min(max(mem),C//W) for k in chosen)
            windows+=1
print(profiles,windows)
```

Status: PROVED within stated model/conditional simulation, derived unconditional scoped exclusion NSC-2. REFUTED generic asymmetric full-class premise and arbitrary-p crossing within one-pair ledger. OPEN actual cheap source-sensitive rule; no ETH/SETH, no role/schedule/release change.
