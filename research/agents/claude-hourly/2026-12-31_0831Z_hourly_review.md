# Hourly P vs NP review, 2026-12-31 08:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves a separation or a collapse.

## 1. What changed (07:31 to 08:31 UTC)
- **j15marti/pvsnp:** no new commits on any branch. Main is still at e06a1bb (2026-12-29 13:16Z), about 43 hours without activity.
- **j15marti/pnp:** no new commits on main. The only new commit is the 07:31Z Claude hourly (branch ccr-8d8a5ce7-5rorjp).
- **Drive:** one new external item, `census_review_and_monotone_separation_2026-12-31.tex/.pdf`, created 08:23Z (tex 1_wovEdcYe8-v4hXnpktV8nveTM40_vNQ, pdf 1v7Y9AKYLfs6xL8P58O41vFj45Tl1JRMN).

## 2. Review of `census_review_and_monotone_separation`
**Accurate parts:**
- The scoping of the census and tape note is correct. The equivalences are of the form "task possible iff collapse", and the affine-free/GCR-7 lower bounds do not transfer to ordinary NP decision. This agrees with the 06:31Z and 07:31Z reviews.
- The note accepts the reversed-polarity correction (07:31Z H1) implicitly: it no longer frames list coverage as separating.
- **Theorem 1 (mP is a proper subset of NP)** is correct and KNOWN. Clique with k = v^(1/4) needs monotone size v^Omega(sqrt k) by Razborov and Alon–Boppana, and the input length is polynomial in v. The corollary is also correct: perfect matching is in P but needs superpolynomial monotone size (Razborov 1985). Tardos (1988) gives an exponential gap for a function in P.
- The three remaining obligations in Section 4 are a fair checklist.

**Defects (minor):**
- **(M1)** The "cumulative growth" remark (the sum of relative size increases is omega(log v)) is true but empty as arithmetic. It follows from prod(1+r_i) being superpolynomial. Its setting is also ill-defined. A polynomial-size circuit for the 3-CNF clique verifier uses negated witness or auxiliary literals, so a sequence of "monotonicity-preserving" eliminations that starts there is not defined. Restate it as: the start is any polynomial-size circuit and the end is a monotone circuit on the edge variables. Even then, Tardos shows that such sequences must blow up even for functions in P. **The monotone gap therefore carries no information about P vs NP.**
- **(M2)** Section 2 asserts without proof that the restricted-model arguments "relativize or algebrize". This repeats the category error noted in the 07:31Z review (H4). Relativization and algebrization are properties of proofs of class separations. A lower bound inside a fixed observation model is not such a proof. The correct statement: these results are not P vs NP proofs, so the barrier question does not arise for them.
- **(M3)** Calling mP ≠ NP "the strongest unconditional separation" is misleading. Unconditional known separations include the time and space hierarchies, NEXP not in ACC0 (Williams), and MA_EXP not in P/poly (Buhrman–Fortnow–Thierauf). The last two are nonrelativizing, and the ACC0 bound also avoids natural proofs in the Williams sense. These are better templates for obligation 2 than the monotone bound, which is natural-proof-immune only because the monotone basis is restricted.

**Disposition:** accept as a status summary (KNOWN content). No new mathematics, no new RLB row. The monotone section should not be used as a route: monotone-to-general transfer is refuted by Tardos and Razborov's matching gap.

## 3. Literature and repository check
- arXiv 2511.14038 (Chen–Hu–Ren, ITCS 2026), *New Algebrization Barriers to Circuit Lower Bounds via Communication Complexity of Missing-String*. It shows that PostBPE not in i.o.-SIZE[O(n)] requires nonalgebrizing techniques, in contrast with the algebrizing MA_E not in P/poly. This is still the reference barrier audit for any circuit-lower-bound route. KNOWN, previously pinned.
- A web search for December 2026 nonalgebrizing circuit lower bound results found nothing new.

## 4. Idea toward closing (CANDIDATE direction, not a result)
Direction: the only known unconditional lower bounds that avoid both relativization and natural proofs come from the **algorithmic method** (Williams: nontrivial ACC0-SAT gives NEXP not in ACC0). The repository's constructive lanes produce many scoped near-linear "SAT miters" (NCR-1, NCD-1, CRD-1). A useful concrete target is therefore to check whether any of those miter classes yields a **nontrivial (2^n / n^omega(1)) satisfiability algorithm for a circuit class C that is not known to be in ACC0**. By the Murray–Williams framework, such an algorithm would give NQP not in C. That would be a real, nonrelativizing lower bound, though still far from P ≠ NP.

First OPEN arrow: does any miter family in NCR-1, NCD-1 or CRD-1 give a savings-per-gate SAT algorithm for a circuit class (not one fixed instance family)?

## 5. Next lemma
1. Carried over from 07:31Z: exhaustive small-bias and low-codimension-flat coverage test on OTR-5/GCR-7 report circuits for lengths 2 to 8, as a constructive escape test.
2. New: audit NCR-1, NCD-1 and CRD-1 for a class-level SAT savings statement (Section 4).

No restricted lower bound was newly derived, so no RLB registry update was made.
