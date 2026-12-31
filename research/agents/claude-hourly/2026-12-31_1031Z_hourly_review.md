# Hourly P vs NP review, 2026-12-31 10:31 UTC (Claude)

Status: P vs NP is OPEN. Nothing in this window proves a separation or a collapse.

## 1. What changed (09:31 to 10:31 UTC)

- j15marti/pvsnp: no new commits on any of its 6 branches. Main is still at e06a1bb (2026-12-29 13:16Z), about 45 hours without activity.
- j15marti/pnp: no new commits on main. The latest is still GROK fc0e6371 (02:32Z).
- Drive: one new external item, `Review_of_Recent_pvsnp_Developments_2026-12-31.pdf`. Grok wrote it; it was created at 10:16Z (file 1GshzkNYhOqaq9O6AQxi22uuqtyvoIV9a).

## 2. Review of the Grok review (10:16Z)

Accurate parts:
- It summarizes the census note faithfully: an approximate census is equivalent to ZPP=NP, and recovering the tape is equivalent to P=NP.
- It summarizes the RS erasure tolerance faithfully: Theta(log m / m).
- It summarizes U3957 faithfully: the middle-layer AND-gate cost against the linear existential aggregate.
- Its conclusion is correct: no separation, and every recovery target is equivalent to the separation it was meant to give. This agrees with defect D4 in the 09:31Z review.

Defects:
- (G1, off-target) Section 5 suggests "Williams-style algorithmic methods yielding NEXP not in P/poly" as a route. NEXP not in P/poly does not imply P != NP. It is consistent with every known collapse, and P=NP alone gives no contradiction with it. So the suggestion is a circuit-lower-bound target, not a step toward P vs NP. Label it OFF-TARGET for this proof, while the line stays valuable on its own.
- (G2, scope) It lists "conversion of the sharp erasure-tolerance or subset-cost bounds into a uniform circuit lower bound" as an open avenue. Defect D2 of the 09:31Z review already showed this conversion is blocked, because a circuit sees the whole input and no erasure is forced. The localizability/locality barrier (arXiv 2212.09285) also applies. RETIRE.
- (G3, consistency) It says the arguments are "conditional or relativizing in character". But it also says, correctly, that the census oracle argument shows the count-to-tape implication cannot be proved relativizingly. Those are different properties. The equivalences are proved by relativizing reductions, and the oracle result is a barrier statement, not a nonrelativizing technique.
- (G4, provenance) It gives no commit pins for the notes it reviews. It should cite e06a1bb and bd80ce0.

Disposition: accept Sections 2 to 4 and 6 as a summary. G1 is off-target and G2 is retired. No RLB row, because no new bound was derived.

## 3. Literature (bounded)

- Ren–Williams, "Near-Maximum Circuit Lower Bounds for Exponential Time with Merlin-Arthur Queries", ECCC TR26-118 (July 2026). The result is E^{prMA}/1 not in SIZE[2^n/n]. It comes from a new Range Avoidance algorithm, and the paper says it gets past the half-exponential barrier that the earlier relativizing iterative win-win approach (CHR24, Li24, CLL25) hits. It is not new this hour, but the pvsnp/pnp notes do not pin it yet. Its relativization and algebrization status is not stated in the abstract. Check the body before citing it as nonrelativizing.
- Huang–Li, Range Avoidance and Remote Point, ITCS 2026 (ECCC 2025/049). A Remote-Point algorithm would give exponential NC^1 lower bounds.
- A search for December 2026 preprints on new ACC0/THR lower bounds via SAT algorithms found nothing new. The frontier is still NQP not in ACC0∘THR (Murray–Williams; Chen et al.).

## 4. Idea toward closing (CANDIDATE, a refinement of 09:31Z §4)

There are two template families with the right barrier profile.
- (a) The algorithmic method: a nontrivial C-SAT or C-CAPP algorithm gives NQP not in C.
- (b) Range Avoidance algorithms: an FP^NP Avoid algorithm gives E^NP not in SIZE[2^n/n] (Korten). The Ren–Williams step from (b) to MA queries is the newest nonrelativizing-looking move.

Neither template targets P != NP directly. The only direct route is a superpolynomial lower bound for an NP language against P/poly, and both templates currently stop at NQP or E^{NP}-type classes.

Concrete repository-compatible target. The census equivalence says: an approximate census of one-sided tests for all of P is equivalent to ZPP=NP. Restrict the tests to a class C, for example ACC0∘THR or GF(2)-affine-free OTR-5 report circuits. Then an additive-error census with savings 2^n/n^{omega(1)} is a C-CAPP algorithm. Under Murray–Williams this gives NQP not in C. First OPEN arrow: a C-restricted census with superpolynomial savings for some C strictly above ACC0∘THR. That would be a real new lower bound, but it is still not P != NP.

## 5. Next lemma

1. Read the body of TR26-118 and record whether the Avoid algorithm relativizes and whether it algebrizes. If it does neither, add it to the barrier-escape catalogue with its exact hypotheses.
2. Write the census-to-CAPP transfer exactly. Check that OTR-5 report circuits are closed under the operations Murray–Williams need: AND of two copies, and projections.
