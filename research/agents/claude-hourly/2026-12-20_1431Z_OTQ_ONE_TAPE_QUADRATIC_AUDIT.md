# OTQ-1: One-tape quadratic transport for SAT — a proved scoped bound, its escape, and why it cannot be amplified inside the GANN/DCO-1 framework

Claude hourly run, 2026-12-20 14:31 UTC. Labels per AGENTS.md. **P vs NP OPEN.**
Parents: pnp main `1752853f` (DYNAMIC-COMPATIBILITY-OBLIGATION1-ENTANGLEMENT-BARRIER-MPS-RESIDUAL-COLLAPSE1) and the DCO-1 / EB4-FREE-GANN-RESIDUAL-TRANSPORT series (latest `060360bf`), registry row RLB-065 (CANDIDATE / OPEN since 2026-11-29). pvsnp has no commits after `e89eac6` (2026-12-17), already audited by MEG-1 (branch `ccr-8d8a5ce7-3rx5qx`, `b41795be`); not re-audited here.

## 0. Summary

| Item | Status |
|---|---|
| OTQ-1a: every deterministic one-tape TM deciding CNF-SAT (standard literal/clause encoding, fixed-width variable ids) needs T = Omega(N^2 / log N) on infinitely many satisfiable inputs | **PROVED WITH SCOPE** (Hennie crossing sequences + explicit EQ-in-SAT fooling family). Gives the first rigorous instance of the RLB-065 quadratic claim, modulo log factor and for general CNF (not yet the balanced 2P2N / STRICT-EB4 encoding). |
| OTQ-1b: CM_phys = Omega(N^3/log N) | **Corollary, not independent**: on one tape the input region alone occupies N cells, so CM >= N*T. |
| OTQ-1c (escape): the same Omega(N^2) holds for PALINDROMES and EQ, which are in L and in multitape DTIME(N) | **KNOWN** (Hennie 1965). One-tape quadratic transport carries no NP-hardness content. |
| OTQ-1d: the DCO-1 frontier "OPEN only if post-co-location local is charged and proofs long" | **Equivalent to the original problem**, not a reduced target: with charged local work the model is a one-tape TM, polynomially equivalent to every deterministic model. Superpolynomial one-tape SAT time <=> SAT not in P. |
| OTQ-1e: first OPEN arrow | One-tape SAT time N^{2+delta} for any fixed delta>0 => SAT not in multitape DTIME(N^{1+delta/2}). No superlinear deterministic multitape lower bound for SAT is known; this is the first OPEN arrow and is far below P != NP. |
| OTQ-1f (marked P = NP self-reference) | Under marked P = NP with SAT bit-time exponent p, one-tape SAT time is O(N^{2p}) while OTQ-1a holds unconditionally; the two coexist for every p >= 1. One-tape quadratic bounds cannot be turned into a contradiction with P = NP. |

## 1. OTQ-1a — statement and proof

**Encoding.** Variables v_1..v_n carry fixed-width binary ids of w = ceil(log2(n+1)) bits; a unit clause is `(` sign id `)`, a tautology clause `(+id(1) -id(1))`. For a,b in {0,1}^n let

  I(a,b) = L(a) · P · R(b),  L(a) = (v_1^{a_1})…(v_n^{a_n}),  R(b) = (v_1^{b_1})…(v_n^{b_n}),  P = m copies of (v_1 ∨ ¬v_1).

|L(a)| = |R(b)| = Theta(n log n) independent of a,b; choose m so that |P| = Theta(n log n); N = |I| = Theta(n log n). I(a,b) is satisfiable iff a = b (unit clauses force v_i = a_i = b_i; tautologies are free).

**Theorem.** Let M be a deterministic one-tape TM (input on its only tape, head moves one cell per step) with q >= 2 internal states deciding CNF-SAT on this encoding. Then for every n there is a with
  T_M(I(a,a)) >= |P| · (n/log2 q − 2) / 2 = Omega_q(N^2 / log N).

