# DYNAMIC-COMPATIBILITY-OBLIGATION1-ETH-REFUTATION-FREE-GANN-RESIDUAL1

**Research date:** 18 December 2026, America/Los_Angeles  
**Named dependency:** CHARGED-UNSAT-TRANSPORT1, DYNAMIC-COMPATIBILITY-OBLIGATION1, GANN-FREE-RESOURCES-COMPATIBILITY1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, FREE-GANN-SYNCHRONIZATION-BOTTLENECK1, EB4-FREE-GANN-POST-QUOTIENT-RESIDUAL1, Mazor–Pass TR26-347, OpenAI/Anthropic October 2026 ETH claims  
**Status:** PROVED/EXACT for the stated free-resource model on the ordered proper 3-CNF permutation family. Claimed deterministic 2^{o(n)} algorithms for #3-SAT (ETH false) and free unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT and polynomial-depth global attention leave the residual map-compatibility transport intact. The mathematical resource that must still scale on this adversarial family is the physical co-location or charged crossing transport of incompressible map information across the selected cuts. Attention and subexponential counting represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision in the charged model. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Internal construction, literature search, obstacle analysis and revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature inspection (18 December 2026): OpenAI and Anthropic (26–27 October 2026) each released Lean-checked claims of deterministic algorithms counting solutions to k-CNF in time 2^{O(n log log n / √log n)} (or similar), refuting ETH. Mazor and Pass (ECCC TR26-347, 25 November 2026) give an elementary alternative via geographic information retrieval (GIR). These remain superpolynomial; neither settles P versus NP. Recent ECCC: TR26-378 (Williams–Xi short non-interactive proofs for time-space), TR26-380 (Varlamov superlinear multiplicative formula lower bounds over F_2), TR26-359 (Raz exponential non-commutative circuit lower bounds using OpenAI arithmetic techniques), TR26-366 (Sibgatullin–Williams fine-grained P-completeness), TR26-260 (Mishra–Santhanam 4n–O(log n) Boolean circuit lower bound). None address free poly-dimensional attention, exact GE/2-SAT, charged single-tape crossing sequences, or residual map-compatibility transport under free GANN resources on permutation families.

Organization-scoped searches yield the ETH-refuting claims, VP 
eq VNP formalizations, neural SAT/GNN attention models (e.g., GranSAT, SAT-GATv2), and async attention engineering results, but none treat the charged model or synchronization/compatibility bottleneck under the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1.

Repository controls recover pure-function universal collapse, all prior residual collapses under free GANN resources (synchronization-bottleneck isolation, EB4 post-quotient residual, attention-crossing, multi-block product, pure-function, etc.), matching upper bound, and static ceiling Theorem 2 of CHARGED-UNSAT-TRANSPORT1. No intervening commit closes DYNAMIC-COMPATIBILITY-OBLIGATION1. The TWOSATDEC series through 115+ continues to show residual local errors on density slices but does not yield unrestricted lower bounds.

## 2. Free-resource model and attempted construction incorporating subexponential counting

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1, plus free access to any claimed 2^{o(n)} #3-SAT counter (or its decision version) as a black-box poly-time oracle in the free model (consistent with ETH false, but still superpolynomial in the absolute sense):

- Unlimited polynomial-dimensional attention: free extraction of any poly(N)-dimensional embeddings or aggregate statistics.
- Unlimited random access: no local crossing charge.
- Exact Gaussian elimination: free solution of any poly-size linear system over GF(2).
- Exact 2-SAT: free decision and witness extraction for any binary-clause formula.
- Polynomial-depth global attention: free multi-hop aggregation up to poly depth.
- Subexponential counting oracle: free calls to a 2^{o(n)} #SAT counter on poly-size instances (as claimed).

**Attempted construction.** Form free attention embeddings of the left and right blocks of the ordered proper 3-CNF permutation family. Use free exact 2-SAT, GE, and the subexponential counter to authenticate local fragments and compute global solution counts or soft equality statistics. Claim that the embeddings plus counting decide the map-equality (hence UNSAT) without residual charged transport.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** Soft attention statistics, poly-dimensional embeddings, and outputs of the subexponential counter on pure functions of the input blocks are pure functions of the original ordered input and the fixed machine. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay. They re-encode aggregates but do not certify exact equality on adversarial incompressible permutations without retaining or re-accessing the source data.

**Obstacle 2 (charged transport requirement persists).** Realizing any embedding, soft comparison, or count-based verification in the charged physical layout still requires the head (or message) to cross the middle cut the same number of times as the classical crossing-sequence argument of CHARGED-UNSAT-TRANSPORT1, because each independent bit of the map difference must be verified or transported. Free random access and free local solvers (including the 2^{o(n)} counter, which is free only inside blocks) remove only local charge; the global comparison of incompressible maps continues to demand co-location across the cut. The claimed algorithms are superpolynomial and do not yield a polynomial-time charged simulation that avoids the quadratic crossings on this family.

**Obstacle 3 (static ceiling and matching upper bound).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 continues to bind: Dh ≤ N^{2}/8 and Dh^{2} ≤ N^{3}/27. The matching upper bound realizes the quadratic/cubic orders on the family. Subexponential counting and attention represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision in the charged model.

**Revision.** The free resources and claimed 2^{o(n)} algorithms resolve every local fragment and pure-function residual but leave the global map-equality as the residual compatibility obligation. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information across the selected cuts.

## 4. Residual transport under free GANN resources and claimed subexponential counting

On the ordered encoding of the proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources (including any claimed 2^{o(n)} #3-SAT counter) for local authentication, attention embeddings and counting still satisfies, on some diagonal UNSAT input of encoded length N,

\[
T_A = \Omega_A(N^2), \qquad CM_{\mathrm{phys},A} = \Omega_A(N^3), \qquad CM_{\mathrm{min},A} = \Omega_A(N^3).
\]

The orders are tight by the matching upper bound. This is a concrete test of whether attention and subexponential counting escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, 2^{o(n)} counting) | PASS; resolve fragments and pure-function residuals without collapsing residual transport. |
| Attention embeddings | Still require charged crossing transport for exact equality on incompressible maps. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Static ceiling | Still binds; Dh ≤ N^{2}/8 and Dh^{2} ≤ N^{3}/27. |
| Matching upper bound | Realized; collapses all pure-function candidates. |
| Synchronization/compatibility | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. Claimed ETH-false algorithms remain superpolynomial. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used beyond the free model (the claimed algorithms are granted as free only for the purpose of testing residual escape; they do not yield polynomial time). The argument is confined to the deterministic single-tape charged model with the stated free local resources. External randomness, nondeterminism, or oracles would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a source-authenticated, decision-sensitive family in which a residual obligation is revealed only after a charged crossing and whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free 2^{o(n)} counting and poly-dimensional attention are available, or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention and subexponential counting escape the synchronization/compatibility bottleneck or merely represent it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
