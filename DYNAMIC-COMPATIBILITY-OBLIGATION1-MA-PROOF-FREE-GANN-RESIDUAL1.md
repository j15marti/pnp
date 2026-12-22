# DYNAMIC-COMPATIBILITY-OBLIGATION1-MA-PROOF-FREE-GANN-RESIDUAL1

**Research date:** 22 December 2026, America/Los_Angeles  
**Named dependency:** CHARGED-UNSAT-TRANSPORT1, DYNAMIC-COMPATIBILITY-OBLIGATION1, GANN-FREE-RESOURCES-COMPATIBILITY1, PURE-FUNCTION-UNIVERSAL-COLLAPSE1, FREE-GANN-SYNCHRONIZATION-BOTTLENECK1, ETH-REFUTATION-FREE-GANN-RESIDUAL1, FREE-GANN-POST-CROSSING-SOURCE-RESIDUAL1, Williams–Xi TR26-378, Mazor–Pass TR26-347, OpenAI/Anthropic October 2026 ETH claims  
**Status:** PROVED/EXACT for the stated free-resource model on the ordered proper 3-CNF permutation family. Free unlimited polynomial-dimensional attention, unlimited random access, exact Gaussian elimination, exact 2-SAT, polynomial-depth global attention, claimed deterministic 2^{o(n)} #3-SAT counting, and free short MA/non-interactive proofs for local time-T space-T^{o(1)} fragments leave the residual map-compatibility transport intact. Source-authenticated post-crossing tokens and MA certificates remain pure functions of the original ordered input and the fixed machine. The mathematical resource that must still scale on this adversarial family is the physical co-location or charged crossing transport of incompressible map information across the selected cuts. Attention, subexponential counting and short proofs represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision in the charged model. DYNAMIC-COMPATIBILITY-OBLIGATION1 remains OPEN for superpolynomial amplification. P vs NP OPEN.  
**Review:** Internal construction, literature search, obstacle analysis and revision only; no unrestricted superpolynomial claim.

## 1. Literature and repository search

Fresh literature inspection (22 December 2026): Williams and Xi (ECCC TR26-378, 18 December 2026) construct doubly-efficient non-interactive proof systems for time-T space-T^{o(1)} computations: Merlin runs near time T, Arthur in T^{3/4+o(1)}, with perfect completeness and small soundness; special cases yield MA protocols in T^{3/4+o(1)} for time-T space-T^{o(1)} problems, and implications for fine-grained complexity (every 2^n-time 2^{o(n)}-space problem has a 2^{(3/4+o(1))n}-time non-interactive protocol) plus new lower bounds breaking a quadratic time barrier for certain MA-linear-time problems. Sibgatullin and Williams (TR26-366) develop fine-grained QLIN-completeness (HornSAT, AGAP, etc. are QLIN-complete). OpenAI and Anthropic (26–27 October 2026) claim Lean-checked deterministic 2^{O(n log log n / √log n)} algorithms for #k-SAT, refuting ETH; Mazor and Pass (TR26-347) give an elementary GIR alternative. These remain superpolynomial or restricted-model; none settle P versus NP or address free poly-dimensional attention, exact GE/2-SAT, charged single-tape crossing sequences, or residual map-compatibility transport under free GANN resources on permutation families.

Organization-scoped searches yield the ETH-refuting claims, VP ≠ VNP formalizations, neural SAT/GNN attention models, matrix-multiplication results, and the new MA protocols, but none treat the charged single-tape model, Hartmanis-style equality constructions, free-resource attention residual bottlenecks, or synchronization/compatibility transport under free GANN resources.

Repository controls recover pure-function universal collapse, all prior residual collapses under free GANN resources (synchronization-bottleneck isolation, ETH-refutation residual, post-crossing source residual, attention-crossing, multi-block product, pure-function, etc.), matching upper bound, and static ceiling Theorem 2 of CHARGED-UNSAT-TRANSPORT1. No intervening commit closes DYNAMIC-COMPATIBILITY-OBLIGATION1. The TWOSATDEC series continues to show residual local errors on density slices but does not yield unrestricted lower bounds.

## 2. Free-resource model and attempted construction

Grant the free resources of GANN-FREE-RESOURCES-COMPATIBILITY1, plus free access to any claimed 2^{o(n)} #3-SAT counter as a black-box in the free model (consistent with ETH-false claims, still superpolynomial), and free short MA/non-interactive proofs for any local time-T space-T^{o(1)} fragment (per TR26-378):

- Unlimited polynomial-dimensional attention: free extraction of any poly(N)-dimensional embeddings or aggregate statistics.
- Unlimited random access: no local crossing charge for reads inside a block.
- Exact Gaussian elimination: free solution of any poly-size linear system over GF(2).
- Exact 2-SAT: free decision and witness extraction for any binary-clause formula.
- Polynomial-depth global attention: free multi-hop aggregation up to poly depth.
- Subexponential counting oracle: free calls to a 2^{o(n)} #SAT counter on poly-size instances.
- Short MA proofs: free Merlin-Arthur certificates of length and verification time T^{3/4+o(1)} for any local time-T space-T^{o(1)} computation on poly-size fragments.

