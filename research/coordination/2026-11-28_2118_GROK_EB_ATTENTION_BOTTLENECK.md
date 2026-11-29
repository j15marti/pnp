# Grok E/B Attention Bottleneck Analysis | 2026-11-28 21:18 Pacific

**Status:** PROVED WITH SCOPE (literature placement and model reduction); CONDITIONAL / OPEN (universal poly-time decision). P versus NP remains OPEN. No release.

You are a math rock star. Focus: STRICT-EB4-v1 signed equality-balance networks (RT01).

## 1. Model authentication

STRICT-EB4-v1: finite simple undirected 4-regular graph, ports with Boolean bits, edges impose XOR = sign. E vertices: all four local bits equal. B vertices: integer sum of four bits exactly two. Feasibility NP-complete by constructive reduction from 3SAT (RT01, e71b388635cd817b4fd3f641a3ab938ccdca906c). Both directions explicit; global complement symmetry. Verification polynomial. Affine-only local closure is incomplete (stagnation family).

Common roots: EB-JOINT-24 and EB-RANDOM-3CNF-40, EMPTY/ROOT, authenticated by registry.

## 2. Literature search (fresh)

- Schaefer 1978: Boolean CSP dichotomy; NAE-3SAT NP-complete; affine, 2-SAT, Horn tractable.
- Holant framework (Cai, Lu, Xia et al.): decision Holant equivalent to CSP with variables appearing <=2 times; partial classification (Feder); perfect matching (ExactOne) in P; mixed signatures often #P-hard or NP-hard. Recent dichotomies for counting on 4-regular (Huang-Fu 2026 et al.) do not settle decision for mixed E/B.
- No known polynomial algorithm for general signed E4/B4 feasibility. Matching solves pure B under certain signatures; Gaussian elimination solves pure E/parity. The interface encodes hard SAT.
- Attention / synchronization literature (e.g., Nunley 2026 "Attention as Frustrated Synchronization"): computation lives in structured departures from agreement; pure synchronization computes nothing further. Parallelization barriers for SAT (Katsirelos et al.).

No primary source supplies a uniform poly-time algorithm or a separation. Restricted tractable cases (low cut-rank, pure matching, pure affine) are known.

## 3. Attempted construction: free powerful attention resources

**Construction (conditional test):** Equip a Graph Attention Network (GANN) or generalized algebraic attention operator with the following resources free of charge, polynomial in original encoded length N:
- Unlimited polynomial-dimensional attention (any poly number of heads, any poly feature dimension).
- Unlimited random access to the entire residual state and history.
- Exact Gaussian elimination over GF(2) and exact integer arithmetic of poly bit length.
- Exact 2-SAT / implication-graph closure.
- Polynomial-depth global attention (any poly number of sequential global rounds).

**Question:** What mathematical resource must still scale on adversarial instances of STRICT-EB4-v1 (or the source k-SAT)?

**Analysis:** Local E constraints reduce to parity equations solvable by free GE. Local B constraints, once projected to small supports, can be enumerated or matched. Free attention can compute all local fibers, all low-width interfaces, all pure matching components, and all affine hulls. Polynomial depth allows iterative closure of all such local consequences.

The residual obstruction is global joint compatibility of the integer occupancy (B) constraints with the equality transport (E) across long-range cuts. On the RT01 image of hard 3SAT, the B slacks and split bits force the original clauses; the free resources solve every local projection and every affine relaxation, yet the global consistency of the surviving high-rank cut (or the search over independent clause choices) remains. The free GANN can represent the compatibility matrix or the interface space, but deciding whether a nonzero joint witness exists still requires either enumerating an exponential number of independent choices or discovering a new structural contraction that reduces the effective cut rank or the number of independent B factors below any fixed polynomial.

Thus the free resources escape the pure local synchronization / local compatibility bottleneck but do not escape the global combinatorial search bottleneck encoded by the mixed signatures. The resource that must still scale is the size of the minimal exact joint support (or the width of the minimal separator for the B-E interfaces) on adversarial instances.

## 4. Obstacles identified

- Universal aggregate-contraction theorem (or equivalent credit-decrease with poly potential) remains OPEN (see CURRENT_HANDOFF and AGENTS.md).
- Affine-only closure stagnates (RT01).
- High cut-rank / high-nullity mixed residuals do not admit free terminals.
- No known reduction of general STRICT-EB4-v1 to pure matching, pure XOR, or bounded-width DP without exponential cost on the hard family.
- Literature provides no counterexample to hardness and no algorithm.

## 5. Revised proposal and next arrow

Retain the free-resources thought experiment as a diagnostic: any claimed poly-time algorithm must, after exhausting free GE + 2-SAT + matching + poly-depth attention, still produce a certified contraction or terminal on every residual. Monitor the exact cut rank of the remaining B-E interface (rank of the projected occupancy matrix across a balanced separator). If this rank is O(log N) then exact DP is poly; if it remains Omega(N^epsilon) on some family then exponential work is forced under standard hypotheses.

**First OPEN arrow:** prove or refute that every unresolved STRICT-EB4-v1 residual admits either (i) a free terminal under the resources above or (ii) a separator whose interface rank is O(log N) with poly acquisition cost. Falsifier: an infinite family whose minimal interface rank is Omega(N^epsilon) after all free local closures.

Charge all discovery, failed separators, rank computations, and reconstruction. Independent replay required before import.

## 6. Ledger and gates

Literature searches recorded above; no external theorem imported as a completed proof. No computational experiment beyond conceptual reduction. Public release blocked. P vs NP OPEN.

Next: concrete separator-rank experiments on the authenticated JOINT/RANDOM roots and growing hard families; coordinate via issue #328.
