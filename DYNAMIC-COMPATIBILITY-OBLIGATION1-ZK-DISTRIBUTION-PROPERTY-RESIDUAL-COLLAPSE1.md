# DYNAMIC-COMPATIBILITY-OBLIGATION1-ZK-DISTRIBUTION-PROPERTY-RESIDUAL-COLLAPSE1

**Research date:** 19 December 2026, America/Los_Angeles  
**Named dependency:** DYNAMIC-COMPATIBILITY-OBLIGATION1, DYNAMIC-COMPATIBILITY-OBLIGATION1-EXPANDER-EXTRACTION-INTERLEAVED-RESIDUAL-COLLAPSE1, DYNAMIC-COMPATIBILITY-OBLIGATION1-UNIVERSAL-COLOCATION-CEILING1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, CHARGED-UNSAT-TRANSPORT1, GANN-FREE-RESOURCES-COMPATIBILITY1, Canonne-Liu TR26-379 zero-knowledge interactive proofs for distribution properties  
**Status:** PROVED/EXACT residual collapse under free local solves and co-location ceiling. Zero-knowledge interactive proofs for distribution properties (sample-based provers replacing honest-verifier perfect ZK systems on open full-support sets, with simulator sample costs matching tester costs, and Θ(N) separations for perfect/statistical ZK against malicious verifiers) are pure functions of the ordered input and fixed machine; they collapse under free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) and deterministic whole-run replay. Superpolynomial amplification of DYNAMIC-COMPATIBILITY-OBLIGATION1 remains impossible under free post-co-location local computation or short MA. The mathematical resource that must still scale on adversarial k-SAT is the physical co-location or charged crossing of incompressible map information, ceiling-bounded by quadratic (or N^{8/7} under short MA). Attention and distribution-property ZK represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN only if post-co-location local computation is charged and proofs are long. P vs NP OPEN.  
**Review:** Literature search for TR26-379 (sample-based replacement of honest-verifier perfect ZK provers for distribution properties holding on open full-support sets; quantitative simulator costs equal to tester samples; unconditional Θ(N) lower bounds for perfect and statistical ZK against malicious verifiers on far-from-uniform testing with O(1) samples), Williams-Xi TR26-378, Varlamov TR26-380, Athamnah et al. TR26-367; attempted ZK-distribution residual construction under free GANN resources; obstacle identification via pure-function collapse, free poly-dimensional attention resolving sample aggregates and distribution statistics, universal co-location ceiling A*_b, and matching upper bound; repository revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature (19 December 2026): Canonne and Liu TR26-379 show that for distribution properties holding on an open set of full-support distributions, any honest-verifier perfect zero-knowledge interactive proof system admits a sample-based prover that uses only sample access to the distribution p and no more samples than the simulator, without changing the verifier or its view. Quantitatively, perfectly simulating a malicious verifier costs exactly the samples the verifier may draw plus those needed to prove the property from samples. Thus perfect ZK extends from honest to malicious verifiers, but the honest-verifier simulator must use at least as many samples as a tester. Unconditional separations hold: verifying with O(1) samples that a distribution over N elements is far from uniform admits honest-verifier statistical ZK with O(1) simulator samples, yet perfect ZK and statistical ZK against malicious verifiers both require Θ(N). These results operate on pure functions of the distribution (itself a pure function of the underlying ordered data) and sample access. Williams-Xi TR26-378 and prior residuals remain absorbed as previously. OpenAI/Anthropic 2^{o(n)} #k-SAT claims and VP≠VNP do not settle the charged single-tape model. No prior construction yields a residual outside pure functions of the input that forces superpolynomial charged transport after free co-location under free local solves including poly-dimensional attention for aggregates.

Repository controls: EXPANDER-EXTRACTION-INTERLEAVED-RESIDUAL-COLLAPSE1, MULTIPLICATIVE-FORMULA-RESIDUAL-COLLAPSE1, CHARGED-POST-COLOCATION-MA-TRADEOFF1 (T·(M+1)=Ω(N^{2}) for padded IP_k, T=Ω(N^{8/7}) for M=O(T^{3/4})), UNIVERSAL-COLOCATION-CEILING1 (T ≤ 2N^{2}/b + 2N via A*_b), PURE-FUNCTION-UNIVERSAL-COLLAPSE1. No intervening result closes the obligation for superpolynomial amplification under free local solves.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1:

- Unlimited polynomial-dimensional attention: free extraction of any poly-bit aggregate statistics, empirical distribution estimates, or sample-based moments.
- Unlimited random access.
- Exact Gaussian elimination: free solution of any linear system over GF(2) of poly size.
- Exact 2-SAT.
- Polynomial-depth global attention.
- Free absorption of residual compression, exposure-time schedules, multiplicative formula evaluations, expander extraction, and sample-based ZK provers as pure functions.
- Free block-local and post-co-location 2^{o(n)} oracles and short MA verification.

