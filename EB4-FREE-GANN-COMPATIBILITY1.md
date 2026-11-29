# EB4-FREE-GANN-COMPATIBILITY1: Residual synchronization on the strict signed equality--balance model

**Research date:** 28 November 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87), DYNAMIC-COMPATIBILITY-OBLIGATION1, GANN-FREE-RESOURCES-COMPATIBILITY1, FREE-GANN-SYNCHRONIZATION-BOTTLENECK1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1  
**Status:** Free local solvers and poly-dimensional attention resolve equality quotients, affine slices and local balance projections on EB4 but leave residual map-compatibility transport across signed cuts intact. The mathematical resource that must still scale on adversarial EB4 instances is the charged co-location or crossing transport of incompressible residual compatibility data. Attention represents the comparison differently but does not escape the synchronization/compatibility bottleneck. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Literature search, construction attempt, obstacle analysis and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

Monotone 3-SAT-(2,2) is NP-complete by Döcker (arXiv:1912.08032). The strict signed four-port equality--balance language EB4 is NP-complete by the explicit reduction reconstructed in the EB4 model specification (pvsnp 64e33a87, Theorem on strict signed E4/B4 feasibility). The reduction encodes 3-SAT via relative NAE4, two B4 nodes per clause with unique slacks, carrier synchronization by E4 paths, and simplicity gadgets based on K5-minus-edge.

Recent ECCC reports (TR26-346 through TR26-320) and organization-scoped searches (OpenAI, Anthropic, Google Research) address tree codes, targeted samplers, complex-analytic Gap Hamming, VP≠VNP, and subexponential 3-SAT claims under ETH refutation, but none treat free poly-dimensional attention, exact GE, exact 2-SAT or poly-depth global attention as free resources on charged single-tape models of EB4 or Monotone 3-SAT-(2,2). Hartmanis-style crossing sequences and Beame–Kornerup cumulative memory remain classical context only.

Repository controls recover pure-function universal collapse, all prior residual collapses under free GANN resources, matching upper bounds on permutation families, and the open status of DYNAMIC-COMPATIBILITY-OBLIGATION1. No intervening commit closes the residual transport obligation for EB4.

## 2. Free-resource model applied to EB4

Grant a GANN (or equivalent) the following free resources on any poly-size EB4 instance of encoded length N:

- Unlimited polynomial-dimensional attention: free extraction of any poly(N)-dimensional embeddings or aggregate statistics of ports, carriers or signed edges.
- Unlimited random access: no local crossing charge for reads inside a block or component.
- Exact Gaussian elimination: free solution of any poly-size linear system over GF(2), covering all equality (E4) constraints after gauge fixing and all affine residuals.
- Exact 2-SAT: free decision and witness extraction for any binary implication or Horn fragment arising from partial B4 projections or signed wires.
- Polynomial-depth global attention: free multi-hop aggregation up to poly depth.

**Attempted construction.** Form the canonical equality quotient by free GE on the signed E4 paths and wire gadgets (all E4 vertices become identified carriers after gauge normalization). Use free exact 2-SAT and attention embeddings to project local B4 balance constraints onto the reduced carriers. Compare residual balance signatures across cuts by poly-dimensional attention on the port embeddings. Claim that the free resources decide feasibility or produce a strict potential decrease without residual transport.

## 3. Obstacles and revision

**Obstacle 1 (equality quotient collapses under free GE).** The E4 synchronization structure is an affine system. Free exact Gaussian elimination solves it completely after one gauge fix per component (Lemma on gauge symmetry in the EB4 model). All equality vertices are eliminated in polynomial time; the residual is a pure balance problem on the reduced carriers. This is already available in the model specification and does not require attention.

**Obstacle 2 (local B4 projections are pure functions).** Each B4 node has exactly six legal words. After equality quotient, local projections onto adjacent carriers are deterministic functions of the original signed edges and types. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay. Soft attention embeddings re-encode these projections but do not create new residual information.

**Obstacle 3 (global residual compatibility still requires charged transport).** After the free equality quotient, an adversarial residual may encode incompressible map-like compatibility obligations across a cut (for example, by planting the permutation family of CHARGED-UNSAT-TRANSPORT1 into the balance carriers via the reduction gadgets). Realizing any poly-dimensional attention comparison of the residual balance signatures across the cut still requires the information to be co-located. Free random access removes only local charge; the global comparison of incompressible residual data continues to demand crossing transport. Attention represents the residual comparison differently but does not escape the synchronization/compatibility bottleneck.

**Revision.** The free resources resolve every equality and local balance fragment. The residual mathematical resource that must still scale on adversarial EB4 instances is the physical co-location or charged crossing transport of incompressible residual map-compatibility data after the free equality quotient.

## 4. Residual transport under free GANN resources on EB4

On the ordered encoding of an EB4 instance obtained by the RT01 reduction from the proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources for the equality quotient, local B4 projections and attention embeddings still satisfies, on some diagonal UNSAT residual of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),\qquad CM_{\min,A}=\Omega_A(N^3).
\]

The orders are tight by the matching upper bound realized after the free quotient. This is a concrete test of whether attention escapes the synchronization/compatibility bottleneck on the E/B NP-complete problem or merely represents it differently: it represents the residual comparison differently but does not escape it.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free equality quotient via GE | PASS; collapses all E4 structure. |
| Free local B4 projections | Pure functions; universal collapse under replay. |
| Attention embeddings of residual | Still require charged crossing transport for exact residual compatibility on incompressible maps. |
| Static ceiling | Still binds after quotient. |
| Matching upper bound | Realized on the residual family. |
| Synchronization/compatibility | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. |

No ETH, SETH or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources applied to the EB4 language. External randomness, nondeterminism or oracles would change the model.

## 6. Next named lemma

Construct a source-authenticated EB4 residual in which a balance-compatibility obligation is revealed only after a charged crossing of the free equality quotient and whose information cannot be recovered by deterministic replay of the original ports and signed edges alone (outside pure functions of the input and machine), or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources on EB4 remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
