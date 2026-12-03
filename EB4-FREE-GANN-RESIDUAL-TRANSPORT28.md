# EB4-FREE-GANN-RESIDUAL-TRANSPORT28: Residual occupancy dimension after free #EO and 4-ary Holant collapse under free GANN on STRICT-EB4-v1

**Research date:** 3 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 27), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, #EO FP^NP vs #P dichotomy (Meng-Wang-Xia arXiv:2502.02012), Holant odd-arity dichotomy (Meng-Wang-Xia-Zheng arXiv:2502.05597 / CCC 2025), 4-ary Holant dichotomy (Huang-Fu arXiv:2609.11175), decision Holant / read-twice classification (Guo-Lu DFU 2017), full complex Holant (Liu-Meng-Wang arXiv:2610.00081), TR26-355 SDP lower bounds (Kothari-Lin), TR26-356 MAX-SAT approximation, PATTERN_MECHANISM_COVERAGE.md, CURRENT_HANDOFF / AGENTS.md 2026-12-03  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, pure ExactTwo / even Δ-matroid residuals (via free matching), and all #EO / 4-ary Holant tractable cases identified by the recent dichotomies on the strict signed E/B NP-complete model. On source-authenticated planted residuals obtained via the RT01 reduction from adversarial 3-CNF, the residual occupancy dimension after free affine and pure-matching collapse remains linear. An attempted amplification that embeds the residual ExactTwo supports into the newly classified #EO or 4-ary Holant frameworks does not force superpolynomial charged transport: free matching absorbs pure EO components, pure-function universal collapse recovers deterministic residuals by whole-run replay, and the quadratic matching upper bound realized after the free quotient is preserved. Mixed integer-occupancy residuals that escape the tractable cases of the dichotomies still require residual synchronization of incompressible configuration maps. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (#EO dichotomy Meng-Wang-Xia arXiv:2502.02012, odd-arity Holant Meng et al. arXiv:2502.05597, Huang-Fu 4-ary arXiv:2609.11175, decision Holant Guo-Lu, TR26-355/356, prior residual transport series through 27), construction attempt on residual occupancy dimension after free #EO / 4-ary collapse for amplification, obstacle identification on free matching absorption of pure EO and matching upper bound, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

STRICT-EB4-v1 is NP-complete by the explicit RT01 reduction reconstructed in the EB4 model (pvsnp 64e33a87). The reduction encodes 3-SAT via relative NAE4 realized as dual B4 nodes with unique integer slacks, E4 carrier synchronization by paths or private K5-minus-edge gadgets, and exact bidirectional witness maps. Pure equality networks with signed edges reduce to linear equations over GF(2) and are solvable by free exact Gaussian elimination after gauge fixing.

Meng-Wang-Xia (arXiv:2502.02012) establish an FP^NP versus #P dichotomy for #EO (counting weighted Eulerian orientations / exact occupancy). Guan-Shao-Shi subsequently place the easy side in FP. Meng-Wang-Xia-Zheng (arXiv:2502.05597, CCC 2025) extend this to a Holant dichotomy whenever a non-trivial odd-arity signature is present. Huang-Fu (arXiv:2609.11175) classify complex-valued 4-ary Holant via stable subgroup sequences of SL(2,C). Decision Holant remains equivalent to read-twice Boolean CSP (Guo-Lu); pure ExactTwo_4 is an even Δ-matroid and is absorbed by free matching (blossom algorithms). These dichotomies classify counting hardness for pure occupancy signatures but do not transfer a free decision algorithm to the mixed residual that survives after the free equality quotient on STRICT-EB4-v1 instances produced by the RT01 reduction.

TR26-355 (Kothari-Lin) gives exponential SDP extended-formulation lower bounds for CSPs supporting pairwise uniform distributions. TR26-356 rules out 7/8-approximations for MAX SAT under UGC and P≠NP for k≥5. Free poly-dimensional attention can simulate poly-size SDP or threshold aggregates but does not freely resolve global incompressible residual maps.

