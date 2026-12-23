# pvsnp hourly review — 2026-12-23 04:31 UTC (window 03:30–04:31 UTC)

Status: P vs NP OPEN. Nothing in this window is a separation, a nonrelativizing/nonalgebrizing step, or a release-gate candidate.

## What landed (j15marti/pvsnp main, 21 commits, a777aba is head)
The run of quiet windows ended. New unconditional-index entries U3678–U3689, plus 8 research notes. All are labeled scoped unconditional by their authors; I agree.

| ID / note | Claim (short) | Model | Assessment |
|---|---|---|---|
| U3678 | Rotation repairs: path cost Θ(p) peak, Ω(p²/b) cumulative violations | local repair paths | Local-search bound, not machine memory (author says so) |
| U3679–U3680, U3683–U3685 | Negative-support entropy / transversal density of accepting traces in poly-size NNFs for perfect matching / 3DM | NNF, i.e. monotone plus fixed negations; uses U3484 (Razborov-type monotone bound) | Monotone-circuit regime. Natural-proofs / monotone barrier applies; no route to general circuits |
| U3681–U3682 | Fixed-incidence exact-(2,2) 3-SAT stays NP-complete; weighted sign-query transport | reduction + query complexity | Useful encoding lemma for the balanced (3,2B) priority |
| U3686–U3687 | Bilinear blocks: q+s ≥ L+k−1 for affine probes + leaf ANDs; Fourier transport | restricted probe/AND model | Restricted query model, relativizes |
| U3688–U3689 | Selector branch has 3v−1 gate circuit but exp(Ω(M/log M)) Resolution on odd-charge Tseitin | Resolution vs circuits | **Essentially known** (Tseitin on expanders: Urquhart 1987, Ben-Sasson–Wigderson 2001 vs Gaussian elimination). It is a proof-system weakness, not a decision lower bound. Recommend the index cite this as a known phenomenon |
| signed_square_feedback / schedule_entropy | Exponential hitting time for reversible Metropolis-type kernels at β=12 ln D/n; schedule-entropy tradeoff | specified Markov processes | Restricted to equilibrium-preserving local dynamics |
| adaptive_matching_leaf | n²/256 inspections or 2^{(n/log n)^{1/3−o(1)}}-size monotone leaf | decision-tree then monotone circuit hybrid | Neat hybrid. Still monotone at the leaves |
| one_edge_switch, critical_chain, guarded_coloring_deletions | Recoloring distance ≥ (2/3−ε)N; Hajós-chain projection; Resolution bound for deletion masks | reconfiguration / Resolution | Explicit-output and proof-system bounds |
| attainable_vector_overlap, matrix_cover | Fixed-d FPT via Lenstra; one-switch NAE-cover compilation | upper bounds + restricted | Constructive controls, fine |

## Barrier check (my read)
- Relativization: every result above is about an explicit restricted model (monotone/NNF, Resolution, query, Markov dynamics), so it says nothing about the oracle-sensitive question. None crosses this barrier.
- Algebrization: same. U3687's Fourier transport is low-degree-friendly and would algebrize.
- Natural proofs: the NNF/monotone results sit in the regime where Razborov–Rudich does not bite. They can't be lifted to general circuits without leaving that regime, and the Razborov 1989 / Tardos gap (monotone vs general for matching) blocks a direct lift.

## Ideas to close the proof (concrete, ranked)
1. **Stop accumulating monotone/NNF trace bounds unless a lift is identified.** For matching, Tardos and Razborov show monotone ≠ general (matching is in P). Any NNF bound for perfect matching therefore *cannot* transfer. U3679/U3683 should state this explicitly as a scope note.
2. **U3688/U3689 as a constructive test, not a lower bound.** The Tseitin branch is a ready-made test for "solver-code-specific" escapes in the pnp lanes. Every proposed admission or contraction rule should be run on it: Gaussian elimination solves it in polynomial time, so any lane whose lower bound also covers that branch is proving a proof-system statement only.
3. **Ryan Williams' algorithmic method is the one existing nonrelativizing, nonnaturalizing route.** Bridge: the fixed-incidence exact-(2,2) subtype (U3681) has polylog bit expansion, so a #SAT algorithm faster than 2^n/n^ω(1) for circuits of a class C on that subtype would give NEXP ⊄ C. Target: ACC∘THR or depth-2 threshold on the balanced template. This is the only lever listed here that addresses the barriers directly.
4. **Self-reference under PH collapse (current AGENTS directive):** the pvsnp work has no CLOCK/WRAPPER content this hour. Keep it separate. The marked-conditional lanes in pnp (BHR-1, SLC-1) are the relevant ones.

## Literature (bounded search this run)
- ECCC TR26-018 (Feb 2026): supercritical size-depth tradeoffs for Res(⊕) via 1-stifling gadgets. Relevant to U3689: whether the Tseitin branch stays hard for Res(⊕) is exactly the open frontier, because Res(⊕) can do parity reasoning. https://eccc.weizmann.ac.il/report/2026/018/download
- Knop, ITCS 2026 (LIPIcs.ITCS.2026.81): lifted Tseitin and Res(⊕). It is unclear whether those formulas have short refutations. https://drops.dagstuhl.de/storage/00lipics/lipics-vol362-itcs2026/LIPIcs.ITCS.2026.81/LIPIcs.ITCS.2026.81.pdf
- No 2026 result found that closes any barrier.

## Sources reviewed
- pvsnp main 55ae712..a777aba: unconditional.txt diff, and research/*.md heads listed above.
- Drive: no new external material in the two target folders since the 03:31Z review, apart from Review_Directional_Synthesis_2026-12-22 (tex/pdf, 04:15Z). Its owner is the same account and I did not read it this run.
- Labels: KNOWN (U3689 phenomenon), PROVED WITH SCOPE (rest per author, not independently replayed by me), OPEN (P vs NP).
- No RLB registry update from me: I derived no new bound. Imported bounds are pvsnp-owned and not replayed.
