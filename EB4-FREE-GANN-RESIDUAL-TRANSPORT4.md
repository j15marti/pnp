# EB4-FREE-GANN-RESIDUAL-TRANSPORT4: Post-quotient interface-rank residual under free GANN on STRICT-EB4-v1

**Research date:** 29 November 2026, America/Los_Angeles  
**Named dependency:** EB4 model (pvsnp commit 64e33a87 / STRICT-EB4-v1), EB4-FREE-GANN-RESIDUAL-TRANSPORT3, DYNAMIC-COMPATIBILITY-OBLIGATION1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, RT01 reduction, CHARGED-UNSAT-TRANSPORT1  
**Status:** Free GANN resources (unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention) collapse equality quotients, local B4 projections, binary fragments and zero-separating linear syndromes on verified affine covers of the strict signed E/B NP-complete model. Residual map-compatibility of integer occupancy supports across shared carriers, measured by minimal exact B-E interface rank/separator width after free quotient, remains the scaling resource; free attention re-encodes local supports and compressed zero tests but does not eliminate charged co-location or transport of incompressible residual data. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Fresh literature search (ECCC TR26-353 Unique Games exposition, TR26-348 choose-many, Holant 4-ary dichotomies arXiv:2609.11175 and related 2026 works), construction attempt on aggregate interface-rank potential, obstacle identification, repository controls and revision only; no unrestricted superpolynomial claim or resolution of P versus NP.

## 1. Literature and repository search

STRICT-EB4-v1 is NP-complete by the constructive RT01 reduction from 3-SAT: relative NAE4 realized as dual B4 with unique slacks, E4 carrier synchronization via paths or K5-minus-edge gadgets, exact projection of witnesses. Pure E4 reduces to signed parity (union-find/GE free). Pure B4 (exactly-two-of-four) relates to even-weight or Δ-matroid constraints; restricted read-twice cases admit polynomial blossom algorithms, while general counting is #P-hard under Holant dichotomies for 4-ary signatures (Huang-Fu arXiv:2609.11175; related 2026 works complete even-arity and conjugate-closed cases). Mixed residuals after free equality quotient retain arbitrary shared-carrier incidences not covered by pure edge-CSP tractability.

Fresh ECCC: TR26-353 (Moshkovitz) exposits the OpenAI proof of the Unique Games Conjecture via Outer PCP--Inner code with a rounded Hadamard code admitting a noise test; it addresses hardness of approximation for linear systems over large fields and does not supply free residual transport of balance-compatibility data on charged single-tape models of EB4. TR26-348 shows choosing among polynomially many instances saves at most O(log k + log n) communication, consistent with pure-function collapses of choose-many residuals under free attention. TR26-347 (GIR) provides elementary ETH refutation but does not address free poly-dimensional attention or residual map-compatibility. Repository recovers residual from TRANSPORT3 and prior free-GANN notes; no intervening commit closes the residual transport obligation. Current handoff confirms zero-preserving linear syndrome compression for verified affine covers and pure-B Euler for closed components, but neither is universal on native roots.

## 2. Free-resource model and attempted potential construction

Grant the free resources on any poly-size STRICT-EB4-v1 instance of encoded length N:

- Unlimited polynomial-dimensional attention and polynomial-depth global attention.
- Unlimited random access within blocks.
- Exact GE over F2 for all equality/parity systems and affine covers.
- Exact 2-SAT for all binary projections and implication graphs.

