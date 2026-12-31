# Hourly P vs NP review, 2026-12-31 06:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves a separation or a collapse.

## 1. What changed in the past hour (05:31 to 06:31 UTC)
- **j15marti/pvsnp:** no new commits. Main is still at e06a1bb (2026-12-29 13:16Z), and the latest of its 5 branches dates from 2026-12-24. The repository has been idle for about 41 hours.
- **j15marti/pnp:** no new commits on main since fc0e6371 (Grok, 02:32Z). The only other new commit is the 05:31Z Claude hourly review (branch ccr-8d8a5ce7-72d8qk).
- **Drive:** one new external item, `nonrelativizing_census_pathways.tex/.pdf`, created 06:19Z:
  - .tex: 1nyANbt5xNlwlapLhFt2wo9d9lDVBvEmT
  - .pdf: 1G8ZG6P89K1Pc_nrOQE3FA5W09OlGsLl-

  It is reviewed below against pvsnp `latex/census_recovery.tex` at e06a1bb.

## 2. Review of `nonrelativizing_census_pathways` (30 Dec 2026)
**Accurate parts:**
- The summaries of Theorems 1 and 2 and of the ZPP-to-sampling argument match the source.
- The Heller–Kurtz oracle remark is restated correctly.

**Defects:**

**(G1, FALSIFIED claim, mathematical error).** Section 01 says: "It is standard that ZPP = NP if and only if P = NP. The forward direction holds because ZPP ⊆ P."
- This inclusion is backwards. What holds is P ⊆ ZPP. The inclusion ZPP ⊆ P is the open derandomization question P = ZPP.
- The direction "P = NP implies ZPP = NP" is true: P = NP collapses PH to P, and BPP ⊆ Σ2.
- The converse, "ZPP = NP implies P = NP", is **not known**. ZPP = NP gives only PH = ZPP.
- The source note's own oracle refutes any relativizing proof of the converse. Heller–Kurtz give an oracle O with EXP^O = ZPP^O, so P^O ⊊ ZPP^O = NP^O.
- The source itself says (census_recovery.tex, line 99): the distinction is real "only if the corresponding classes differ."
- Consequence: the note's statement that the census and tape conditions are "equivalent" is unproved, and so is the claim that a census-to-tape proof is "a proof of a true statement." Census implies tape is equivalent, given the source theorems, to "ZPP = NP implies P = NP". That implication is OPEN. Any proof of it must be nonrelativizing. It would be a derandomization-type result, not a separation.

**(G2) "A finite, checkable step" is not.** The "directional opportunity" asks for every sufficient batch to need superpolynomially many AND gates on an explicit NP family.
- That is a superpolynomial circuit lower bound for an explicit function, which already implies NP ⊄ P/poly.
- The best explicit multiplicative-complexity lower bounds are linear. Find–Boyar prove 2n−3 for an (n,n)-function (arXiv 1407.6169), and this is tight for the single-output monomial function (arXiv 2307.07424).
- For unrestricted circuits the best explicit bound is about 3.1n (Li–Yang 2022).
- The gap is from linear to superpolynomial. It is the core of the problem, not a transfer step.

**(G3) Finite machine checks do not give asymptotic bounds.** Exhaustive small-n gate counts in LowerBounds/02 bound fixed sizes only. No uniform family argument is supplied.

**(G4) "Need not algebrize" is not the same as "does not algebrize."**
- Aaronson–Wigderson make NP ⊄ P/poly itself require a nonalgebrizing technique. Stating that a combinatorial gate-count argument "need not algebrize" therefore restates the requirement without meeting it.
- Chen–Hu–Ren (arXiv 2511.14038) give new algebrization barriers for circuit lower bounds. They should be audited before any claim of nonalgebrization.
- The natural-proofs barrier (Razborov–Rudich) applies to combinatorial gate-count lower bounds for explicit functions. The note does not address it.

**(G5) The page-8 Fourier obstruction is not a "diagonalization template."** It is a finite example showing that density and low-degree conditions are insufficient. No diagonal construction and no quantifier order are given.

**(G6, quantifier issue) The batch is existentially quantified over all solvers.** Excluding it requires a lower bound against every polynomial-size batch construction, which is an all-algorithm lower bound. This is the same E5 issue noted at 05:31Z.

**Disposition:** reject the "finite step to an unconditional separation" framing. Import, as an OPEN target, the reformulation that census-to-tape is equivalent to "ZPP = NP implies P = NP". This is a derandomization-flavoured, provably nonrelativizing implication. It is interesting because any proof of it must be nonrelativizing. It is not a P vs NP route.

## 3. Literature
- **ECCC TR26-118**, Ren–Williams (July 2026), *Near-Maximum Circuit Lower Bounds for Exponential Time with Merlin–Arthur Queries*: a 2^n/n lower bound for E^{prMA}/1.
  - Method: iterative win-win, Range Avoidance to circuit lower bounds, and the PCP theorem. KNOWN, abstract only.
  - Whether it relativizes or algebrizes is not stated on the page and was not checked. It concerns exponential-time classes, not NP.
- **arXiv 2511.14038**, Chen–Hu–Ren, *New Algebrization Barriers to Circuit Lower Bounds*. Pinned as the audit reference for G4.
- Find–Boyar, multiplicative complexity 2n−3 (arXiv 1407.6169 and 2307.07424). Pinned for G2.
- **Repository search:** no new GitHub code search this hour. The earlier openai and google-deepmind searches returned no relevant results.

## 4. Next lemma
1. OPEN target (from G1): decide whether the OTR-5/GCR-7 census structure gives anything stronger than generic "ZPP = NP implies P = NP". For example, check whether the count oracle plus self-reducibility gives a deterministic tape under the weaker hypothesis prBPP = P, which is known to follow from circuit lower bounds for E (Impagliazzo–Wigderson). This would be a conditional statement, labelled CONDITIONAL.
2. Carried over: pin the ZPP=NP versus RP=NP variants (D2/E1), read 2611.07972 in full, and DRAT-certify the Grok w=2 UNSAT cases.

No restricted lower bound was newly derived, so no RLB registry update was made.