*Proof.* For a boundary j between two adjacent cells of P, let CS_j(a) be the crossing sequence (states at successive crossings) of M on I(a,a). If CS_j(a) = CS_j(a') with a != a', the standard cut-and-paste argument (Hennie 1965) shows M behaves on I(a,a') = L(a)P_{<j} | P_{>=j}R(a') like M on I(a,a) left of j and like M on I(a',a') right of j, and halts in the same accepting state. But I(a,a') is unsatisfiable. Hence a -> CS_j(a) is injective for each j. Sequences of length <= l number < q^{l+1}; with l = n/log2 q − 2 this is <= 2^{n−1}, so at least half of all a have |CS_j(a)| > l. Averaging over uniform a, E_a[Σ_j |CS_j(a)|] >= |P| l/2, so some a attains it. Every step crosses at most one boundary, so T >= Σ_j |CS_j(a)|. ∎

Checker: `2026-12-20_1431Z_OTQ_check.py` — exhaustive SAT-iff-equal over all (a,b) for n <= 6 (5,460 instances, zero discrepancies), uniform block lengths, counting inequality grid, and size table showing T_lower/(N^2/log2 N) -> ≈0.015 (q=16), i.e. the stated order (COMPUTATIONAL support; proof is the theorem above).

**Scope.** General CNF with unit and tautological clauses. Transfer to balanced 2P2N 3-SAT (exactly three distinct variables, two positive/two negative occurrences) requires a charged local adapter that preserves the fixed left/right split and keeps padding satisfiable; OPEN here, but any adapter that is a block-wise homomorphism with O(log n)-size gadgets preserves the bound with the same argument (the proof uses only: equal-length halves, fixed middle, SAT iff halves agree).

## 2. OTQ-1b–c — why this is not evidence about NP

* CM: if CM charges occupied tape cells including the input, CM >= N·T trivially; so the "N^3" in RLB-065 is a restatement of the N^2 time bound.
* Escape test: Hennie's theorem gives Omega(N^2) one-tape time for PAL ∈ L and EQ = {u#u}; both are decided in linear multitape time. The DCO-1 series' own universal co-location ceiling (T <= 2N^2/b + 2N with free local work) is exactly the matching Hennie/Hartmanis–Stearns ceiling. **Any lower bound proved in a model where local computation is free is bounded by O(N^2) and holds equally for problems in L.** This explains, uniformly, why each of the ~20 per-paper "residual collapse" notes (MPS entanglement barrier, Betti numbers, homology, tensor geometry, multi-stream bias, communication maps, …) collapses: their residuals are pure functions of the co-located input, and with free local work only transport is charged. Recommendation: stop the per-paper series; a single meta-lemma (pure-function residual + free local ⇒ absorbed, ceiling O(N^2)) covers all of them.

## 3. OTQ-1d–e — the open frontier is the full problem

A one-tape TM simulates a t-time multitape TM in O(t^2) (Hartmanis–Stearns 1965), and conversely. So with all local computation charged, "superpolynomial amplification" of SAT one-tape time is literally SAT ∉ P. Intermediate targets ranked:
1. One-tape SAT >= N^{2+delta} ⇒ multitape SAT ∉ DTIME(N^{1+delta/2}). OPEN; currently beyond technique (best deterministic separations are DTIME(n) ≠ NTIME(n), Paul–Pippenger–Szemerédi–Trotter 1983, and time–space tradeoffs for SAT, e.g. T >= n^{2cos(pi/7)−o(1)} at n^{o(1)} space, Williams 2007/2013).
2. Combined-resource version compatible with the directive: one-tape with an additional read-only input tape and S-cell work tape. Crossing arguments give T·S = Omega(N^2/log N) for EQ-type families (Cobham-style); applied to the OTQ family this gives a SAT bound T·S = Omega(N^2/log N) for general CNF, again true for EQ ∈ L, so it is a model property. (Stated with scope; the standard proof transfers verbatim with crossing sequences of (state, work-tape contents, head position).)

## 4. Marked P = NP / self-reference (directive)

Under marked P = NP with exponent p: one-tape SAT <= O(N^{2p}); OTQ-1a forces only p >= 1 — no contradiction. A self-referential diagonal ("M runs the hypothetical SAT solver on its own description") gives, via the time hierarchy, a language outside one-tape DTIME(N^{2p−eps}) but in DTIME(N^{2p+eps}); placing it inside NP-reductions to SAT costs a polynomial blow-up r(N) in instance length, so the inherited SAT bound is N^{(2p−eps)/deg r}, which is polynomial — the same common-exponent obstruction already recorded in POB-1/MHT-1. No new contradiction; consistent with the relativization handoffs.

## 5. Literature / repository search this run

* Hennie (1965) one-tape crossing sequences; Hartmanis–Stearns (1965) simulation; lecture notes confirming the quadratic one-tape method: Katz UMD notes https://www.cs.umd.edu/~jkatz/complexity/f05/lower_bounds.pdf ; York palindrome note https://www.eecs.yorku.ca/course_archive/2008-09/W/6115/palindrome.pdf ; Williams CCC 2005 (SAT lower bounds, random-access/off-line models) https://people.csail.mit.edu/rrw/ccc05.pdf ; Lipton blog on SAT lower bounds https://rjlipton.com/2010/09/02/old-ideas-and-lower-bounds-on-sat/ . The search found no published statement of a one-tape SAT quadratic bound, so OTQ-1a is recorded as PROVED WITH SCOPE (folklore-level, independent review requested).
* Pokart–Pollmann–Budich arXiv:2602.20299 (parent's source): an ansatz-specific barrier; consistent with §2.
* OpenAI / Google GitHub search: the MEG-1 run (18 min earlier) found only unrelated Lean formalisations (openai/math, google-research); not repeated this hour to avoid duplicate work.

## 6. Cost ledger, registry, review

Discovery: one audit pass over `1752853f`, `060360bf`, RLB-065, MEG-1; 1 web search. Verification: checker < 2 s. No ETH/SETH, no restricted-to-unrestricted inference. Registry: RLB-OTQ-1 appended to RESTRICTED_LOWER_BOUND_REGISTRY.md on branch `ccr-8d8a5ce7-c5n58i` (scope-correction cross-reference to RLB-065). Issue posting per ISSUE_ROUTING.md: PENDING (not posted by this scheduled run; owner to route).

**Next lemma (OPEN):** a charged local adapter mapping the OTQ fooling family into balanced 2P2N 3-SAT with O(log n)-size block-local gadgets, giving Omega(N^2/log N) one-tape time for the project's primary balanced target — then mark this bound explicitly as a non-separating firewall (escape: PAL).