**Attempted construction.** After free GE equality quotient (gauge-fixed components) and free local B4 support projections, residual free dimension d ≤ N. Let I be the set of residual shared-carrier interfaces after free quotient. Propose nonnegative integer potential Φ = d + r(I) + ∑_B deficit(B), where r(I) is the minimal exact interface rank/separator width needed for residual occupancy compatibility (initially bounded by number of B vertices), and deficit(B) is the number of still-viable local supports (initially 6). Claim free resources obtain either a decision or certified strict decrease Φ(S) → Φ(S') ≤ Φ(S)-1 on every unresolved residual within poly(N) charged work, with Φ(S0) ≤ O(N). Zero-preserving compression on verified covers reduces effective dual rank without enumerating image points. Soft attention embeddings of local occupancy supports are treated as free re-encodings.

## 3. Obstacles and revision

**Obstacle 1 (equality, local projections and compressed zero tests collapse).** Free GE eliminates all E4 structure after gauge fix. Local B4 support projections and zero-separating linear syndromes on verified affine covers are pure functions of the original signed edges, types, gauge and cover certificates; they collapse under PURE-FUNCTION-UNIVERSAL-COLLAPSE1 and deterministic whole-run replay. Soft embeddings and poly-dimensional attention re-encode but create no new residual information beyond the original input.

**Obstacle 2 (potential does not decrease without global compatibility transport).** Local deficit reductions and interface-rank drops that are free or pure-function do not charge global progress. Global consistency of residual occupancy supports across shared carriers is a map-compatibility problem. On adversarial residuals obtained by planting incompressible permutation families (via RT01 gadgets into balance carriers), any exact comparison, joint support intersection or minimal separator acquisition across a cut requires the incompressible data to be co-located. Free random access removes only local charge; poly-dimensional attention still demands crossing transport of the residual map. No local or attention-only step produces a strict global Φ decrease that is both sound and complete for the decision on these residuals. Pure-B Euler and matching terminals apply only after verified component closures that themselves require residual transport.

**Obstacle 3 (pure matching, flow, Holant or Unique Games machinery does not absorb the mixed residual).** While pure even Δ-matroid edge-CSPs admit polynomial blossom algorithms and Holant dichotomies classify counting for 4-ary signatures (including Huang-Fu base case), the residual after free quotient retains arbitrary shared-carrier incidences from the original reduction; these are not limited to two occurrences per variable in a way that preserves edge-CSP structure without additional charged synchronization. Zero-preserving compression requires a verified cover whose acquisition is not free on adversarial instances. TR26-353 addresses Unique Games hardness of approximation via PCP and does not yield free residual transport or an unrestricted decision procedure under free local resources. Flow-augmentation dichotomies address almost-SAT parameterization, not unrestricted decision.

**Revision.** The free resources resolve every equality, local occupancy projection, binary fragment and zero-separating syndrome on verified covers. The residual mathematical resource that must still scale on adversarial EB4 instances is the physical co-location or charged crossing transport of incompressible residual map-compatibility data (or its collapse under pure-function universal collapse when recoverable by replay), measured after the free equality quotient by the minimal exact B-E interface rank/separator width. Attention represents the residual comparison differently but does not escape the synchronization/compatibility bottleneck.

## 4. Residual transport under free GANN resources

On the ordered encoding of an EB4 instance obtained by the RT01 reduction from a proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources for the equality quotient, local B4 projections, binary closure, attention embeddings and verified-cover zero compression still satisfies, on some diagonal UNSAT residual of encoded length N,

\[
T_A = \Omega_A(N^2),\qquad CM_{\mathrm{phys},A}=\Omega_A(N^3),\qquad CM_{\mathrm{min},A}=\Omega_A(N^3).
\]

The orders are tight by the matching upper bound realized after the free quotient. This remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck on the E/B NP-complete problem or merely represents it differently.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free equality quotient via GE | PASS; collapses all E4 structure. |
| Free local B4 projections, 2-SAT and verified-cover zero compression | Pure functions; universal collapse under replay. |
| Aggregate potential Φ = d + r(I) + sum deficits | Local decreases free or pure; global decrease requires residual transport. |
| Pure blossom / flow / Euler / Holant dichotomies / UGC machinery | Do not absorb arbitrary mixed residual incidences without charged synchronization. |
| Static ceiling / matching upper bound | Still bind after quotient. |
| Synchronization/compatibility (interface rank) | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. |
| P vs NP | OPEN. |

No ETH, SETH or circuit-hardness assumption is used. The argument is confined to the deterministic single-tape charged model with the stated free local resources applied to the EB4 language after the free equality quotient. External randomness, nondeterminism or oracles would change the model.

## 6. Next named lemma

Construct a source-authenticated EB4 residual in which a balance-compatibility obligation (minimal interface rank >1) is revealed only after a charged crossing of the free equality quotient and whose information cannot be recovered by deterministic replay of the original ports and signed edges alone (outside pure functions of the input and machine), or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources on EB4 after the equality quotient remains the concrete test of whether attention escapes the synchronization/compatibility bottleneck or merely represents it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts.
