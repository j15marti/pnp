# Free-GANN Exact-2 Hypergraph Residual Compatibility Transport on STRICT-EB4-v1

**Date:** 2026-12-01 06:48 Pacific  
**Status:** PROVED WITH SCOPE (free-resource collapse of equality and local structure; residual identification as shared-carrier Exact-2 hypergraph feasibility); CONDITIONAL / OPEN (universal poly-time decision or superpolynomial amplification of the residual). P versus NP remains OPEN. No release.

You are a math rock star. Focus: STRICT-EB4-v1 signed equality-balance networks (RT01 / pvsnp commit 64e33a87). Response style: free unlimited poly-dimensional attention, unlimited random access, exact GE, exact 2-SAT and polynomial-depth global attention; isolate the mathematical resource that must still scale on adversarial instances.

## 1. Model authentication

STRICT-EB4-v1: finite simple undirected 4-regular signed port graph. Each edge \((p,q,s)\) enforces \(x_p \oplus x_q = s\). Each E-vertex requires its four incident port bits equal. Each B-vertex requires the integer sum of its four port bits exactly 2. Feasibility is NP-complete by the constructive 3-SAT reduction of RT01 (NAE3 realized by B4 slacks, E4 equality transports, K5-minus-edge wire gadgets for simplicity). Global complement symmetry preserves both signatures. Affine-only local closure stagnates on an infinite family.

Common authenticated roots remain EB-JOINT-24 and EB-RANDOM-3CNF-40 under EMPTY/ROOT (registry pins).

## 2. Literature search (fresh, 2026-12-01)

- Schaefer 1978: Boolean CSP dichotomy; NAE-3SAT NP-complete; affine, 2-SAT, Horn tractable.
- Holant framework (Cai–Lu–Xia, Guo–Lu et al.): decision Holant partially classified. Pure equality and certain ExactOne / \(\Delta\)-matroid signatures tractable (matching). Mixed signatures frequently NP-hard. Recent dichotomies (Meng et al. arXiv:2502.05597 odd-arity; conjugate-closed complex Holant arXiv:2609.13132) do not yield a polynomial algorithm for the mixed E4/B4 signature set of STRICT-EB4-v1, nor for the pure Exact-Two signature \([0,0,1,0,0]\) when variables are shared across hyperedges of arity 4.
- Hypergraph exact-weight and perfect matching decision problems are NP-complete in general (e.g., dense hypergraph perfect matching ICALP 2022; exact weight subgraphs related to \(k\)-sum).
- Nunley 2026, “Attention as Frustrated Synchronization” (arXiv:2606.18694): computation lives in structured departures from perfect agreement. Free attention represents residual compatibility but does not escape it.
- No primary source supplies a uniform polynomial-time algorithm for general STRICT-EB4-v1 or a separation under free local algebraic resources.

## 3. Free-resource construction and residual identification

**Construction (diagnostic).** Equip an algebraic attention operator (GANN) with the following resources free of charge, polynomial in original encoded length \(N\):
- Unlimited polynomial-dimensional attention (any poly number of heads, any poly feature dimension).
- Unlimited random access to the entire residual state and history.
- Exact Gaussian elimination over \(\mathbb{F}_2\) and exact integer arithmetic of polynomial bit length.
- Exact 2-SAT / implication-graph closure and exact matching / flow.
- Polynomial-depth global attention (any poly number of sequential global rounds).

**Analysis.** Free exact GE solves every pure-E component after a single gauge fix per connected component: all equality vertices and signed transports identify to independent carriers (or produce a contradiction). Free exact 2-SAT and local enumeration of the six legal B4 words project every local balance constraint onto its incident carriers. Free poly-dimensional attention and poly-depth global rounds compute all low-width interfaces, all pure matching components, all affine hulls and all local fiber statistics. The free resources therefore exhaust every local synchronization and local compatibility obligation.

After the equality quotient the residual instance is a collection of Exact-2 constraints (integer sum exactly 2) on the signed carrier bits, one 4-ary constraint per original B-vertex. Signs are absorbed by variable flips. This is precisely the decision Holant problem (or CSP) whose signature is the Exact-Two function on \(\{0,1\}^4\) and whose incidence structure is the hypergraph of B-vertices on the carriers. Pure matching solves the edge-disjoint or degree-prescribed graph case, but does not solve the general shared-variable hypergraph case.

On the RT01 image of hard 3-SAT the surviving B-slacks encode the original clause choices. Free resources solve every local projection and every affine relaxation, yet the global consistency of the surviving high-rank cut (the simultaneous satisfaction of all Exact-2 constraints on the shared carriers) remains. Free attention can represent the compatibility matrix or the interface space, yet deciding whether a nonzero joint witness exists still requires either enumerating an exponential number of independent choices or discovering a structural contraction that reduces the effective cut rank or the number of independent Exact-2 factors below any fixed polynomial.

Thus free attention escapes pure local synchronization / local compatibility but merely represents the global combinatorial search bottleneck differently. The resource that must still scale is the size of the minimal exact joint support of the Exact-2 hypergraph (or the width of the minimal separator for the carrier-B interfaces) on adversarial instances—the residual map-compatibility transport of incompressible data.

## 4. Obstacles

- Universal aggregate-contraction theorem (or equivalent credit-decrease with poly potential) remains OPEN.
- Affine-only closure stagnates (RT01).
- The residual Exact-2 hypergraph on shared carriers is NP-complete in general (inherited from the RT01 reduction) and is not solved by free matching, free GE, free 2-SAT or poly-depth attention.
- High cut-rank / high-nullity mixed residuals do not admit free terminals under the listed resources.
- No known reduction of general STRICT-EB4-v1 residuals to pure matching, pure XOR, or bounded-width DP without exponential cost on the hard family.
- Literature provides no counterexample to hardness and no algorithm.
- Current repository priority has shifted toward balanced 2P2N-3SAT; the present diagnostic remains applicable to the signed E/B model and to any faithful charged adapter.

## 5. Revised proposal and next arrow

Retain the free-resources thought experiment as a diagnostic: any claimed poly-time algorithm must, after exhausting free GE + 2-SAT + matching + poly-depth attention, still produce a certified contraction or terminal on every residual Exact-2 hypergraph. Monitor the exact cut rank of the remaining carrier-B interface (rank of the projected occupancy matrix across a balanced separator). If this rank is \(O(\log N)\) then exact DP is poly; if it remains \(\Omega(N^\varepsilon)\) on some family then exponential work is forced under standard hypotheses.

**First OPEN arrow:** prove or refute that every unresolved STRICT-EB4-v1 residual admits either (i) a free terminal under the resources above or (ii) a separator whose interface rank is \(O(\log N)\) with poly acquisition cost. Falsifier: an infinite family whose minimal interface rank is \(\Omega(N^\varepsilon)\) after all free local closures (equivalently, an infinite family of Exact-2 hypergraphs of unbounded separator rank whose feasibility is hard).

Charge all discovery, failed separators, rank computations, and reconstruction. Independent replay required before import.

## 6. Ledger and gates

Literature searches recorded above; no external theorem imported as a completed proof. No new computational experiment beyond conceptual reduction and residual identification. Public release blocked. P vs NP OPEN.

Next: concrete separator-rank experiments on the authenticated JOINT/RANDOM roots and growing hard families; coordinate via issue #328. Compatible with the free-GANN diagnostic requested by the standing style directive.
