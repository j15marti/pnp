# EB4-FREE-GANN-RESIDUAL-TRANSPORT19: Unshardable residual occupancy compatibility under free GANN on STRICT-EB4-v1

**Research date:** 1 December 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 18), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, TR26-338 unshardable codes (Amireddy et al.), Holant 4-ary dichotomies (Huang-Fu arXiv:2609.11175, Liu-Meng-Wang arXiv:2610.00081), TR26-354 negation bounds, PATTERN_MECHANISM_COVERAGE.md, CURRENT_HANDOFF 2026-12-01  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, zero-separating linear syndromes on verified affine covers, and exact least-shared-interface computation for any *supplied* fixed grouping on the strict signed E/B NP-complete model. On source-authenticated planted residuals, favorable grouping/tree acquisition remains charged. An attempted residual compatibility condition derived from unshardable codes (TR26-338) on residual occupancy supports after the free equality quotient does not force superpolynomial charged transport: the matching upper bound realized after the free quotient remains quadratic, pure-function universal collapse prevents recovery of the residual map from original ports alone only in the sense already established, and mixed integer-occupancy residuals are not absorbed by free attention, free linear algebra, or local recovery without residual synchronization. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC TR26-338 unshardable codes, prior residual transport series through 18, Holant dichotomies), construction attempt on unshardable residual map-compatibility for amplification, obstacle identification on free local recovery and matching upper bound, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

STRICT-EB4-v1 remains NP-complete by the constructive RT01 reduction from 3-SAT: relative NAE4 realized as dual B4 with unique slacks, E4 carrier synchronization via paths or K5-minus-edge gadgets, exact projection of witnesses. Pure E4 reduces to signed parity (union-find/GE free). Pure B4 (exactly-two-of-four) relates to even-weight or Δ-matroid constraints; restricted read-twice cases admit polynomial blossom algorithms, while general counting is #P-hard under Holant dichotomies for 4-ary signatures.

TR26-338 (Amireddy, Dodis, Goyal, Mook, Sudan, Wichs) introduces unshardable codes: encoding k data components into n codeword symbols such that local recovery of each component is possible by reading O(1) symbols, yet any erasure that leaves the remaining symbols able to determine all components must leave at least s ≈ (1-ε)k components undetermined if it destroys uniqueness. Linear unshardable codes satisfy s ≤ k - k/ℓ + 1. This structure encodes a forced joint dependency that resists partial recovery.

Repository recovers residual from TRANSPORT18 and prior free-GANN notes; no intervening commit closes the residual transport obligation or supplies free favorable acquisition or superpolynomial amplification on planted residuals. Current handoff confirms PCM-03/04: for a *supplied* grouping, least shared interface W is acquired by free GE, and hierarchical separators admit exact messages at width w with cost poly(N) L 2^{2w}; favorable grouping/tree acquisition remains charged and OPEN for universal coverage.

## 2. Free-resource model and attempted amplification construction

Grant the free resources on any poly-size STRICT-EB4-v1 instance of encoded length N:

- Unlimited polynomial-dimensional attention and polynomial-depth global attention.
- Unlimited random access within blocks.
- Exact GE over F2 for all equality/parity systems, affine covers and supplied-group interface computations.
- Exact 2-SAT for all binary projections and implication graphs.

**Attempted construction.** Embed residual occupancy supports (admissible exact-two subsets on B4 vertices after free quotient) into an unshardable-code structure. Plant an incompressible residual map as the data components m_1, ..., m_k of an (ℓ, s)-unshardable code with ℓ = O(1) and s = (1-ε)k. Realize each local recovery constraint via a constant-size gadget of shared carriers and B4 occupancy conditions that are free under local attention and 2-SAT once the relevant ports are co-located. After free GE equality quotient, the residual shared-carrier interfaces encode the unshardability condition: any partial co-location that recovers one component without destroying uniqueness of the others must transport a constant fraction of the residual map. Propose that verifying global residual occupancy compatibility realizing the unshardable distinction requires Ω(N^{1+ε}) charged crossings of the incompressible residual data. Free attention re-encodes local supports but does not eliminate charged co-location for the joint residual map. The information is not a pure function of the original ports and signed edges recoverable by deterministic whole-run replay alone.

## 3. Obstacles and revision

**Obstacle 1 (equality, local projections, compressed zero tests and supplied-group interfaces collapse).** Free GE eliminates all E4 structure after gauge fix. Local B4 support projections, zero-separating linear syndromes on verified affine covers, and exact least-shared W for any *supplied* fixed grouping are pure functions of the original signed edges, types, gauge, cover certificates and supplied partition; they collapse under PURE-FUNCTION-UNIVERSAL-COLLAPSE1 and deterministic whole-run replay. Soft embeddings and poly-dimensional attention re-encode but create no new residual information beyond the original input. Unshardable local recovery gadgets are free once the constant number of ports are co-located.

