# DYNAMIC-COMPATIBILITY-OBLIGATION1-MULTI-STREAM-RESIDUAL-BIAS-COLLAPSE1

**Research date:** 19 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, UNIVERSAL-COLOCATION-CEILING1, GANN-FREE-RESOURCES-COMPATIBILITY1, prior residual collapses (communication-map, multiplicative formula, continuous CoT, oscillator equilibration)  
**Status:** PROVED/EXACT residual collapse under free local solves and co-location ceiling. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible under free post-co-location local computation. The mathematical resource that must still scale on adversarial $k$-SAT is the residual map-compatibility transport of incompressible configuration information, ceiling-bounded by quadratic. Multi-stream residual constants, gate-limited stream biases, and poly-dimensional attention represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for multi-stream residual bias (arXiv:2612.18878), sparse attention mass bounds, and recent ECCC MA protocols (TR26-378); attempted residual from stream constants and lowest-gate bias channels; obstacle identification via pure-function collapse, free GANN local solves, and universal co-location ceiling $A^*_b$; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (19 December 2026): Multi-Stream Residuals Carry Their Own Bias (arXiv:2612.18878) shows that in gated residual models (e.g., Qwen3.8-Flash-Next) the stream with the lowest read gate is the most costly to ablate; its token-mean constant acts largely as a bias (removal costs 4.09 nats, fixed-vector replacement 0.08). Gate/write networks lack bias terms and read every stream directly; the read gate limits only block input. Eight public multi-stream models and Raon-1 mini rely on stream constants. Skipping small relative writes has no cost; explicit bias learning rate reduces reliance. This is an architectural bias mechanism in residual streams, not a decision lower bound. Canopy (arXiv:2612.21620) gives coarse-to-fine mass bounds for sparse attention but remains pure-function approximation. TR26-378 constructs short non-interactive MA proofs for time-space computations with $T^{3/4+o(1)}$ Merlin/Arthur, breaking a quadratic barrier in restricted models but not settling P vs NP. OpenAI/Anthropic October 2026 $2^{o(n)}$ #3-SAT claims (ETH refutation) and November VP $\neq$ VNP remain superpolynomial. No prior construction yields a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves.

Repository controls: PURE-FUNCTION-UNIVERSAL-COLLAPSE1; UNIVERSAL-COLOCATION-CEILING1 (quadratic ceiling under free co-located local); COMMUNICATION-MAP-RESIDUAL-COLLAPSE1 and prior DYNAMIC-COMPATIBILITY-OBLIGATION1 series. No intervening result closes the obligation for superpolynomial amplification under free local.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 restricted to block-local and post-co-location free local solves, plus free absorption of residual compression as pure functions:

- Unlimited polynomial-dimensional attention (arbitrary head dimension $d=\mathrm{poly}(N)$, arbitrary heads).
- Unlimited random access within and after co-location (no additional local crossing charge when free).
- Exact Gaussian elimination and exact 2-SAT.
- Polynomial-depth global attention.
- Free block-local and post-co-location $2^{o(n)}$ #3-SAT oracles.

**Attempted construction.** Form an ordered proper 3-CNF or residual family encoded as multi-stream residual tokens with learned gates. After a single charged co-location sweep, derive a source-authenticated residual obligation by extracting the stream constants (token-means) and lowest-gate bias channel from the co-located residual streams. Claim that the bias constant or gate-limited stream encodes a decision-sensitive compatibility query (hard $k$-SAT residual or occupancy map) whose answer determines global map-equality, and that free local solves cannot recover it without additional charged transport.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The multi-stream residual constants, gate statistics, bias vectors, and any induced stream alignments are, by construction, pure functions of the original ordered input blocks (residual stream tokens, gate parameters) and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed.

**Obstacle 2 (free local solves).** Free exact GE extracts any low-rank bias alignments or solves linear systems over the residual streams; poly-dimensional attention computes all bilinear aggregates for stream means, gate statistics, and constant extractions in one shot; exact 2-SAT decides local fan-out or implication constraints inside the streams; poly-depth global attention equilibrates the multi-stream map without sequential cost. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine $A^*_b$, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in $T \le 2N^2/b + 2N$ charged steps and $CM_{\mathrm{vis}} \le 4N^3/b + O(N^2)$. Super-quadratic amplification is impossible when co-located local computation is free. The static multi-stream bias is ceiling-bounded by the attention operator capacity.

**Revision.** The attempted multi-stream residual-bias residual collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free. Attention, multi-stream residual constants, and gate-limited biases represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or residual supports, every fixed correct deterministic solver $A$ that uses the free resources (including any claimed multi-stream bias extraction, residual compression, and $2^{o(n)}$ counters) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length $N$,

\[
T_A = \Omega_A(N^2), \quad CM_{\mathrm{phys},A} = \Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling. This is a concrete test of whether free attention, multi-stream residual biases, and subexponential counting escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, $2^{o(n)}$ counting, residual compression) | PASS; resolve pure-function residuals after co-location. |
| Multi-stream residual-bias residual (constants, lowest-gate channels) | Pure function of input; collapses under free local solves. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free $2^{o(n)}$ counting, poly-dimensional attention, residual compression, and multi-stream bias extraction are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling $A^*_b$ and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention and multi-stream residual constants escape the synchronization/compatibility bottleneck or merely represent it differently; the ceiling shows they do not force superpolynomial cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
