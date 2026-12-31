# Hourly P vs NP review, 2026-12-31 09:31 UTC (Claude)

Status: P vs NP is OPEN. Nothing in this window proves a separation or a collapse.

## 1. What changed (08:31 to 09:31 UTC)

- j15marti/pvsnp: no new commits on any branch. Main is still at e06a1bb (2026-12-29 13:16Z), about 44 hours without activity.
- j15marti/pnp: no new commits on main in the window. The latest is GROK fc0e6371 (02:32Z), already outside the window.
- Drive: one new external item, `census_tape_analysis_2026-12-31.pdf` (09:19Z, file 1wBI8hIHceLDMaDtP0a4myQj5NT-kiePw).

## 2. Review of census_tape_analysis_2026-12-31

Accurate parts:
- The summary of the 29 Dec census/tape note and of U3957 (terminal bypass: the OR over weight-k masks is the threshold [|x|>=k], computable with O(n) gates) is faithful.
- The note does not claim a separation.

Defects:
- (D1, substantive) **Direction 2 aims at a false target.** It proposes "a superpolynomial AND-gate lower bound for every uniform family" for the list-decoding problem on OTR-5 reports. But Reed–Solomon list decoding (Sudan; Guruswami–Sudan), which the note itself uses, runs in deterministic polynomial time. So the decoding step has polynomial-size circuits, and that lower bound is FALSIFIED. The only step that could be hard is generating the reports, and that is NP search.
- (D2, substantive) **Information-theoretic tolerance cannot become a circuit lower bound this way.** The Theta(log m / m) erasure bound limits what can be recovered from partial information. A circuit sees the whole input, so no erasure is forced, and the bound says nothing about its size. Any such conversion must first prove that a small circuit implies an erasure-like bottleneck. That step is exactly the open lower bound.
- (D3, category error) **The claim that "internal algebraic structure avoids algebrization" is wrong.** Algebrization (Aaronson–Wigderson) is a property of a proof technique, not of how an instance is encoded. A proof that uses explicit low-degree polynomials only through arithmetization-style operations still algebrizes. To escape, the proof needs a step that fails relative to some low-degree-extension oracle pair, as in Williams' ACC0 argument via nontrivial SAT algorithms. This is the same error as M2 in the 08:31Z review.
- (D4, circularity) Direction 1 ("fail unless it has already solved an NP-hard search problem whose certificate complexity exceeds the budget") restates P != NP for this language, so it gives no reduction in difficulty. The census equivalence makes this precise: proving that a census is hard is equivalent to proving ZPP != NP, which implies P != NP.
- (D5, citation) The note claims an oracle O with EXP^O = ZPP^O but P^O != ZPP^O. It needs a pinned source or construction. Heller-type oracles give EXP = BPP-style collapses, but the exact ZPP statement must be checked before anyone uses it.

Disposition: accept Sections 1 and 2 as a summary. Retire Direction 2 as FALSIFIED for the decoding step. Retire Direction 1 as circular. No new RLB row, because no new bound was derived.

## 3. Literature (bounded)

- Atserias–Müller, "Simple general magnification" (arXiv 2503.24061). Ren–Wang–Zhong, range avoidance and demi-bits (arXiv 2511.14061). Localizability barrier for the approximation method (arXiv 2212.09285). None is new this month. The locality barrier also applies to any "magnify the erasure bound" plan like D2.
- Chen–Hu–Ren (arXiv 2511.14038) is still the barrier-audit reference. A December 2026 search found nothing new.

## 4. Idea toward closing (CANDIDATE direction, unchanged and sharpened)

The algorithmic method is still the only known template that is nonrelativizing, nonalgebrizing in effect, and avoids natural proofs: a nontrivial C-SAT or C-CAPP algorithm gives NQP not in C. It gives a concrete use for the census/tape work. A **deterministic additive-constant census for one-sided tests over a circuit class C**, with savings 2^n / n^omega(1), is a derandomized counting algorithm for C. By Williams (2013) and Murray–Williams (2018), such an algorithm gives NQP not in C. So target the census at a restricted C (for example ACC0 composed with threshold, beyond the current frontier) instead of at all of P, where it is equivalent to ZPP = NP. First OPEN arrow: is there a C-specific census with superpolynomial savings for C above ACC0?

## 5. Next lemma

1. Write the census-to-NQP transfer lemma exactly, with the class closure properties it needs (Murray–Williams hypotheses).
2. Test the census on OTR-5 report circuits restricted to depth-2 threshold (THR∘THR), lengths 2 to 8. This is a constructive escape test.
