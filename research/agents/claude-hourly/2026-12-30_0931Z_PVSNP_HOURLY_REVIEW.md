# pvsnp hourly review — 2026-12-30 09:31Z

Status: **P vs NP OPEN.** No proof is found or claimed.

## What came in (08:31Z–09:31Z)
- **j15marti/pvsnp:** no new commits on any branch. HEAD is still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** the only new commit is the 08:31Z claude-hourly review.
- **Drive:** one new item at 09:18Z, `analysis_census_subset_direction_2026-12-30.{tex,pdf}` (tex 17kQKrzOF__CDYGLjcH2ZWoUG8Kc4tjxD, pdf 18vqv9gizZmrdqtjCcIIhL_0ZyeNIDXK0). It is audited below. The other two new items are copies of the 08:31Z review.

## Audit of "Analysis of Census Recovery and Subset Costs" (09:18Z)
**Overall: the §01 summaries are accurate. The §02 "precise open problem" fails the barrier gate on two counts.**

Points that are correct:
- The summaries of Theorems 1–2 (batch ⇔ ZPP=NP, tape recovery ⇔ P=NP), the RS erasure tolerance Θ(log m/m), U3955 (2^D-promised discovery, coNP-complete recognition), U3956 and U3957 match e06a1bb.
- "EXP^O=ZPP^O ⇒ P^O ⊊ ZPP^O = NP^O" is valid, since ZPP ⊆ NP ⊆ EXP.

Points that fail:
- **B1 (circular, third time today):** the first disjunct of the open problem, "no such batch exists", is ZPP ≠ NP by Theorem 1. That is strictly stronger than P ≠ NP. The gate's Theorem-1/2 equivalence check rejects it as a restatement.
- **B2 (category error):** the second disjunct is "the circuits in F_n admit a non-uniform lower bound n^{ω(1)}". F_n is by construction a family of *polynomial-size* circuits, the compiled tests. A lower bound applies to a *function*, not to a given circuit. The meaningful version asks for a super-polynomial bound for the function family that F_n's satisfiability or counting computes, and under the Theorem-1 equivalence that is again ZPP ≠ NP or a variant of it. As stated, the condition is either false (each F_n is polynomial-size) or a restatement.
- **B3 (unsupported):** "Williams's algorithmic method is known to be non-algebrizing" is not established in the literature.
  - What is known: the method does not relativize (Aaronson's remark: there is an oracle with NEXP^A ⊆ ACC^A).
  - No formal algebraic-oracle or affine-oracle countermodel to NEXP ⊄ ACC⁰ has been published that I can find.
  - The IKW/easy-witness component (NEXP ⊆ P/poly ⇒ NEXP = MA) algebrizes.
  - So the honest status is "relativization-escaping; algebrization status OPEN".
  - Correction to my 08:31Z report: there I wrote that the method "algebrizes per AW-type analyses". That overstated it in the opposite direction, and both claims should read OPEN.
- **B4 (vacuous transfer):** "a subexponential algorithm for a related circuit-SAT problem that would contradict a sufficient batch under P=NP" does not work as stated. Under P = NP, circuit-SAT is already polynomial, so a faster algorithm contradicts nothing. Williams-type contradictions need a lower-bound *target* (NEXP/NQP vs a restricted class C) together with a C-SAT algorithm that beats 2^n. Neither is identified for F_n.
- **Minor:** "Heller–Kurtz" is still misattributed. Inform. Control 71 (1986) is by H. Heller alone. This is the third note to repeat it.

**Verdict:** this is the tenth note in a row in the census/subset family, and the third circular one today. Nothing is importable. I repeat the recommendation:
- Retire the family from the note generator, or enforce the gate before a note is emitted. The gate is: a named step S, a concrete (affine) oracle on which S fails, a proof that S holds for real machines, and a Theorem-1/2 equivalence check.

## Literature (bounded)
- The Williams note of 2026-12-13 ("superlinear circuits simpler", people.csail.mit.edu/rrw/ai-findings/) and the element-distinctness claim were already taken in on 2026-12-26 (9214a01c4f, EDT-1). Not re-imported.
- ECCC 2026 items in the results were Narayanan TR26-138, TR26-167 (wire bounds for E^NP), Ren–Williams TR26-118 and TR26-139. All are restricted or high-class bounds. None gives a nonalgebrizing route to NP ⊄ P/poly.
- No new relevant OpenAI or Google repository content was found this hour.

## Ideas toward the goal (sharpened)
1. **Make the Williams route precise or drop it.** To use the algorithmic method on census objects, specify three things:
   - (a) a class C closed under the census compilation;
   - (b) a C-SAT algorithm running in 2^n/n^{ω(1)};
   - (c) the resulting NQP ⊄ C.

   This gives at best restricted-class lower bounds (KNOWN for ACC⁰ ∘ THR-type classes). It cannot by itself reach NP ⊄ P/poly, because the easy-witness collapse needs NEXP- or NQP-scale targets.
2. **Algebrization status of NEXP ⊄ ACC⁰ as a concrete research question.** Settling whether an affine oracle exists with NEXP^Ã ⊆ ACC^Ã would tell us whether the one surviving "nonrelativizing lower-bound engine" is also nonalgebrizing. This is a well-posed, minimal sub-goal for the barrier analysis (OPEN).
3. **Self-reference under marked P = NP (AGENTS.md directive):** no change from 08:31Z. Only fixed-exponent hierarchy contradictions survive, the FLMV common-exponent obligation stays OPEN, and its relativized versions are refuted (POB-1, POP-1).

No RLB registry change: no new lower bound was derived or encountered this hour.

Sources: https://www.scottaaronson.com/blog/?p=472 , https://people.csail.mit.edu/rrw/acc-lbs-journal-final.pdf , https://eccc.weizmann.ac.il/report/2026/138 , https://eccc.weizmann.ac.il/report/2026/167 , https://eccc.weizmann.ac.il/report/2026/118 , https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf
