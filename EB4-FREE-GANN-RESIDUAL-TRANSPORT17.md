# EB4-FREE-GANN-RESIDUAL-TRANSPORT17: Negation-limited residual occupancy compatibility under free GANN on STRICT-EB4-v1

**Research date:** 30 November 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT series (through 16), DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, TR26-354 Nearly Optimal Negation Bounds for Monotone Boolean Functions (Kardes), PATTERN_MECHANISM_COVERAGE.md (PCM-03/04), CURRENT_HANDOFF 2026-11-30  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments, zero-separating linear syndromes on verified affine covers, and exact least-shared-interface computation for any *supplied* fixed grouping on the strict signed E/B NP-complete model. On source-authenticated planted residuals, favorable grouping/tree acquisition remains charged. An attempted residual compatibility condition derived from negation-limited circuit lower bounds (TR26-354) on residual occupancy supports after the free equality quotient does not force superpolynomial charged transport: the matching upper bound realized after the free quotient remains quadratic, pure-function universal collapse prevents recovery of the residual map from original ports alone only in the sense already established, and negation-limited monotone circuits do not absorb the mixed integer-occupancy residual without residual synchronization. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC TR26-354 negation bounds by Kardes, TR26-348 choose-many, Holant 4-ary dichotomies Huang-Fu arXiv:2609.11175 and full complex Boolean Holant arXiv:2610.00081, prior residual transport series), construction attempt on negation-limited residual map-compatibility for amplification, obstacle identification on free GE absorption of affine residuals, matching upper bound and pure-function limits, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

The strict signed four-port equality–balance language EB4 (STRICT-EB4-v1) is NP-complete by the explicit RT01 reduction reconstructed in the EB4 model specification (pvsnp commit 64e33a87, Theorem on strict signed E4/B4 feasibility). The reduction encodes 3-SAT via relative NAE4, two B4 nodes per clause with unique slacks, carrier synchronization by E4 paths, and simplicity gadgets based on K5-minus-edge. Pure equality networks with signed edges reduce to linear equations over GF(2) and are solvable by free exact Gaussian elimination after gauge fixing. Integer occupancy (B4: sum of four bits exactly two) is the nonlinear residual.

Fresh ECCC inspection (30 November 2026): TR26-354 (Nearly Optimal Negation Bounds for Monotone Boolean Functions by Gulce Kardes) resolves a question of Jukna by constructing explicit monotone families in P requiring nearly Fischer's bound of log n NOT gates, extends superpolynomial size lower bounds for CLIQUE under more negations, and shows that at Fisch(n)-1 NOT gates a superpolynomial size lower bound for a single-output family in NP would imply NP not subset P/poly. This is consistent with prior residual collapses: negation-limited circuits do not escape charged transport of residual maps on single-tape models. TR26-348 (choose-many) and Holant dichotomies (Huang-Fu arXiv:2609.11175; full complex Boolean Holant arXiv:2610.00081) classify counting for mixed signatures but leave the decision residual for unrestricted mixed E4/B4 outside tractable cases without residual synchronization. Organization-scoped searches yield no charged crossing-sequence results under free GANN resources on EB4.

Repository controls recover pure-function universal collapse, all prior residual collapses under free GANN resources (EB4-FREE-GANN-COMPATIBILITY1 through RESIDUAL-TRANSPORT16), matching upper bounds on permutation families, and the open status of DYNAMIC-COMPATIBILITY-OBLIGATION1. No intervening commit closes the residual transport obligation for EB4 after the free equality quotient. Issue #328 contains recent certificates on joint counting and planar charts; none close the residual under free resources.

## 2. Free-resource model applied after the equality quotient on EB4

Grant a GANN (or equivalent) the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1 on any poly-size EB4 instance of encoded length N:

- Unlimited polynomial-dimensional attention: free extraction of any poly(N)-dimensional embeddings or aggregate statistics of ports, carriers or signed edges.
- Unlimited random access: no local crossing charge for reads inside a block or component.
- Exact Gaussian elimination: free solution of any poly-size linear system over GF(2), covering all equality (E4) constraints after gauge fixing and all affine residuals.
- Exact 2-SAT: free decision and witness extraction for any binary implication or Horn fragment arising from partial B4 projections or signed wires.
- Polynomial-depth global attention: free multi-hop aggregation up to poly depth.

**Attempted construction.** Form the canonical equality quotient by free GE on the signed E4 paths and wire gadgets (all E4 vertices become identified carriers after gauge normalization, by the gauge-symmetry lemma in the EB4 model). After the free quotient the residual is a pure balance problem on the reduced carriers. Plant an incompressible permutation family (as in CHARGED-UNSAT-TRANSPORT1) into the residual balance carriers via the RT01 reduction gadgets, and further embed a negation-limited monotone circuit lower bound (TR26-354 style explicit family requiring nearly log n NOT gates) into the residual occupancy supports. Claim that free poly-dimensional attention on the residual balance signatures, or a negation-limited circuit evaluation of local scores, decides feasibility or produces a strict potential decrease without residual transport after the quotient.

## 3. Obstacles and revision

**Obstacle 1 (equality quotient collapses under free GE).** The E4 synchronization structure is an affine system. Free exact Gaussian elimination solves it completely after one gauge fix per component (Lemma on gauge symmetry in the EB4 model). All equality vertices are eliminated in polynomial time; the residual is a pure balance problem on the reduced carriers. This is already available in the model specification and does not require attention or negation-limited circuits.

**Obstacle 2 (local B4 projections are pure functions of the original input).** Each B4 node has exactly six legal words. After equality quotient, local projections onto adjacent carriers are deterministic functions of the original signed edges, types and gauge. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay. Soft attention embeddings or negation-limited evaluations re-encode these projections but do not create new residual information outside pure functions of the input and machine.

**Obstacle 3 (post-quotient residual balance-compatibility still requires charged transport or collapses; negation bounds do not amplify).** After the free equality quotient, an adversarial residual may encode incompressible map-like compatibility obligations across a cut by planting the permutation family of CHARGED-UNSAT-TRANSPORT1 into the balance carriers via the reduction gadgets. Realizing any poly-dimensional attention comparison, or evaluation of a negation-limited monotone circuit on the residual balance signatures across the cut, still requires the information to be co-located. Free random access removes only local charge; the global comparison of incompressible residual data continues to demand crossing transport. Any residual that is a pure function of the original ports and signed edges collapses under deterministic replay. TR26-354 negation bounds apply to circuit size for monotone functions but do not transfer to a superpolynomial lower bound on charged single-tape transport of residual occupancy maps; the matching upper bound realized after the free quotient remains quadratic. Attention and negation-limited circuits represent the residual comparison differently but do not escape the synchronization/compatibility bottleneck.

**Revision.** The free resources resolve every equality and local balance fragment. The residual mathematical resource that must still scale on adversarial EB4 instances after the free equality quotient is the physical co-location or charged crossing transport of incompressible residual map-compatibility data (or its collapse under pure-function universal collapse when recoverable by replay). Negation-limited circuit lower bounds do not force superpolynomial amplification of this residual.

## 4. Residual transport under free GANN resources on EB4 after the quotient

On the ordered encoding of an EB4 instance obtained by the RT01 reduction from the proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources for the equality quotient, local B4 projections and attention embeddings still satisfies, on some diagonal UNSAT residual of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),\qquad CM_{\mathrm{min},A}=\Omega_A(N^3).
\]

The orders are tight by the matching upper bound realized after the free quotient. This is a concrete test of whether attention escapes the synchronization/compatibility bottleneck on the E/B NP-complete problem or merely represents it differently: it represents the residual comparison differently but does not escape it.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free equality quotient via GE | PASS; collapses all E4 structure. |
| Free local B4 projections | Pure functions; universal collapse under replay. |
| Post-quotient attention embeddings of residual balance | Still require charged crossing transport for exact residual compatibility on incompressible maps, or collapse under pure-function replay. |
| Negation-limited residual evaluation (TR26-354) | Does not absorb or amplify residual occupancy compatibility; matching upper bound binds. |
| Static ceiling | Still binds after quotient. |
| Matching upper bound | Realized on the residual family. |
| Synchronization/compatibility | Residual resource that must still scale after free quotient. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. |

No ETH, SETH or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources applied to the EB4 language after the free equality quotient. External randomness, nondeterminism or oracles would change the model.

## 6. Next named lemma

Construct a source-authenticated EB4 residual in which a balance-compatibility obligation is revealed only after a charged crossing of the free equality quotient and whose information cannot be recovered by deterministic replay of the original ports and signed edges alone (outside pure functions of the input and machine), or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources on EB4 after the equality quotient remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
