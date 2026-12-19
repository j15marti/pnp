# DYNAMIC-COMPATIBILITY-OBLIGATION1-EXPOSURE-TIME-RESIDUAL-COLLAPSE1

**Research date:** 18 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-CHARGED-POST-COLOCATION-MA-TRADEOFF1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Manoharan Preprints.org 202612.0693 residual compression, Zenodo exposure-time structural barriers (records 18280630 / 18289464)  
**Status:** PROVED/EXACT residual collapse under free local solves and co-location ceiling. Exposure-time and residual-incomparability candidates are pure functions of the ordered input and fixed machine; they collapse under free GANN resources and deterministic whole-run replay. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible under free post-co-location local computation or short MA. The mathematical resource that must still scale on adversarial k-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic (or N^{8/7} under short MA). Attention, residual maps, residual compression, and exposure-time schedules represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for residual compression (Manoharan 202612.0693), exposure-time structural barriers (Zenodo), ETH-refuting 2^{o(n)} claims, VP≠VNP, and Williams–Xi short MA (TR26-378); attempted exposure-time residual construction under free GANN resources; obstacle identification via pure-function collapse, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (December 2026): Manoharan Preprints.org 202612.0693 analyzes residual-caching search; Lean-verified bound of at most 1 + 2m·2^b tasks under boundary size b, with a gated equality family having 2^m incomparable residuals under one order and at most 6m+3 tasks under another. Zenodo records on exposure time (e.g., 18280630, 18289464) formalize structural non-compressibility: any deterministic transcript of length L certifies elimination of at most O(L) candidates; Exposure Time No-Mass-Determination Theorem; exploration preservation under reductions. These identify necessary conditions for separation but do not establish unrestricted superpolynomial lower bounds. OpenAI/Anthropic October 2026 2^{o(n)} #3-SAT claims (ETH false) remain superpolynomial. Anthropic/OpenAI November 2026 VP ≠ VNP over every field (Lean-checked) does not settle P vs NP. Williams–Xi TR26-378 short non-interactive MA proofs (Arthur T^{3/4+o(1)}) absorbed as pure-function verification. No prior construction yields a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves.

Repository controls: CHARGED-POST-COLOCATION-MA-TRADEOFF1 (T·(M+1)=Ω(N^2) for padded IP_k, T=Ω(N^{8/7}) for M=O(T^{3/4})); UNIVERSAL-COLOCATION-CEILING1 (T ≤ 2N^{2}/b + 2N via A*_b); PURE-FUNCTION-UNIVERSAL-COLLAPSE1; all prior residual transport series. No intervening result closes the obligation for superpolynomial amplification under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1:

- Unlimited polynomial-dimensional attention.
- Unlimited random access.
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free absorption of residual compression, residual caching, and exposure-time schedules as pure functions.
- Free block-local and post-co-location 2^{o(n)} #3-SAT oracles.
- Free short non-interactive MA verification.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After charged co-location of left and right blocks, derive an exposure-time residual obligation: a gated equality or residual-caching frontier (Manoharan-style) whose pairwise incomparable residuals or delayed exposure of contradictions (Zenodo exposure time) encode the global map-equality decision. Claim that free local solves on this residual (attention embeddings of residual frontiers, residual compression to polynomial tasks, exposure-time schedule) decide exact compatibility without additional charged transport beyond co-location, or that the residual itself forces superpolynomial charged local steps even under free oracles.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The exposure-time residual, residual-caching frontier, gated equality schedule, and any compression thereof are, by construction, pure functions of the original ordered input blocks and the fixed deterministic machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed. Residual incomparability and delayed exposure re-encode aggregates of the input but do not certify exact equality on adversarial incompressible maps without retaining or re-accessing the source data.

**Obstacle 2 (free local solves).** Free exact GE, exact 2-SAT, poly-dimensional attention, residual compression (to O(m 2^b) tasks), and free 2^{o(n)} counting oracles resolve every local fragment and the pure-function residual in time absorbed into the free local model. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps and CM_vis ≤ 4N^{3}/b + O(N^{2}). Super-quadratic amplification is impossible when co-located local computation is free. Exposure-time schedules and residual compression are absorbed into the free local solves after the co-location sweeps.

**Obstacle 4 (matching upper bound and static ceiling).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 binds: Dh ≤ N^{2}/8. The matching upper bound realizes the quadratic/cubic orders on the family. Residual compression and exposure time represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

**Revision.** The attempted exposure-time residual collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free (and by N^{8/7} under short MA). Attention, residual maps, residual compression, and exposure-time schedules represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including residual compression and exposure-time schedules) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2), \quad CM_{\mathrm{phys},A} = \Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling (note: lower bounds are \(\Omega\), not \(O\)). This is a concrete test of whether free attention, residual compression, and exposure-time analysis escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, residual compression, exposure schedules) | PASS; resolve pure-function residuals after co-location. |
| Residual-caching / gated equality frontiers | Pure functions of input; collapse under free local solves and deterministic replay. |
| Exposure-time structural barriers | Identify necessary conditions but are pure-function re-encodings; do not force superpolynomial charged steps when local free. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, exposure-time schedules, poly-dimensional attention, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently; the ceiling shows they do not force superpolynomial cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
