# DYNAMIC-COMPATIBILITY-OBLIGATION1-EXPANDER-EXTRACTION-INTERLEAVED-RESIDUAL-COLLAPSE1

**Research date:** 19 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-MULTIPLICATIVE-FORMULA-RESIDUAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Athamnah-Harsha-Khanna-Putterman-Shankar-Sudan TR26-367 expander extraction and local testing of interleaved codes  
**Status:** PROVED/EXACT residual collapse under free local solves and co-location ceiling. Expander-extraction and robust local testing residuals for interleaved codes (encoding map-equality via constraint-variable incidence expanders or oblivious agreement locations) are pure functions of the ordered input and fixed machine; they collapse under free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) and deterministic whole-run replay. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible under free post-co-location local computation or short MA. The mathematical resource that must still scale on adversarial k-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic (or N^{8/7} under short MA). Attention and expander embeddings represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for TR26-367 (expander extraction from dense subgraphs of excellent expanders, robust local testability of r-wise interleaved codes of robustly locally testable codes, oblivious agreement on constraint-variable incidence graphs), Williams-Xi TR26-378, Varlamov TR26-380; attempted expander-extraction residual construction under free GANN resources; obstacle identification via pure-function collapse, free exact GE and attention resolving spectral expanders and local views, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (19 December 2026): Athamnah et al. TR26-367 prove that the interleaving of every robustly locally testable code of high distance remains robustly locally testable when the testing graph is sufficiently expanding, with quantitative aspects independent of the interleaving parameter r. A central tool is expander extraction: every adversarially selected Ω(1)-dense subgraph of an excellent expander contains a modestly expanding subgraph on an Ω(1) fraction of the vertices. Applied to constraint-variable incidence graphs that are excellent spectral expanders, this yields an oblivious statement in which agreement locations depend only on failure locations, not on the word symbols. This strengthens local testing but operates on pure functions of the codeword and incidence structure. Williams-Xi TR26-378 and Varlamov TR26-380 remain absorbed as previously. OpenAI/Anthropic 2^{o(n)} #k-SAT claims and VP≠VNP do not settle the charged single-tape model. No prior construction yields a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves including exact GE and spectral extraction.

Repository controls: MULTIPLICATIVE-FORMULA-RESIDUAL-COLLAPSE1, EXPOSURE-TIME-RESIDUAL-COLLAPSE1, CHARGED-POST-COLOCATION-MA-TRADEOFF1 (T·(M+1)=Ω(N^{2}) for padded IP_k, T=Ω(N^{8/7}) for M=O(T^{3/4})), UNIVERSAL-COLOCATION-CEILING1 (T ≤ 2N^{2}/b + 2N via A*_b), PURE-FUNCTION-UNIVERSAL-COLLAPSE1. No intervening result closes the obligation for superpolynomial amplification under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1:

- Unlimited polynomial-dimensional attention: free extraction of any poly-bit aggregate statistics, spectral embeddings, or expander subgraphs.
- Unlimited random access.
- Exact Gaussian elimination: free solution of any linear system over GF(2) of poly size, free resolution of local code constraints and incidence matrices.
- Exact 2-SAT.
- Polynomial-depth global attention.
- Free absorption of residual compression, exposure-time schedules, multiplicative formula evaluations, and expander extraction as pure functions.
- Free block-local and post-co-location 2^{o(n)} oracles and short MA verification.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After charged co-location of left and right blocks, derive an expander-extraction residual obligation: encode the global map-equality decision as membership in an interleaved code or as agreement on a constraint-variable incidence graph that is an excellent spectral expander. Use free attention to extract modestly expanding subgraphs from dense failure sets, free GE to resolve local code constraints on the views, and oblivious agreement locations (dependent only on failure positions) to certify exact compatibility without additional charged transport beyond co-location, or claim that the residual itself forces superpolynomial charged local steps because of the robustness requirements of the interleaved local testing.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The expander-extraction residual, the interleaved code membership, the spectral embeddings of the incidence graph, the oblivious agreement locations, and any attention extraction thereof are, by construction, pure functions of the original ordered input blocks and the fixed deterministic machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed. Expander extraction and local testing re-encode aggregates of the input but do not certify exact equality on adversarial incompressible maps without retaining or re-accessing the source data.

**Obstacle 2 (free local solves).** Free exact GE resolves any poly-size linear constraints from local codes or incidence matrices in free time; poly-dimensional attention extracts spectral statistics and modestly expanding subgraphs from dense sets; exact 2-SAT and free internal linear algebra evaluate the robust local tests on the pure-function residual in time absorbed into the free local model. The robustness and extraction theorems apply to the testing graph but do not force charged steps once the input is co-located and local computation is free. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps and CM_vis ≤ 4N^{3}/b + O(N^{2}). Super-quadratic amplification is impossible when co-located local computation is free. Expander extraction, interleaved local testing, and oblivious agreement are absorbed into the free local solves after the co-location sweeps.

**Obstacle 4 (matching upper bound and static ceiling).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 binds: Dh ≤ N^{2}/8. The matching upper bound realizes the quadratic/cubic orders on the family. Expander embeddings and interleaved code testing represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

**Revision.** The attempted expander-extraction interleaved residual collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free (and by N^{8/7} under short MA). Attention, residual maps, residual compression, exposure-time schedules, multiplicative formula embeddings, and expander-extraction local testing represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including expander extraction and interleaved local testing) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2), \quad CM_{\mathrm{phys},A} = \Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling (note: lower bounds are \(\Omega\), not \(O\)). This is a concrete test of whether free attention, residual compression, exposure-time analysis, multiplicative formula complexity, and expander-extraction local testing escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, attention, expander extraction) | PASS; resolve pure-function residuals after co-location. |
| Expander-extraction / interleaved code residuals | Pure functions of input; collapse under free local solves (exact GE, spectral attention) and deterministic replay. |
| Robust local testability of interleaved codes | Applies to testing graphs but does not force charged post-co-location steps when local free. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, exposure-time schedules, poly-dimensional attention, multiplicative formula evaluation, affine projections via free GE, expander extraction, interleaved local testing, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently; the ceiling shows they do not force superpolynomial cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