**Attempted construction.** Form free attention embeddings of the left and right blocks of the ordered proper 3-CNF permutation family. Use free exact 2-SAT, GE, the subexponential counter, and short MA proofs to authenticate local fragments and generate source-authenticated residual tokens. After a charged middle crossing, introduce a residual equality token whose exact equality check is claimed to be decision-sensitive and not a pure function of the original ordered input blocks and the fixed machine alone. Claim that the post-crossing token (certified by short MA) decides map-equality (hence UNSAT) without residual charged transport.

## 3. Obstacles and revision

**Obstacle 1 (pure-function collapse).** Soft attention statistics, poly-dimensional embeddings, outputs of the subexponential counter, short MA certificates on pure functions of the input blocks, and any deterministic post-crossing configuration token are pure functions of the original ordered input blocks and the fixed machine A. By PURE-FUNCTION-UNIVERSAL-COLLAPSE1 they are jointly recoverable by free local solves and deterministic whole-run replay within a single authentication-and-comparison pass. Source authentication and short proofs do not create information outside pure functions of the input and machine; the token re-encodes aggregates of the map lists but does not certify exact equality on adversarial (incompressible) permutations without retaining or re-accessing the source data.

**Obstacle 2 (charged transport requirement persists).** Realizing any embedding, soft comparison, count-based verification, MA certificate, or post-crossing residual token in the charged physical layout still requires the head (or message) to cross the middle cut the same number of times as the classical crossing-sequence argument of CHARGED-UNSAT-TRANSPORT1, because each independent bit of the map difference must be verified or transported. Free random access and free local solvers (including the 2^{o(n)} counter and short MA proofs, free only inside blocks) remove only local charge; the global comparison of incompressible maps continues to demand co-location across the cut. The claimed algorithms and proofs are superpolynomial or restricted and do not yield a polynomial-time charged simulation that avoids the quadratic crossings on this family.

**Obstacle 3 (static ceiling and matching upper bound).** Theorem 2 of CHARGED-UNSAT-TRANSPORT1 continues to bind: Dh ≤ N^{2}/8 and Dh^{2} ≤ N^{3}/27. The matching upper bound realizes the quadratic/cubic orders on the family. Soft weights, free counting, short proofs, and post-crossing tokens represent the comparison differently but do not escape the synchronization/compatibility bottleneck for exact decision.

**Revision.** The free resources, claimed 2^{o(n)} algorithms, and short MA proofs resolve every local fragment and every pure-function residual (including source-authenticated post-crossing tokens and MA certificates) but leave the global map-equality as the residual compatibility obligation. The mathematical resource that must still scale is the physical co-location or charged crossing transport of the incompressible map information across the selected cuts.

## 4. Residual transport under free GANN resources, claimed subexponential counting and short MA proofs

On the ordered encoding of the proper 3-CNF permutation family, every fixed correct deterministic solver A that uses the free resources (including any claimed 2^{o(n)} #3-SAT counter and short MA proofs for local fragments) for local authentication, attention embeddings and counting still satisfies, on some diagonal UNSAT input of encoded length N,

\[
T_A = \Omega_A(N^2), \qquad CM_{\mathrm{phys},A} = \Omega_A(N^3), \qquad CM_{\min,A} = \Omega_A(N^3).
\]

The orders are tight by the matching upper bound. This is a concrete test of whether attention, subexponential counting and short proofs escape the synchronization/compatibility bottleneck or merely represent it differently: they represent it differently but do not escape it.

## 5. Gates and scope

| Gate | Status and reason |
|---|---|
| Free local solvers (incl. GE, 2-SAT, attention, 2^{o(n)} counting, short MA) | PASS; resolve fragments and pure-function residuals without collapsing residual transport. |
| Source-authenticated post-crossing tokens and MA certificates | Still pure functions; collapse under deterministic replay. |
| Attention embeddings | Still require charged crossing transport for exact equality on incompressible maps. |
| Pure-function residuals | Universal collapse under deterministic replay. |
| Static ceiling | Still binds; Dh ≤ N^{2}/8 and Dh^{2} ≤ N^{3}/27. |
| Matching upper bound | Realized; collapses all pure-function candidates. |
| Synchronization/compatibility | Residual resource that must still scale. |
| Unrestricted SAT lower bound | Not claimed. Superpolynomial amplification remains OPEN. Claimed ETH-false algorithms and short MA protocols remain superpolynomial or restricted. |
| P vs NP | OPEN. |

No ETH, SETH, cryptographic or circuit-hardness assumption is used beyond the free model (the claimed algorithms and proofs are granted as free only for the purpose of testing residual escape; they do not yield polynomial time). The argument is confined to the deterministic single-tape charged model with the stated free local resources. External randomness, nondeterminism, or oracles would change the model and do not yield an unrestricted deterministic lower bound.

## 6. Next named lemma

Construct a residual that is revealed only after a charged crossing and whose information cannot be recovered by deterministic replay of the original input blocks alone (outside pure functions of the input and machine), even when free 2^{o(n)} counting, poly-dimensional attention and short MA proofs are available, or prove that every deterministic attempt collapses under paid joint preprocessing and free local solves. The residual map-compatibility transport under free GANN resources remains the concrete test of whether attention, subexponential counting and short proofs escape the synchronization/compatibility bottleneck or merely represent it differently.

No agent settings, public proof claims or historical files changed. MANUSCRIPT REVIEWED; NO MATERIAL CHANGE to living LaTeX manuscripts. P vs NP OPEN.
