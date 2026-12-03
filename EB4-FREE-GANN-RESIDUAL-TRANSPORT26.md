# EB4-FREE-GANN-RESIDUAL-TRANSPORT26: Decision-Holant residual occupancy compatibility under free GANN on STRICT-EB4-v1

**Research date:** 3 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 25), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, decision Holant survey (Guo-Lu DFU 2017), full complex Holant dichotomy (Liu-Meng-Wang arXiv:2610.00081), 4-ary Holant (Huang-Fu arXiv:2609.11175), TR26-355 SDP lower bounds (Kothari-Lin), TR26-356 MAX-SAT approximation, PATTERN_MECHANISM_COVERAGE.md, CURRENT_HANDOFF / AGENTS.md 2026-12-03  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, zero-separating linear syndromes on verified affine covers, and exact least-shared-interface computation for any *supplied* fixed grouping on the strict signed E/B NP-complete model. On source-authenticated planted residuals, favorable grouping/tree acquisition remains charged. An attempted residual compatibility condition derived from the decision-Holant classification (equivalent to Boolean CSP with each variable appearing at most twice) on residual ExactTwo occupancy supports after the free equality quotient does not force superpolynomial charged transport: pure ExactTwo / even Δ-matroid residuals are absorbed by free matching (blossom algorithms), the matching upper bound realized after the free quotient remains quadratic, pure-function universal collapse prevents recovery of the residual map from original ports alone only in the sense already established, and mixed integer-occupancy residuals that escape the Δ-matroid / affine / binary tractable cases still require residual synchronization of incompressible configuration maps. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (decision Holant / read-twice CSP classification Guo-Lu, full complex Holant dichotomy arXiv:2610.00081, Huang-Fu 4-ary, ECCC TR26-355 SDP, TR26-356 MAX-SAT, prior residual transport series through 25), construction attempt on decision-Holant residual map-compatibility for amplification, obstacle identification on free matching absorption of pure ExactTwo residuals and matching upper bound, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

STRICT-EB4-v1 is NP-complete by the explicit RT01 reduction reconstructed in the EB4 model (pvsnp 64e33a87, Theorem on strict signed E4/B4 feasibility). The reduction encodes 3-SAT via relative NAE4 realized as dual B4 nodes with unique integer slacks, E4 carrier synchronization by paths or private K5-minus-edge gadgets, and exact bidirectional witness maps. Pure equality networks with signed edges reduce to linear equations over GF(2) and are solvable by free exact Gaussian elimination after gauge fixing (Lemma on gauge symmetry). Integer occupancy (B4: sum of four bits exactly two) is the nonlinear residual.

Decision Holant(F) is equivalent to CSP where each variable appears at most twice (Guo-Lu survey, DFU Vol. 7). Its Boolean classification remains partially open: if all relations are Δ-matroids then certain cases (even Δ-matroids) are polynomial via matching; otherwise hardness reduces to ordinary CSP. ExactTwo_4 is an even-weight / Δ-matroid signature; pure ExactTwo networks on four-regular graphs are solvable by free matching (blossom / Edmonds). Recent full complex-valued Boolean Holant dichotomies (Liu-Meng-Wang arXiv:2610.00081; Huang-Fu arXiv:2609.11175 for 4-ary base cases) classify counting hardness for mixed signatures but do not transfer a free decision algorithm to the residual after the equality quotient has already been freely collapsed.

TR26-355 (Kothari-Lin): exponential lower bounds on SDP extended formulations for CSPs whose predicates support pairwise uniform distributions (including certain ExactTwo-related predicates). Poly-size SDPs cannot beat random thresholds. TR26-356: no 7/8-approximation for MAX SAT under UGC and P≠NP for k≥5. Free poly-dimensional attention can simulate poly-size SDP or threshold aggregates but does not freely resolve global incompressible residual maps.

Repository: series through TRANSPORT25 isolates the residual map-compatibility transport; no intervening document supplies free favorable grouping/tree acquisition or closes DYNAMIC-COMPATIBILITY-OBLIGATION1 for superpolynomial amplification. AGENTS.md (2026-12-03) retains the free-GANN residual focus and P vs NP OPEN status. Issue #328 remains the shared certificate bus.

## 2. Construction attempt

Grant free: unlimited poly-dimensional attention, unlimited random access, exact GE, exact 2-SAT, poly-depth global attention on any poly-size STRICT-EB4-v1 instance of encoded length N.

1. Free GE collapses all E4 and signed-transport parity equations to a single free bit per connected component (or immediate contradiction). Gauge symmetry permits fixing one port per component to 0.
2. Free 2-SAT and matching resolve all pure binary projections and all local ExactTwo fibers of individual B4 vertices (constant-size enumeration of the six legal words). Pure ExactTwo residual graphs after the quotient are absorbed by free blossom matching.
3. Poly-depth attention can compute and broadcast every local fiber, every low-width interface, every affine hull, and every pure matching component on any poly-size residual.

**Attempted amplification.** After the free equality quotient, the residual is a collection of ExactTwo occupancy supports on the surviving carriers. Embed this residual into a decision-Holant instance with ExactTwo signatures (read-twice CSP). For planted adversarial carriers, the residual map from shared carrier values to admissible 2-subsets is an incompressible permutation or high-entropy function of the source assignment. When the residual escapes the pure Δ-matroid / affine / binary tractable cases, free matching and free GE absorb only the local or pure components; deciding global joint consistency still requires charged co-location of the residual configuration maps when the favorable grouping or tree is not supplied in advance.

## 3. Obstacles

- Matching upper bound after free quotient remains quadratic (via free matching on the residual pure-B or interface graphs). No superpolynomial separation is forced by the residual alone under the free resources.
- Pure-function universal collapse: any deterministic residual is a pure function of the original input; whole-run replay and free local solves recover it without additional charged transport beyond what the free resources already provide.
- Decision Holant / read-twice classification absorbs pure ExactTwo and even Δ-matroid residuals via free matching; it does not yield a free algorithm for the mixed residual that encodes the original NP-complete joint compatibility.
- Full complex Holant dichotomies classify counting hardness but do not supply a decision algorithm that collapses the residual map-compatibility after the free quotient.
- SDP lower bounds (TR26-355) and approximation hardness (TR26-356) confirm that poly-size free attention/SDP aggregates cannot freely resolve the global residual on adversarial instances.

## 4. Isolation of the remaining resource

The mathematical resource that must still scale on adversarial E/B instances (and thus on adversarial k-SAT via the RT01 reduction) is the physical co-location or charged crossing transport of incompressible residual configuration maps for the integer occupancy constraints. Free poly-dimensional attention represents local comparisons and pure matching components differently but does not escape the synchronization/compatibility bottleneck for the global residual map when the favorable grouping is not free.

DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification of this residual transport.

## 5. Conclusion

No unrestricted superpolynomial claim. P vs NP OPEN. Next candidate: seek a charged nonclassical descriptor that contracts under free GANN resources while forcing superpolynomial residual map-compatibility on an explicit infinite family of source-authenticated planted E/B instances, or a residual that escapes both free matching and pure-function collapse.

**Checksum / provenance:** constructed 2026-12-03 from TRANSPORT25 series + fresh literature (decision Holant Guo-Lu, full Holant arXiv:2610.00081, Huang-Fu, TR26-355, TR26-356). No new computational lower bound recorded; RLB registry unchanged. Independent reconstruction requested via issue #328.
