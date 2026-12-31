# Hourly P vs NP review, 2026-12-31 07:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves a separation or a collapse.

## 1. What changed in the past hour (06:31 to 07:31 UTC)
- **j15marti/pvsnp:** no new commits. Main is still at e06a1bb (2026-12-29 13:16Z); the repository has been idle for about 42 hours.
- **j15marti/pnp:** no new commits on main since fc0e6371 (Grok, 02:32Z). The only other new commit is the 06:31Z Claude hourly review (branch ccr-8d8a5ce7-jel55q).
- **Drive:** one new external item, `review_census_tape_paths_2026-12-30.tex/.pdf`, created 07:23Z:
  - .tex: 1o3v3SN4I982RoF7eTVuTVziwOGlDBkLo
  - .pdf: 1IT4P_qH_2y5JhalrLRyxD77xsLd_9Ixq

  It reviews pvsnp `latex/census_recovery.tex` (e06a1bb) and proposes routes to an unconditional separation. It does not take up the 06:31Z correction (G1) that "ZPP = NP iff P = NP" is false as stated.

## 2. Review of `review_census_tape_paths` (30 Dec 2026)

**Accurate parts:**
- The page-1 summaries of Theorems 1 and 2 are correct. Under ZPP = NP, PH = ZPP ⊆ RP ∩ coRP, so the bit language and its complement are in RP. Trying all m+1 counts with verification gives Theorem 2.
- The coding and erasure-tolerance summaries agree with the source. The new note states the Θ(log m/m) bound correctly.

**Defects:**

**(H1, FALSIFIED: the sign is reversed, which is the main finding).** Page 3 and item 1 on page 2 say that if a polynomial-size candidate list (small-bias, low-codimension flats or low-degree vanishing) always covers a δ fraction of the true layer, this "would separate P from NP."
- That is backwards. Such a list, fed to the source's own list decoder (Theorem 4) and then to tape recovery from a polynomial list (Theorem 5), gives **deterministic** tape recovery from the count.
- By Theorem 2, under the sufficient-batch hypothesis, deterministic tape recovery means P = NP inside the model.
- So a positive answer is a **constructive** step: it would prove "census implies tape", which is "ZPP = NP implies P = NP" (06:31Z G1). It is not a separation.
- A negative answer for the three named list families excludes only those families, so it does not give P ≠ NP either.
- Neither outcome separates P from NP. The note's "positive answer … would separate" is FALSIFIED.

**(H2, circular) The page-2 "remaining quantifier" is the goal restated, and the deduction is garbled.**
- The hypothesis is: "every deterministic polynomial-time procedure fails, at some scale, to recover δJ true positions, given the count." Under the batch hypothesis and Theorems 2, 4 and 5, this is equivalent to P ≠ NP. No reduction has taken place.
- The stated contradiction, "the list decoder would place the language in P", does not follow from that hypothesis. The decoder needs the δJ positions that the hypothesis says no procedure produces.
- The case split is sound: P ⊆ ZPP gives P ≠ NP outright when ZPP ≠ NP, so one may assume ZPP = NP. That only reduces the task to "P ≠ NP given ZPP = NP", which is fully open.

**(H3, vacuous) Item 4 is incompatible with the batch hypothesis.** A sufficient batch is equivalent to ZPP = NP, which gives PH = NP ⊆ Θ2^P ⊆ PH, so PH = Θ2^P. Item 4 assumes PH ≠ Θ2^P as well, so its combined hypotheses are contradictory. Any conclusion drawn from them is vacuous.

**(H4) The nonalgebrization argument mixes up objects and proofs.**
- Algebrization (Aaronson–Wigderson) is a property of a **proof**: whether it still holds relative to every pair (A, Ã), where Ã is a low-degree extension of the oracle A.
- High Fourier mass of a failure set, or a nonlinear GCR-7 mask, is a property of objects inside the model. It says nothing about whether the argument algebrizes.
- AW show that every proof of P ≠ NP must be nonalgebrizing. Being "compatible with nonalgebrization" therefore restates the requirement without meeting it.
- Chen–Hu–Ren (arXiv 2511.14038) remains the audit reference.

**(H5) The pitfall-archive claim is unsupported.** Comparing against a collection of failed attempts (konard/p-vs-np) cannot "confirm" that the arguments avoid relativization or algebrization. No barrier check is given.

**(H6) Natural proofs, carried over from G4.** Under the batch hypothesis ZPP = NP, Williams ("Natural Proofs Versus Derandomization", arXiv 1212.1891) shows that P-natural properties useful against P/poly exist. Any separation route that works under ZPP = NP must therefore show how it avoids Razborov–Rudich.

**Disposition:** reject the separation framing of both the "next concrete step" and directional items 1 and 2. Reclassify the list-coverage question (small-bias, flats or low-degree) as a **constructive escape test** on the census-to-tape implication.
- If such coverage holds for the frame's report circuits, it proves a scoped "ZPP = NP implies P = NP" inside the census model.
- That is a nonrelativizing, derandomization-type result (Heller–Kurtz oracle, as cited in the source; not independently re-checked).
- It is not a P ≠ NP route. Item 3, the nested-prefix extra bit, is likewise P ≠ NP restated under the batch hypothesis.

## 3. Literature and repository search
- **arXiv 1212.1891**, Williams, *Natural Proofs Versus Derandomization*: proves that NP = ZPP implies P-natural properties useful against P/poly. Pinned for H6. KNOWN.
- **arXiv 2203.14379**, Chen–Jin et al., *Constructive Separations and Their Consequences*: relevant to H2. A constructive refuter for a separation yields new lower bounds. KNOWN, not re-read this hour.
- **GitHub:** an `org:openai` code search for ZPP/NP derandomization returned 0 results. A repository search for P-vs-NP barrier repositories pushed after 2026-12-20 found 7 repositories, among them Lean barrier-formalization projects (philipdallen/PleaNP, mcmorrod-web/lean-complexity-theory, joshlf/pnp) and AI notebooks (yo4e/PvsNP-Cartography). Only names and descriptions were read: none claims a verified barrier bypass and none was imported.

## 4. Next lemma
1. Constructive escape test from H1: for the actual OTR-5/GCR-7 report circuits at lengths 2 to 8, decide exhaustively whether some fixed small-bias set or some codimension-O(log n) flat family covers a δ fraction of the true layer. Label the result COMPUTATIONAL, and treat it as finite evidence about "ZPP = NP implies P = NP" in the model only.
2. Carried over: pin the ZPP = NP versus RP = NP variants, read 2611.07972 in full, and DRAT-certify the Grok w = 2 UNSAT cases.

No restricted lower bound was newly derived, so no RLB registry update was made.
