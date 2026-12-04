# EB4-FREE-GANN-RESIDUAL-TRANSPORT33: Residual multi-carrier occupancy map-compatibility after free equality quotient and Holant/tractability collapse under free GANN on STRICT-EB4-v1

**Research date:** 4 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 32), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, full complex Holant dichotomy (Liu-Meng-Wang arXiv:2610.00081), C2 SO(3) Holant (Zhou arXiv:2611.24236), #CSP strong-balance dichotomies, CURRENT_HANDOFF / AGENTS.md 2026-12-04, ISSUE_ROUTING.md  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, pure ExactTwo / even Δ-matroid residuals (via free matching), and all tractable pure-occupancy cases identified by Holant dichotomies and strong-balance #CSP criteria on the strict signed E/B NP-complete model. On source-authenticated planted residuals obtained via the RT01 reduction from adversarial 3-CNF, residual occupancy supports that escape the Tract predicate remain mixed integer-occupancy maps of linear residual dimension on multiple shared carriers. An attempted free evaluation that embeds residual multi-carrier occupancy maps into free poly-depth global attention for dynamic programming on low-treewidth residual graphs or free matching on dual graphs after the free equality quotient does not force or eliminate superpolynomial charged transport: free resources absorb pure tractable components, pure-function universal collapse recovers deterministic residuals by whole-run replay, free matching preserves the quadratic upper bound, and high-treewidth or incompressible multi-carrier shared data requires charged co-location or transport of residual map-compatibility information. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC latest through TR26-347 / GIR ETH refutation, Holant dichotomies, #CSP strong balance, prior residual transport series through 32), construction attempt on free attention DP / dual-matching residual evaluation for amplification or absorption, obstacle identification on free attention simulation of high-treewidth residuals, pure-function collapse and matching upper bound, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

STRICT-EB4-v1 is NP-complete by the explicit RT01 reduction reconstructed in the EB4 model (pvsnp 64e33a87). The reduction encodes 3-SAT via relative NAE4 realized as dual B4 nodes with unique integer slacks, E4 carrier synchronization by paths or private K5-minus-edge gadgets, and exact bidirectional witness maps. Pure equality networks with signed edges reduce to linear equations over GF(2) and are solvable by free exact Gaussian elimination after gauge fixing. Pure balance networks reduce to prescribed-degree matching.

Full complex Holant and C2 SO(3) Holant dichotomies identify tractable pure-occupancy cases absorbed by free matching or GE. Strong-balance criteria for #CSP (Dyer-Richerby and extensions) give poly-time counting for balanced languages, but mixed integer occupancy after free equality quotient on RT01 residuals does not fall into the strongly balanced class in general.

Fresh ECCC inspection (4 December 2026): TR26-347 (Mazor-Pass GIR) provides an elementary refutation of ETH via geographic information retrieval counting for 3-SAT; this is consistent with prior choose-many and residual collapses under pure-function universal collapse and charged transport, but does not supply a free residual map-compatibility algorithm for mixed occupancy on STRICT-EB4-v1. Later reports address proof complexity, circuit lower bounds and catalytic computation but none treat free poly-dimensional attention, exact GE, exact 2-SAT or poly-depth global attention as free resources on charged models of EB4 residual transport.

Repository controls recover pure-function universal collapse, all prior residual collapses under free GANN resources (including TRANSPORT32 on SDP and circuit lower bounds), matching upper bounds on permutation families, and the open status of DYNAMIC-COMPATIBILITY-OBLIGATION1. No intervening commit closes the residual multi-carrier occupancy map-compatibility obligation for EB4 after the free equality quotient.

## 2. Free-resource model applied after the equality quotient on EB4

Grant a GANN (or equivalent) the free resources on any poly-size EB4 instance of encoded length \(N\):

- Unlimited polynomial-dimensional attention: free extraction of any poly(\(N\))-dimensional embeddings or aggregate statistics of ports, carriers or signed edges.
- Unlimited random access: no local crossing charge for reads inside a block or component.
- Exact Gaussian elimination: free solution of any poly-size linear system over \(\mathbb{F}_2\), covering all equality (E4) constraints after gauge fixing and all affine residuals.
- Exact 2-SAT: free decision and witness extraction for any binary implication or Horn fragment arising from partial B4 projections or signed wires.
- Polynomial-depth global attention: free multi-hop aggregation up to poly depth.

After free GE collapses all E4 equalities (and signed parity), the residual is a collection of B4 exact-sum-2 constraints on the free carriers of the quotient graph. Local B4 projections and pure ExactTwo residuals are absorbed by free matching. Binary fragments are free via 2-SAT. The surviving residual is mixed multi-carrier integer occupancy maps: each residual B-group imposes that the sum of (signed) carrier bits equals 2, with carriers shared across groups.

## 3. Construction attempt: free attention DP on residual treewidth or dual matching

Attempt to decide the residual by free poly-depth global attention simulating dynamic programming over a tree decomposition of the residual incidence graph of carriers and B-groups, or by free matching on a dual graph of local supports.

- If the residual incidence graph has treewidth \(w = O(\log N / \log\log N)\) or better, free attention can fill DP tables of size \(2^{O(w)}\) poly in free time by aggregating local configurations.
- Local supports of each B4 are the 6 legal words; free attention can enumerate and match them against shared carriers via free random access.
- For pure cases, free matching recovers the solution in quadratic time.

On adversarial RT01 residuals from planted 3-CNF, the residual carrier-sharing graph typically has high treewidth (linear in residual dimension on dense clause-variable incidence after quotient), and the occupancy maps are incompressible: the specific integer sum constraints encode arbitrary 3-SAT hard cores that cannot be compressed by free attention aggregates without losing exact compatibility.

## 4. Obstacle: charged multi-carrier map-compatibility transport

Free poly-depth attention can re-encode local multi-carrier supports as embeddings and aggregate statistics, but exact compatibility of integer occupancy numbers across shared carriers requires co-location or transport of the residual map data when the supports are not low-rank or low-treewidth. 

Pure-function universal collapse recovers any deterministic residual by whole-run replay of the free computation, but does not provide a free decision for the original residual when the maps are adversarial. Free matching absorbs only pure ExactTwo / Δ-matroid cases. High-treewidth residuals force either exponential DP tables (not free) or charged transport of the incompressible occupancy maps between distant carriers.

Thus, the residual map-compatibility of integer occupancy supports across multiple shared carriers remains the scaling resource. Free GANN resources collapse the equality quotient and tractable pure fragments but do not eliminate the charged co-location or transport of residual multi-carrier occupancy data on adversarial instances.

## 5. Conclusion and open status

DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification of this residual transport obligation. No unrestricted lower bound is claimed. The construction shows that free attention, GE, 2-SAT and matching do not escape the synchronization/compatibility bottleneck for mixed multi-carrier B4 residuals after the free equality quotient on STRICT-EB4-v1. P vs NP OPEN.

**First OPEN:** universal economical decision-sufficient residual multi-carrier occupancy map-compatibility contraction or charged transport bound with fixed polynomial aggregate cost in original N under free GANN resources.

No ETH/SETH, no unrestricted inference, preserve release gate. Route via STRUCTURE lane (#330) and SYNTHESIS as needed. 
