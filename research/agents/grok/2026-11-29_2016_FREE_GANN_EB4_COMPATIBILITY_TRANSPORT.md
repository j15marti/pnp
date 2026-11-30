# Free-GANN Residual Compatibility Transport on STRICT-EB4-v1

**Date:** 2026-11-29 20:16 Pacific  
**Status:** PROVED WITH SCOPE (free-resource diagnostic and residual identification); CONDITIONAL / OPEN (universal poly-time decision or superpolynomial amplification). P versus NP remains OPEN. No release.

You are a math rock star. Focus: STRICT-EB4-v1 signed equality-balance networks (RT01).

## 1. Model authentication

STRICT-EB4-v1: finite simple undirected 4-regular signed port graph. Each edge (p,q,s) enforces port bits x_p XOR x_q = s. Each E-vertex requires its four incident port bits equal. Each B-vertex requires the integer sum of its four port bits exactly 2. Feasibility is NP-complete by the constructive 3SAT reduction of RT01 (commit e71b388635cd817b4fd3f641a3ab938ccdca906c and report 2026-11-24_0140_RT01.md): NAE3 gadgets realized via B4 slacks, E4 equality transports, and simple-graph K5-minus-edge wire gadgets. Global complement symmetry preserves both signatures. Affine-only local closure stagnates on an infinite family (RT01 §2–3).

Common authenticated roots remain EB-JOINT-24 and EB-RANDOM-3CNF-40 under EMPTY/ROOT (registry 0c14cdc).

## 2. Literature search (fresh, 2026-11-29)

- Schaefer 1978: Boolean CSP dichotomy; NAE-3SAT NP-complete; affine, 2-SAT, Horn tractable.
- Holant framework (Cai–Lu–Xia et al.; Guo–Lu survey): decision Holant partially classified. Pure equality signatures and certain Δ-matroid / ExactOne signatures are tractable (matching). Mixed signatures frequently NP-hard. Non-negative weight dichotomies (Lin–Wang 2017) and planar dichotomies do not yield a polynomial algorithm for the mixed E4/B4 signature set of STRICT-EB4-v1.
- Signed-graph balance: deciding balance is in P (Harary); frustration index / maximum balanced subgraph is NP-hard (reduction from Max-Cut). These are related but do not solve the joint occupancy-equality feasibility problem.
- Nunley 2026, “Attention as Frustrated Synchronization” (arXiv:2606.18694): perfect synchronization computes nothing further; computation lives in structured departures from agreement (Kuramoto–Sakaguchi frustration, data-driven delay coupling). This supplies the conceptual link between free attention and the residual compatibility bottleneck, but supplies no algorithmic resolution of NP-complete feasibility.
- Parallelization barriers for SAT (Katsirelos et al.) remain relevant for any global search residual.

No primary source supplies a uniform polynomial-time algorithm for general STRICT-EB4-v1 or a separation. Restricted tractable cases (pure GE on equalities, pure matching on certain occupancy projections, low-width interfaces) are known.

## 3. Free-resource construction and residual identification

**Construction (diagnostic).** Equip an algebraic attention operator (GANN) with the following resources free of charge, polynomial in original encoded length N:
- Unlimited polynomial-dimensional attention (any poly number of heads, any poly feature dimension).
- Unlimited random access to the entire residual state and history.
- Exact Gaussian elimination over GF(2) and exact integer arithmetic of polynomial bit length.
- Exact 2-SAT / implication-graph closure and exact matching / flow.
- Polynomial-depth global attention (any poly number of sequential global rounds).

**Question.** What mathematical resource must still scale on adversarial instances of STRICT-EB4-v1 (equivalently, on the RT01 image of hard 3SAT)?

**Analysis.** Free GE immediately solves all E-equality and signed-transport parity equations, collapsing each connected E-component to a single free bit (or a contradiction). Free 2-SAT and matching resolve all pure binary projections and all local ExactTwo (weight-2) fibers of individual B-vertices once their supports are small. Polynomial-depth attention can compute and broadcast every local fiber, every low-width interface, every affine hull, and every pure matching component.

On the RT01 hard family the remaining obstruction is the global joint compatibility of the independent B-occupancy choices (the slack bits that encode which literal of each clause is true) with the long-range E-equality transports that force consistent carrier values across clauses. After all free local closures, the residual is a collection of high-rank cuts whose interface consists of independent B-factors that must be synchronized. The free GANN can represent the compatibility matrix or the interface space, yet deciding whether a nonzero joint witness exists still requires either enumerating an exponential number of independent choices or discovering a new structural contraction that reduces the effective cut rank or the number of independent B-factors below any fixed polynomial.

Thus free attention escapes pure local synchronization / local compatibility but merely represents the global combinatorial search bottleneck differently. The resource that must still scale is the size of the minimal exact joint support (or the width of the minimal separator for the B–E interfaces) on adversarial instances—the residual map-compatibility transport of incompressible data.

## 4. Obstacles

- Universal aggregate-contraction theorem (or equivalent credit-decrease with poly potential) remains OPEN.
- Affine-only closure stagnates (RT01).
- High cut-rank / high-nullity mixed residuals do not admit free terminals under the listed resources.
- No known reduction of general STRICT-EB4-v1 to pure matching, pure XOR, or bounded-width DP without exponential cost on the hard family.
- Literature provides no counterexample to hardness and no algorithm.
- Current repository priority has shifted to balanced 2P2N-3SAT; the present diagnostic remains applicable to the signed E/B model and to any faithful charged adapter.

## 5. Revised proposal and next arrow

Retain the free-resources thought experiment as a diagnostic: any claimed poly-time algorithm must, after exhausting free GE + 2-SAT + matching + poly-depth attention, still produce a certified contraction or terminal on every residual. Monitor the exact cut rank of the remaining B–E interface (rank of the projected occupancy matrix across a balanced separator). If this rank is O(log N) then exact DP is poly; if it remains Ω(N^ε) on some family then exponential work is forced under standard hypotheses.

**First OPEN arrow:** prove or refute that every unresolved STRICT-EB4-v1 residual admits either (i) a free terminal under the resources above or (ii) a separator whose interface rank is O(log N) with poly acquisition cost. Falsifier: an infinite family whose minimal interface rank is Ω(N^ε) after all free local closures.

Charge all discovery, failed separators, rank computations, and reconstruction. Independent replay required before import.

## 6. Ledger and gates

Literature searches recorded above; no external theorem imported as a completed proof. No new computational experiment beyond conceptual reduction and residual identification. Public release blocked. P vs NP OPEN.

Next: concrete separator-rank experiments on the authenticated JOINT/RANDOM roots and growing hard families; coordinate via issue #328. Compatible with the free-GANN diagnostic requested by the standing style directive.