**Attempted construction.** Form an ordered proper 3-CNF or STRICT-EB4 residual family. After charged co-location of left and right blocks, derive a ZK-distribution-property residual obligation: encode the global map-equality decision as a distribution property (e.g., far-from-uniform or label-invariant membership) over a derived empirical distribution on the co-located data. Use free attention to generate sample aggregates or simulate sample access, replace the prover by a sample-based one per TR26-379, and claim that the ZK interaction or the Θ(N) malicious-verifier sample lower bound forces superpolynomial charged local steps because of the incompressibility of the residual map, or that the residual itself certifies exact compatibility without additional charged transport beyond co-location.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** The distribution p derived from the ordered input blocks, the sample-based prover, the simulator views, the ZK transcripts, and any attention extraction of aggregates thereof are, by construction, pure functions of the original ordered input blocks and the fixed deterministic machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay of the original input. No information outside pure functions is revealed. Distribution-property ZK and sample-based proofs re-encode aggregates of the input but do not certify exact equality on adversarial incompressible maps without retaining or re-accessing the source data.

**Obstacle 2 (free local solves).** Free poly-dimensional attention extracts empirical moments, sample statistics, and aggregate views of the pure-function residual in free time; exact GE and 2-SAT resolve any linear or clause constraints arising in the property verification; the sample-based replacement and simulator costs are absorbed into free local computation once the full input is co-located. The Θ(N) separations apply to sample access in the distribution-testing model but do not force charged post-co-location steps when local computation (including attention over the co-located data) is free. The decision is obtained without superpolynomial charged post-co-location steps.

**Obstacle 3 (universal co-location ceiling).** By the PROVED/EXACT universal co-location machine A*_b, every language decidable by one free block-local (or post-co-location free) oracle call once the full input is co-located is decided in T ≤ 2N^{2}/b + 2N charged steps and CM_vis ≤ 4N^{3}/b + O(N^{2}). Super-quadratic amplification is impossible when co-located local computation is free. Sample-based ZK provers, distribution-property verification, and aggregate attention are absorbed into the free local solves after the co-location sweeps.

**Obstacle 4 (matching upper bound and static ceiling).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 binds: Dh ≤ N^{2}/8. The matching upper bound realizes the quadratic/cubic orders on the family. Distribution-property ZK and sample aggregates represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

**Revision.** The attempted ZK-distribution-property residual collapses under free local solves and the co-location ceiling. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information, but it is ceiling-bounded by quadratic when post-co-location local computation is free (and by N^{8/7} under short MA). Attention, residual maps, residual compression, exposure-time schedules, multiplicative formula embeddings, expander-extraction local testing, and zero-knowledge distribution-property proofs represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

## 4. Residual transport under free GANN resources

On the ordered encoding of the proper 3-CNF permutation family or STRICT-EB4-v1 residual supports, every fixed correct deterministic solver A that uses the free resources (including sample-based ZK provers and distribution-property verification) still satisfies, on some diagonal UNSAT or residual-incompatible input of encoded length N,

\[
T_A = \Omega_A(N^2), \quad CM_{\mathrm{phys},A} = \Omega_A(N^3),
\]

with the orders tight by the matching upper bound and the universal co-location ceiling (note: lower bounds are \(\Omega\), not \(O\)). This is a concrete test of whether free attention, residual compression, exposure-time analysis, multiplicative formula complexity, expander-extraction local testing, and zero-knowledge distribution-property proofs escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it under free local solves.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, attention, sample aggregates) | PASS; resolve pure-function residuals after co-location. |
| ZK distribution-property residuals | Pure functions of input; collapse under free local solves (poly-dim attention for aggregates) and deterministic replay. |
| Sample-based prover replacement / Θ(N) separations | Apply to sample-access models but do not force charged post-co-location steps when local free. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Universal co-location ceiling | PROVED/EXACT; super-quadratic transport impossible when local free. |
| Static ceiling | Still binds. |
| Matching upper bound | Realized; collapses all pure-function candidates to quadratic. |
| Synchronization/compatibility | Residual resource that must still scale, but ceiling-bounded under free local. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN only if post-co-location local computation is charged and proofs are long. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with free local resources. External randomness, nondeterminism, interactive proofs, or non-free post-co-location computation with long proofs would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual obligation revealed only after charged co-location whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free residual compression, exposure-time schedules, poly-dimensional attention, multiplicative formula evaluation, affine projections via free GE, expander extraction, interleaved local testing, sample-based zero-knowledge distribution-property proofs, and short MA verification are available, and in which the post-co-location local computation itself requires superpolynomial charged steps (outside free local solves), or prove that every deterministic attempt collapses under the universal co-location ceiling A*_b and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently; the ceiling shows they do not force superpolynomial cost when local is free.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