**Obstacle 2 (attempted unshardable residual embedding does not yet force superpolynomial transport).** On the planted residual, local recovery of individual components is free under the granted resources once the relevant constant-size supports are examined. Global consistency of residual occupancy supports across shared carriers is a map-compatibility problem. Embedding the unshardable structure increases the description of the residual and enforces that partial recovery either fails uniqueness or destroys a constant fraction of components, but does not automatically raise the charged crossing cost beyond the quadratic matching upper bound realized after the free equality quotient. Any algorithm that co-locates the residual map once (paying O(N^2) physical or O(N^3) cumulative) can then evaluate all candidate local recoveries, uniqueness tests, hierarchical nestings or Holant-style signatures under free local resources. Pure-function universal collapse already prevents free recovery from original ports; the additional unshardable structure does not create a residual that escapes the existing matching upper bound while remaining incompressible. Free linear algebra and attention absorb the affine and local parts without residual synchronization cost beyond the matching bound.

**Obstacle 3 (pure matching, flow, Holant, unshardable codes or hierarchical machinery does not absorb the mixed residual without charged acquisition).** While pure even Δ-matroid edge-CSPs admit polynomial blossom algorithms and Holant dichotomies classify counting for 4-ary and unrestricted complex Boolean signatures, the residual after free quotient retains arbitrary shared-carrier incidences from the original reduction and the planted unshardable maps; these are not limited to constant-locality recovery in a way that preserves edge-CSP structure without additional charged synchronization. Hierarchical separators (PCM-04) and least-shared interfaces (PCM-03) are polynomial only for supplied groupings/trees; their discovery on adversarial incompressible maps is not free. The unshardable codes force joint dependency but their local recovery is free under GANN resources, and the global uniqueness condition does not force cost beyond the quadratic matching upper bound.

**Revision.** The free resources resolve every equality, local occupancy projection, binary fragment, zero-separating syndrome on verified covers, exact interface computation for any supplied fixed grouping, and constant-locality recovery gadgets. The residual mathematical resource that must still scale on adversarial EB4 instances (including the planted unshardable families) is the physical co-location or charged crossing transport of incompressible residual map-compatibility data (or its collapse under pure-function universal collapse when recoverable by replay), measured after the free equality quotient by the minimal exact B-E interface rank/separator width (including hierarchical cut widths when favorable structure is not free). Attention represents the residual comparison differently but does not escape the synchronization/compatibility bottleneck. The attempted superpolynomial amplification via unshardable residual embedding fails to force a cost beyond the existing matching upper bound; DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification.

## 4. Residual transport under free GANN resources

On the ordered encoding of an EB4 instance obtained by the RT01 reduction from a proper planted residual family encoding an unshardable occupancy-support map, every fixed correct deterministic solver A that uses the free resources for the equality quotient, local B4 projections, binary closure, attention embeddings, verified-cover zero compression and supplied-group interface acquisition still satisfies, on some diagonal UNSAT residual of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),\qquad CM_{\mathrm{min},A}=\Omega_A(N^3).
\]

The orders are tight by the matching upper bound realized after the free quotient. This remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck on the E/B NP-complete problem or merely represents it differently. Superpolynomial amplification is not established.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free equality quotient via GE | PASS; collapses all E4 structure. |
| Free local B4 projections, 2-SAT, verified-cover zero compression and supplied-group interfaces (PCM-03/04) | Pure functions; universal collapse under replay. |
| Planted residual map-compatibility obligation revealed only after free quotient | Holds for the RT01-embedded incompressible family; not recoverable by deterministic replay alone. |
| Favorable grouping / hierarchical tree acquisition on planted residual | NOT FREE; requires residual transport of incompressible occupancy-support map. |
| Unshardable-code residual embedding for superpolynomial transport | Attempted; does not force cost beyond matching upper bound after free quotient. |
| Aggregate potential Φ = d + r(I) + sum deficits + tree-width-penalty | Local decreases free or pure; global decrease requires residual transport for favorable acquisition. |
| Pure blossom / flow / Euler / Holant dichotomies / unshardable codes / hierarchical machinery | Do not absorb arbitrary mixed residual incidences without charged synchronization or free favorable structure. |
| Static ceiling / matching upper bound | Still bind after quotient; prevent the attempted amplification. |
| Synchronization/compatibility (interface rank / hierarchical cut width) | Residual resource that must still scale (currently quadratic). |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. |

No ETH, SETH or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources applied to the EB4 language after the free equality quotient. External randomness, nondeterminism, multi-party message-passing or oracles would change the model.

## 6. Next named lemma

Either exhibit a charged-model obstruction that forces every correct deterministic solver (under the free GANN resources) to pay superpolynomial residual transport on some infinite family of source-authenticated EB4 residuals after the free equality quotient, or prove that the residual map-compatibility obligation always admits a uniform deterministic polynomial-time resolution once the free equality quotient and local projections are granted. The residual map-compatibility transport under free GANN resources on EB4 after the equality quotient remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
