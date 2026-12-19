# DYNAMIC-COMPATIBILITY-OBLIGATION1-POST-COLOCATION-MA-RESIDUAL-COLLAPSE1

**Research date:** 18 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, DYNAMIC-COMPATIBILITY-OBLIGATION1-POST-COLOCATION-SOURCE-AUTH-COLLAPSE1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Williams–Xi TR26-378, Varlamov TR26-380, Manoharan residual compression  
**Status:** PROVED/EXACT collapse. Every deterministic source-authenticated residual obligation revealed after a charged co-location sweep, whose information is a pure function of the original input blocks and machine, and whose verification uses a short non-interactive MA proof for time-space computation, collapses under free local solves (including free 2^{o(n)} counting, poly-dimensional attention, exact GE, exact 2-SAT, residual compression, and free absorption of short MA verification) and the universal co-location ceiling A*_b. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible when post-co-location local computation is free. The mathematical resource that must still scale on adversarial k-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if local post-co-location computation is charged. P vs NP OPEN.  
**Review:** Literature search for short MA protocols and residual constructions, attempted post-co-location MA-verified residual family, obstacle identification via pure-function collapse, free local solves and co-location ceiling, repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (18 December 2026): Williams–Xi ECCC TR26-378 constructs short non-interactive MA proofs for time-T space-T^{o(1)} computations that are doubly-efficient (Merlin near T, Arthur poly-less than T; special case T^{3/4+o(1)}). Already absorbed as free verification in prior residual notes. Varlamov TR26-380 and Manoharan residual compression already absorbed. Recent residual-caching and gated equality analyses confirm pure-function residuals are recoverable by free local solves. No prior construction yields a source-authenticated residual that is decision-sensitive after co-location, outside pure functions of the input, and resistant to free local solves plus free short MA verification in the deterministic model.

Repository controls: UNIVERSAL-COLOCATION-CEILING1 establishes the quadratic ceiling under free co-located local computation; PURE-FUNCTION-UNIVERSAL-COLLAPSE1; POST-COLOCATION-SOURCE-AUTH-COLLAPSE1; matching upper bound and static ceiling; free GANN resources leave residual map-compatibility transport at most quadratic. No intervening result closes the obligation for superpolynomial amplification under free local.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local and post-co-location free local solves, plus free absorption of short MA verification (Williams–Xi TR26-378) and residual compression as pure functions:

- Unlimited polynomial-dimensional attention.
- Unlimited random access within and after co-location (no additional local crossing charge when free).
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free block-local and post-co-location 2^{o(n)} #3-SAT oracles.
- Free short non-interactive MA verification for any time-space residual computation.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After a single charged co-location sweep of left and right blocks, derive a source-authenticated residual obligation by applying a fixed pure function (hash or attention embedding or residual cache extraction) to the co-located data, producing a decision-sensitive instance (e.g., a hard k-SAT or occupancy compatibility query) whose answer determines the global map-equality. Supply a short MA proof (length T^{3/4+o(1)}) certifying the residual computation. Claim that free local solves on this residual decide it without additional charged transport beyond the co-location, or that the residual itself requires superpolynomial steps even under free oracles and free MA verification.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The source-authenticated residual and its MA proof transcript are, by construction, pure functions of the original ordered input blocks and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed.

**Obstacle 2 (free local solves and free MA verification).** Free exact GE, exact 2-SAT, poly-dimensional attention, residual compression, free 2^{o(n)} counting oracles, and free absorption of the short MA verification resolve every local fragment and the pure-function residual in time absorbed into the free local model. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps and CM_vis ≤ 4N^{3}/b + O(N^{2}). Super-quadratic amplification is impossible when co-located local computation is free.

**Revision.** The attempted source-authenticated residual with short MA verification collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free. Attention, counting, residual maps, and short MA proofs represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources and post-co-location collapse

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including any claimed 2^{o(n)} counters, residual compression, and short MA verification of residual computations) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

T_A = O_A(N^{2}), CM_phys,A = O_A(N^{3}),

with the orders tight by the matching upper bound and the universal co-location ceiling. This is a concrete test of whether free attention, subexponential counting, residual compression, and short MA verification escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, 2^{o(n)} counting, residual compression) | PASS; resolve pure-function residuals after co-location. |
| Free short MA verification (Williams–Xi TR26-378) | Absorbed; pure-function transcripts collapse. |
| Source-authenticated residual | Pure function of input; collapses under free local solves. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free 2^{o(n)} counting, poly-dimensional attention, residual compression, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention and subexponential counting escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling shows they do not force super-quadratic cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