Repository: series through TRANSPORT27 isolates the residual map-compatibility transport and notes that favorable grouping/tree acquisition remains charged. No intervening document supplies free residual-dimension collapse or closes DYNAMIC-COMPATIBILITY-OBLIGATION1 for superpolynomial amplification. Issue #328 remains the shared certificate bus.

## 2. Construction attempt

Grant free: unlimited poly-dimensional attention, unlimited random access, exact GE, exact 2-SAT, poly-depth global attention on any poly-size STRICT-EB4-v1 instance of encoded length N.

1. Free GE collapses all E4 and signed-transport parity equations to a single free bit per connected component (or immediate contradiction). Gauge symmetry permits fixing one port per component to 0.
2. Free matching absorbs all pure ExactTwo / even Δ-matroid residual components (blossom algorithms run in polynomial time under free random access). Free 2-SAT resolves all pure binary projections.
3. The #EO and 4-ary Holant dichotomies identify the tractable pure-occupancy cases; free resources evaluate those components exactly.

**Attempted amplification.** Start from an ordered proper 3-CNF family of size m = Θ(N) on n = Θ(N) variables with linear residual free dimension after affine projection (as in prior charged-transport documents). Apply the RT01 reduction: common complement anchor f, NAE4 gadgets realized by two B4 with unique slacks, duplicated for even occurrence, synchronized by E4 paths, and simplicity enforced by private K5-minus-edge E gadgets. The resulting signed E/B network has encoded length O(N log N) and is equivalent. After free GE and free pure-matching collapse, the residual occupancy supports on the surviving carriers retain linear dimension. The residual map from shared carrier values to admissible 2-subsets is an incompressible high-entropy function of the source assignment. Embedding this residual into the #EO or 4-ary Holant frameworks places it outside the tractable cases of the dichotomies; free resources absorb only the pure components, leaving the mixed residual map-compatibility intact.

## 3. Obstacles

- Matching upper bound after free quotient remains quadratic (via free matching on the residual pure-B or interface graphs). No superpolynomial separation is forced by the residual alone under the free resources.
- Pure-function universal collapse: any deterministic residual is a pure function of the original input; whole-run replay and free local solves recover it without additional charged transport beyond what the free resources already provide.
- #EO / 4-ary Holant dichotomies absorb pure ExactTwo and tractable occupancy signatures via free matching or free GE; they do not yield a free algorithm for the mixed residual that encodes the original NP-complete joint compatibility via RT01.
- SDP lower bounds (TR26-355) and approximation hardness (TR26-356) confirm that poly-size free attention/SDP aggregates cannot freely resolve the global residual on adversarial instances.

## 4. Isolation of the remaining resource

The mathematical resource that must still scale on adversarial E/B instances (and thus on adversarial k-SAT via the RT01 reduction) is the physical co-location or charged crossing transport of incompressible residual configuration maps for the integer occupancy constraints. Free poly-dimensional attention and free matching represent local comparisons and pure EO components differently but do not escape the synchronization/compatibility bottleneck for the global residual map when the residual dimension is linear and the favorable grouping is not free.

DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification of this residual transport.

## 5. Conclusion

No unrestricted superpolynomial claim. P vs NP OPEN. Next candidate: seek an explicit infinite family of source-authenticated planted E/B instances in which the residual occupancy dimension after free #EO / 4-ary / matching collapse is linear and the residual map is information-theoretically incompressible under charged transport, or a residual that escapes both free matching and pure-function collapse while remaining outside all known tractable cases of the Holant dichotomies.

**Checksum / provenance:** constructed 2026-12-03 from TRANSPORT27 series + fresh literature (#EO Meng-Wang-Xia arXiv:2502.02012, odd-arity Holant arXiv:2502.05597, Huang-Fu 4-ary arXiv:2609.11175, decision Holant Guo-Lu, TR26-355/356). No new computational lower bound recorded; RLB registry unchanged. Independent reconstruction requested via issue #328.
