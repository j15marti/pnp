# DYNAMIC-COMPATIBILITY-OBLIGATION1-MULTIPLICATIVE-FORMULA-RESIDUAL-COLLAPSE1

**Research date:** 18 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-EXPOSURE-TIME-RESIDUAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-CHARGED-POST-COLOCATION-MA-TRADEOFF1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Varlamov TR26-380 multiplicative formula lower bounds via affine degree-codimension entropy  
**Status:** PROVED/EXACT residual collapse under free local solves and co-location ceiling. Multiplicative formula residual candidates (encoding map-equality via L^\wedge complexity or affine subspaces of bounded codimension) are pure functions of the ordered input and fixed machine; they collapse under free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) and deterministic whole-run replay. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible under free post-co-location local computation or short MA. The mathematical resource that must still scale on adversarial k-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic (or N^{8/7} under short MA). Attention and multiplicative embeddings represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for TR26-380 (Varlamov, superlinear multiplicative formula lower bounds over F_2 via affine degree-codimension entropy), Williams-Xi TR26-378 short MA, residual compression, exposure-time barriers; attempted multiplicative formula residual construction under free GANN resources; obstacle identification via pure-function collapse, free exact GE and attention resolving affine subspaces, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (18 December 2026): Varlamov TR26-380 proves that the multiplicative formula complexity L^\wedge(f) of Boolean functions over F_2 equals the multiplicative gate count of standard B_2-Formula \circ \oplus (within factor 2 of total gates/leaves), and establishes the first unconditional superlinear lower bound L^\wedge(e_{2^m}) = \Omega(n \sqrt log n) for elementary symmetric polynomials via a Pure Binary Entropy Potential and proportional degree-budget partitioning, yielding affine subspaces of codimension at most \alpha|F| on which deg_{F_2}(F) < 2^{O(1/\alpha^{2})}. This separates formulas from DAGs but relies on free affine leaves and free internal XORs. Williams-Xi TR26-378 constructs short non-interactive MA proofs for time-T space-T^{o(1)} computations with Arthur time T^{3/4+o(1)}. Manoharan residual compression and Zenodo exposure-time barriers identify structural non-compressibility but remain pure-function. OpenAI/Anthropic 2^{o(n)} #k-SAT claims and VP\neq VNP do not settle the charged single-tape model. No prior construction yields a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves including exact GE.

Repository controls: EXPOSURE-TIME-RESIDUAL-COLLAPSE1, CHARGED-POST-COLOCATION-MA-TRADEOFF1 (T·(M+1)=\Omega(N^{2}) for padded IP_k, T=\Omega(N^{8/7}) for M=O(T^{3/4})), UNIVERSAL-COLOCATION-CEILING1 (T \le 2N^{2}/b + 2N via A*_b), PURE-FUNCTION-UNIVERSAL-COLLAPSE1, FREE-GANN-SYNCHRONIZATION-BOTTLENECK1. No intervening result closes the obligation for superpolynomial amplification under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1:

- Unlimited polynomial-dimensional attention: free extraction of any poly-bit aggregate statistics or embeddings.
- Unlimited random access.
- Exact Gaussian elimination: free solution of any linear system over GF(2) of poly size, free affine subspace projections.
- Exact 2-SAT.
- Polynomial-depth global attention.
- Free absorption of residual compression, exposure-time schedules, and multiplicative formula evaluations as pure functions.
- Free block-local and post-co-location 2^{o(n)} oracles and short MA verification.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After charged co-location of left and right blocks, derive a multiplicative formula residual obligation: encode the global map-equality decision as an elementary symmetric polynomial or a function requiring high L^\wedge complexity (Varlamov-style), or as membership in an affine subspace of bounded codimension on which the degree is controlled. Claim that free local solves on this residual (poly-dimensional attention embeddings of the formula, free GE to resolve the affine projections, exact evaluation of the multiplicative circuit) decide exact compatibility without additional charged transport beyond co-location, or that the residual itself forces superpolynomial charged local steps even under free oracles because of the superlinear formula lower bound.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The multiplicative formula residual, the encoding of map-equality as e_{2^m} or any L^\wedge-hard function of the blocks, the affine subspace projections, and any attention embedding thereof are, by construction, pure functions of the original ordered input blocks and the fixed deterministic machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed. The formula complexity re-encodes aggregates of the input but does not certify exact equality on adversarial incompressible maps without retaining or re-accessing the source data.

**Obstacle 2 (free local solves).** Free exact GE resolves any affine subspace of poly codimension in free time, poly-dimensional attention extracts the necessary statistics, exact 2-SAT and free internal XORs (as in the model of TR26-380) evaluate the multiplicative formulas on the pure-function residual in time absorbed into the free local model. The superlinear lower bound applies to the formula size in the free-XOR model but does not force charged steps once the input is co-located and local computation is free. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T \le 2N^{2}/b + 2N charged steps and CM_vis \le 4N^{3}/b + O(N^{2}). Super-quadratic amplification is impossible when co-located local computation is free. Multiplicative formula evaluation and affine projections are absorbed into the free local solves after the co-location sweeps.

**Obstacle 4 (matching upper bound and static ceiling).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 binds: Dh \le N^{2}/8. The matching upper bound realizes the quadratic/cubic orders on the family. Multiplicative embeddings and formula complexity represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

**Revision.** The attempted multiplicative formula residual collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free (and by N^{8/7} under short MA). Attention, residual maps, residual compression, exposure-time schedules, and multiplicative formula embeddings represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including multiplicative formula evaluation and affine projections) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2), \quad CM_{\mathrm{phys},A} = \Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling (note: lower bounds are \(\Omega\), not \(O\)). This is a concrete test of whether free attention, residual compression, exposure-time analysis, and multiplicative formula complexity escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, attention, multiplicative formula eval) | PASS; resolve pure-function residuals after co-location. |
| Multiplicative formula / affine degree-codimension residuals | Pure functions of input; collapse under free local solves (exact GE) and deterministic replay. |
| Superlinear L^\wedge lower bounds | Apply in free-XOR model but do not force charged post-co-location steps when local free. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, exposure-time schedules, poly-dimensional attention, multiplicative formula evaluation, affine projections via free GE, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently; the ceiling shows they do not force superpolynomial cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
