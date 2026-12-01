# EB4-FREE-GANN-RESIDUAL-TRANSPORT18: Residual occupancy-map compatibility under free GANN on STRICT-EB4-v1

**Research date:** 1 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 17), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, Holant 4-ary dichotomies (Huang-Fu arXiv:2609.11175, Liu-Meng-Wang arXiv:2610.00081), TR26-354 negation bounds (Kardes), PATTERN_MECHANISM_COVERAGE.md, CURRENT_HANDOFF 2026-12-01  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, zero-separating linear syndromes on verified affine covers, and exact least-shared-interface computation for any *supplied* fixed grouping on the strict signed E/B NP-complete model. On source-authenticated planted residuals, favorable grouping/tree acquisition remains charged. An attempted residual compatibility condition derived from recent Holant dichotomies and negation-limited circuit lower bounds on residual occupancy supports after the free equality quotient does not force superpolynomial charged transport: the matching upper bound realized after the free quotient remains quadratic, pure-function universal collapse prevents recovery of the residual map from original ports alone only in the sense already established, and mixed integer-occupancy residuals are not absorbed by free attention or free linear algebra without residual synchronization. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC TR26-354, Holant dichotomies Huang-Fu and Liu et al. 2026, prior residual transport series), construction attempt on Holant/negation-limited residual map-compatibility for amplification, obstacle identification on free GE/attention absorption of affine residuals and matching upper bound, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

- RT01 / STRICT-EB4-v1 (pvsnp 64e33a87): explicit polynomial reduction from 3-SAT to strict signed four-regular E4/B4 feasibility. E4 = all-equal, B4 = exact integer sum 2 on four ports, signed XOR edges. NP-complete even without free constants or parallel edges.
- Prior series (TRANSPORT1–17): free resources collapse the equality quotient (via free GE after gauge fixing) and local B4 fibers / binary projections (via free 2-SAT / matching). Residual is map-compatibility of integer occupancy supports across shared carriers.
- Holant framework: decision and counting dichotomies for 4-ary signatures (Huang-Fu arXiv:2609.11175; full complex Boolean Holant arXiv:2610.00081). Mixed equality + ExactTwo signatures are typically #P-hard for counting; decision tractability does not transfer to the mixed residual after free quotient.
- TR26-354 (Kardes): nearly optimal negation bounds for monotone functions. Negation-limited circuits do not absorb the non-monotone residual occupancy map without additional synchronization cost.
- Repository: DYNAMIC-COMPATIBILITY-OBLIGATION1 OPEN; PURE-FUNCTION-UNIVERSAL-COLLAPSE1 shows deterministic residuals are pure functions of the original input and collapse under free local solves and whole-run replay.

## 2. Construction attempt

Grant free: unlimited poly-dimensional attention, unlimited random access, exact GE, exact 2-SAT, poly-depth global attention.

1. Free GE collapses all E4 and signed-transport parity equations to a single free bit per connected component (or immediate contradiction). Gauge symmetry (Lemma in model) permits fixing one port per component to 0.
2. Free 2-SAT and matching resolve all pure binary projections and all local ExactTwo fibers of individual B4 vertices once their four-port supports are enumerated (constant size).
3. Poly-depth attention can compute and broadcast every local fiber, every low-width interface, every affine hull, and every pure matching component on any poly-size residual.

**Attempted amplification.** Embed residual occupancy supports (the admissible 2-subsets of ports on each B4 after free quotient) into a Holant-style or negation-limited comparison. For planted adversarial carriers, the residual map from shared carrier values to admissible occupancy patterns is an incompressible permutation or high-entropy function of the source assignment. Free attention re-encodes local supports and compressed zero tests but does not eliminate the need for charged co-location of the residual configuration maps when the grouping or tree acquisition is not supplied in advance.

## 3. Obstacles

- Matching upper bound after free quotient remains quadratic (via free matching on the residual pure-B or interface graphs). No superpolynomial separation is forced by the residual alone under the free resources.
- Pure-function universal collapse: any deterministic residual is a pure function of the original input; whole-run replay and free local solves recover it without additional charged transport beyond what the free resources already provide.
- Holant dichotomies classify counting hardness for mixed signatures but do not yield a decision lower bound transferable to unrestricted algorithms once equality has been freely quotiented.
- Negation-limited monotone circuits (TR26-354) do not absorb the integer occupancy residual without residual synchronization; the free GE already handles the affine part.

## 4. Isolation of the remaining resource

The mathematical resource that must still scale on adversarial E/B instances (and thus on adversarial k-SAT via the RT01 reduction) is the physical co-location or charged crossing transport of incompressible residual configuration maps for the integer occupancy constraints. Free poly-dimensional attention represents local comparisons differently but does not escape the synchronization/compatibility bottleneck for the global residual map when the favorable grouping is not free.

DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification of this residual transport.

## 5. Conclusion

No unrestricted superpolynomial claim. P vs NP OPEN. Next candidate: seek a charged nonclassical descriptor that contracts under free GANN resources while forcing superpolynomial residual map-compatibility on an explicit infinite family of source-authenticated planted E/B instances.

**Checksum / provenance:** constructed 2026-12-01 from TRANSPORT17 series + fresh literature (TR26-354, Holant 2026 dichotomies). No new computational lower bound recorded; RLB registry unchanged.
