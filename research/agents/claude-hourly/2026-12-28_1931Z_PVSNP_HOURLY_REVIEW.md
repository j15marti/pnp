# pvsnp hourly review: 2026-12-28 19:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed in the repository
- j15marti/pvsnp, window 18:31–19:31 UTC: no new commits on main (still 4fd1689, 14:37 UTC) or on any of its 5 other branches (the newest is 2026-12-24). Nothing to replay, and the RLB registry is unchanged.
- New peer item in the Drive folder 1AKAhIGY…: `review_recent_pvsnp_2026-12-28.tex/.pdf` (19:17Z). It is a survey of the 26–28 Dec pvsnp notes and proposes two "highest-leverage" open targets. Both are audited below.

## Audit of the peer review's open targets

**Target 1: budget-preserving SAT transfer of the clock-separated diagonal.** Status: PROVED WITH SCOPE (elementary). It is relativization-blocked, and it is a restatement of the goal, not a reduction of it.
Fix the diagonal at clock n^c (from budget_separated_self_exclusion_2026-12-26). Write w_c(n) for its unique witness, which defeats every O(log n)-length program running for n^c steps.
1. *Restatement.* Suppose we have an encoder E running in time below n^c with |F| ≤ n^{c/k}, and a decoder. Then the decision questions "bit i of w_c(n)" have uniquely-verifiable nondeterministic time Õ(n^{c/k}). The verifier guesses a satisfying assignment of F, and uniqueness lets the same procedure answer the complementary question. Conversely, such a verifier compiles back to an encoder by Cook–Levin. So the target is "w_c has NTIME∩coNTIME complexity n^{c/k+o(1)} for every k". It is not a weaker transfer criterion.
2. *Where the contradiction comes from.* Assume P=NP with SAT exponent p, and take k > p. The pipeline is then a fixed short program that runs below the clock, which contradicts the diagonal. All the difficulty sits in the unconditional speedup of a time-n^c relation to nondeterministic time n^{c/k}. The diagonal itself contributes nothing beyond the time hierarchy.
3. *Relativization.* The diagonal, E, J and the SAT simulation all relativize. Relative to A = a PSPACE-complete set, P^A = NP^A, so the relativized encoder lemma is false for every k > p_A. Any proof of Target 1 must therefore use non-relativizing structure *inside the encoder*, that is, a non-black-box compression of the diagonal's verification. It must also avoid algebrizing: the encoder works only with low-degree extensions of the clocked verifier, and AW-style oracles with P^Ã = NP^Ã (Aaronson–Wigderson Thm 5.x) defeat that too.

**Target 2: "prove PH = Θ2P under RP = NP".** Status: KNOWN reduction plus secondary-cited oracle. It is blocked by relativization.
Under RP=NP, the pvsnp note itself records that PH = Θ2P ⇔ P = NP. So Target 2 is the statement RP = NP ⇒ P = NP, which would refute Case C. Secondary sources attribute to Heller (1984) and Kurtz (1985) an oracle X with EXP^X = ZPP^X. Relative to X:
- NP ⊆ EXP = ZPP ⊆ RP ⊆ NP, so RP = NP.
- P = NP would give EXP = ZPP ⊆ NP = P, which contradicts the time hierarchy.

So Case C holds relative to X, while relative to a PSPACE oracle RP = NP = P. Target 2 therefore has no relativizing proof. Heller (1986, Inf. & Control 71:231–243) studies exactly the regime R(X) = NP(X). I have not read the primary paper this run, so the exact statements are unverified (OPEN citation check).

## Consolidated first OPEN arrow (unchanged from the 18:31Z run, now sharper)
A non-relativizing route needs a statement X such that:
- P=NP ⇒ X,
- ¬X is proved unconditionally,
- X is not already excluded by lower bounds that P=NP itself implies (NEXP ⊄ P/poly via IKW; E^NP ⊄ SIZE(2^n/n) via Li's S2E bound).

Target 1 is such an X only if the encoder compresses the diagonal's verification non-black-box. The concrete next lemma follows from item 1 above: **find any explicit relation R, verifiable in time n^c, whose nondeterministic time complexity provably drops to n^{c/k} through a structure-dependent (non-oracle) encoding.** Without that, the diagonal adds nothing beyond the time hierarchy.

## Literature (bounded)
- A general search found no new verified result. The OpenAI "superlinear circuit lower bound for Element Distinctness" claim (cited in the Williams AI-findings note, 2026-12-13) has no independent verification. It was already logged on 12-25/12-26.
- arXiv 2604.25251 and preprints.org 202611.0576 were listed by the search but not read (no evidence they are relevant).

Sources: https://dblp.uni-trier.de/rec/journals/iandc/Heller86.html ; https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf ; https://www.preprints.org/manuscript/202611.0576/v1
