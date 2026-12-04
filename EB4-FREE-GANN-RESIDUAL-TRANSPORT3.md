# EB4-FREE-GANN-RESIDUAL-TRANSPORT3: Multi-carrier occupancy residual under free GANN resources

**Research date:** 3 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-POST-QUOTIENT-RESIDUAL1, EB4-FREE-GANN-RESIDUAL-TRANSPORT2, DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments and single-carrier occupancy on the strict signed E/B NP-complete model. Residual map-compatibility of integer occupancy supports across multiple shared carriers remains the scaling resource; free attention re-encodes local multi-carrier supports but does not eliminate charged co-location or transport of incompressible residual data. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC TR26-359, TR26-356, TR26-355 and prior through TR26-348; Holant and blossom results), construction attempt on multi-carrier residual occupancy, obstacle identification, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

The STRICT-EB4-v1 language is NP-complete by the constructive RT01 reduction from 3-SAT (relative NAE4 via dual B4 with unique slacks, E4 carrier synchronization by paths, K5-minus-edge simplicity gadgets). Pure E4 reduces to signed parity via union-find and is free under exact GE. Pure B4 (exactly-two-of-four) is related to even-weight constraints; counting versions appear in Holant dichotomies as #P-hard in general, while decision for certain read-twice even Δ-matroid CSPs is polynomial via generalized blossom algorithms. Mixed E/B after free equality quotient is not covered by these pure cases.

Fresh ECCC inspection (3 December 2026): TR26-359 (Raz) gives exponential lower bounds for non-commutative arithmetic circuits, using techniques from OpenAI's recent arithmetic-circuit breakthroughs, but addresses algebraic circuit size over free rings rather than charged single-tape residual transport or free poly-dimensional attention on EB4. TR26-356 shows no polynomial-time 7/8-approximation for MAX SAT (and stronger for MAX k-SAT, k≥5) assuming UGC and P≠NP, via SDP integrality ratios; this is approximation hardness under conjectures, not decision complexity under free local resources. TR26-355 strengthens exponential SDP extended-formulation lower bounds for Max 3-XOR and pairwise-uniform CSPs. TR26-348 confirms that choosing among polynomially many instances saves at most O(log k + log n) communication, consistent with pure-function collapses of choose-many residuals. Prior TR26-347 gives an elementary ETH refutation via geographic information retrieval but does not address free poly-dimensional attention or residual map-compatibility on charged single-tape models of EB4. Organization-scoped searches yield no charged-transport results under free GANN resources for this model. Repository recovers the post-quotient residual from EB4-FREE-GANN-RESIDUAL-TRANSPORT2; no intervening commit closes the residual transport obligation.

## 2. Free-resource model and attempted multi-carrier construction

Grant the free resources of prior GANN notes on any poly-size STRICT-EB4-v1 instance of encoded length N:

- Unlimited polynomial-dimensional attention and polynomial-depth global attention.
- Unlimited random access within blocks.
- Exact GE over F2 for all equality/parity systems.
- Exact 2-SAT for all binary projections and implication graphs.

**Attempted construction.** After free GE equality quotient (gauge-fixed components), residual free dimension d ≤ N. Each residual B4 has six legal occupancy words. Use free attention to embed local multi-carrier supports (joint statistics over constant-radius neighborhoods of shared carriers) and free 2-SAT to close binary fragments. Propose that free poly-dimensional attention on the multi-carrier occupancy signatures, together with free local GE and 2-SAT, decides feasibility or produces a certified strict aggregate potential decrease without residual transport after the quotient. Plant an incompressible permutation family (as in CHARGED-UNSAT-TRANSPORT1) into the residual balance carriers via the RT01 gadgets so that multi-carrier compatibility encodes the hard map.

## 3. Obstacles and revision

**Obstacle 1 (equality, local projections and single-carrier occupancy collapse).** Free GE eliminates all E4 structure after gauge fix. Local B4 support projections and single-carrier occupancy statistics are pure functions of the original signed edges, types and gauge; they collapse under PURE-FUNCTION-UNIVERSAL-COLLAPSE1 and deterministic whole-run replay. Soft embeddings re-encode but create no new residual information outside pure functions of the input and machine.

**Obstacle 2 (multi-carrier attention still demands co-location of incompressible residual maps).** Global consistency of residual occupancy supports across multiple shared carriers is a map-compatibility problem. On adversarial residuals obtained by planting incompressible permutation families (via RT01 gadgets into balance carriers), any exact comparison or joint support intersection of the multi-carrier signatures across a cut requires the incompressible data to be co-located. Free random access removes only local charge; poly-dimensional and poly-depth attention still demands crossing transport of the residual map. No local or attention-only step produces a strict global potential decrease that is both sound and complete for the decision on these residuals.

**Obstacle 3 (pure matching or flow does not absorb the mixed multi-carrier residual).** While pure even Δ-matroid edge-CSPs admit polynomial blossom algorithms, the residual after free quotient retains arbitrary shared-carrier incidences from the original reduction; these are not limited to two occurrences per variable in a way that preserves the edge-CSP structure without additional charged synchronization. Flow-augmentation dichotomies address almost-SAT parameterization, not unrestricted decision under free local resources. Multi-carrier embeddings do not convert the residual into a pure blossom instance.

**Revision.** The free resources resolve every equality, local occupancy projection, binary fragment and single-carrier statistic. The residual mathematical resource that must still scale on adversarial EB4 instances is the physical co-location or charged crossing transport of incompressible residual map-compatibility data (or its collapse under pure-function universal collapse when recoverable by replay). Attention represents the residual multi-carrier comparison differently but does not escape the synchronization/compatibility bottleneck.

## 4. Residual transport under free GANN resources

On the ordered encoding of an EB4 instance obtained by the RT01 reduction from a proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources for the equality quotient, local B4 projections, binary closure, single- and multi-carrier attention embeddings still satisfies, on some diagonal UNSAT residual of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),\qquad CM_{\mathrm{min},A}=\Omega_A(N^3).
\]

The orders are tight by the matching upper bound realized after the free quotient. This remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck on the E/B NP-complete problem or merely represents it differently.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free equality quotient via GE | PASS; collapses all E4 structure. |
| Free local B4 projections and 2-SAT | Pure functions; universal collapse under replay. |
| Free multi-carrier attention embeddings | Still require charged crossing transport for exact residual compatibility on incompressible maps, or collapse under pure-function replay. |
| Aggregate potential on multi-carrier deficits | Local decreases free or pure; global decrease requires residual transport. |
| Pure blossom / flow algorithms | Do not absorb arbitrary mixed residual incidences without charged synchronization. |
| Static ceiling / matching upper bound | Still bind after quotient. |
| Synchronization/compatibility | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. |

No ETH, SETH or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources applied to the EB4 language after the free equality quotient. External randomness, nondeterminism or oracles would change the model.

## 6. Next named lemma

Construct a source-authenticated EB4 residual in which a balance-compatibility obligation is revealed only after a charged crossing of the free equality quotient and whose information cannot be recovered by deterministic replay of the original ports and signed edges alone (outside pure functions of the input and machine), or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources on EB4 after the equality quotient remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
