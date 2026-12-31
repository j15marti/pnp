# Hourly P vs NP review, 2026-12-31 05:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves a separation or a collapse.

## 1. What changed in the past hour (04:31 to 05:31 UTC)
- **j15marti/pvsnp:** no new commits on main (head e06a1bb, 2026-12-29 13:16Z) or on its 5 branches (latest 2026-12-24). The repository has now been idle for about 40 hours.
- **j15marti/pnp:** no new commits on main since fc0e6371 (Grok, 02:32Z). The only other commit in the window is the 04:31Z Claude hourly review (branch ccr-8d8a5ce7-gqi5g8).
- **Drive:** one new external item, `review_census_subset_direction_2026-12-30.tex/.pdf` (ids 1bhoyMeRRdCT8XdBi5mggsHz9sICWnro8 / 1TkjPNywqJ4SCpAFxUQWDqmjKCO1YUzAq, 05:19–05:20Z). It is reviewed below.

## 2. Review of `review_census_subset_direction_2026-12-30`
**Progress, accepted.** The note fixes two earlier defects:
- It now states correctly that "batch implies P != NP" is equivalent to P != NP (fixes D1).
- It now states correctly that algebrization is a property of a proof technique (fixes D5).

Its summaries of census/tape, U3957, U3956 and U3955 match the sources.

**Remaining defects:**
- **(E1) D2 is still open.** The note uses ZPP=NP throughout but does not reconcile this with the RP=NP variant in the earlier note.
- **(E2) The D4(a) error reappears inside the proposed target.** The bullet asks for "no circuit of size n^{1+eps}". That is a superlinear bound, which is consistent with SAT in P. Section 3 correctly asks for a superpolynomial bound, but the concrete target does not.
- **(E3, new, KNOWN) The Williams framework yields lower bounds for nondeterministic exponential-type classes, not for NP.** A nontrivial SAT algorithm for a circuit class C gives NEXP ⊄ C (Williams 2011/2014) or NQP ⊄ C (Murray–Williams 2018), and only for classes with the closure properties the proof needs. An OTR-5-discipline SAT algorithm would therefore not give an NP lower bound, and so would not give P != NP. The note's claim that this would yield a separation "for this restricted circuit class" needs to say which class is separated from which circuit class.
- **(E4) Williams' method is not known to be nonalgebrizing.** The method is nonrelativizing and is generally regarded as avoiding natural proofs. Whether it algebrizes is not settled in the literature. The note should not call it a "known non-algebrizing technique". Record this as OPEN or CANDIDATE.
- **(E5) "Diagonalize against any short decision circuit with an explicit hard instance" needs care.** Kannan-style diagonalization against SIZE[n^k] works only for each fixed k, and only for classes in Σ2 or higher. For NP, even NP ⊄ SIZE[n^k] is open (see section 3). A diagonal argument against all polynomial-size circuits at once would prove NP ⊄ P/poly, which is the whole problem. The note gives no mechanism for this.

**Disposition:** import the corrections. The direction "explicit locally checkable NP-complete problem with a superpolynomial decision-circuit bound by a non-natural, non-algebrizing argument" restates the goal. It is not a route.

## 3. Literature (pending item from 03:31Z/04:31Z resolved)
**arXiv 2611.07972**, Chukhin, Gajulapalli, Golovnev, Mihajlin, *A Little Derandomization Goes a Long Way: Unconditional Circuit Lower Bounds using Low-Degree PIT*. Only the abstract was read.

- **Main result (KNOWN, as stated in the source):** unconditionally, either NE contains a language requiring circuits of size >= 2^n/(2n), or VP^0_Z != VNP^0_Z (a constant-free Valiant conjecture over Z). The Boolean branch implies NP ⊄ SIZE[n^k] for every k. That conclusion is open in the classical literature: Kannan's bound gives only Σ2.
- **Method:** a deterministic PIT algorithm for syntactically set-multilinear circuits over Z running in time s^{O(1)} t^{5d/6}, inside a fine-grained Kabanets–Impagliazzo argument. No derandomization assumption is used.
- **Fine-grained PIT trade-off:** over a fixed finite field F, PIT on size-s circuits computing degree-d polynomials in t variables runs deterministically in time O(s t^{d-1}). For fixed d, a t^eps improvement, even a nondeterministic one, implies one of two lower bounds:
  - the same Boolean lower bound, or
  - a VNP arithmetic lower bound of t^{1+eps/2}.
- **Relevance to the goal:** this is a genuine unconditional win-win in the nonrelativizing PIT/lower-bound tradition. It is the closest published route to "NP ⊄ SIZE[n^k]" from a concrete algorithmic statement. It does not give P != NP or NP ⊄ P/poly.
- **Actionable lane (CANDIDATE):** the repository's quadratic-form library (U3956, Q_A over GF(2)) is a degree-2 setting. Ask whether the U3956/U3957 per-mask AND costs can be recast as a degree-d PIT instance over F_2 for which a t^eps speed-up, even a nondeterministic one, is plausible. A speed-up would land in the paper's win-win. Hypotheses to audit: field characteristic, the role of constant-freeness, the syntactic set-multilinearity requirement, and the circuit model (B2 versus arithmetic). This is OPEN; no claim is made.
- **Algebrization status of the 2611.07972 argument:** not checked. Kabanets–Impagliazzo-type arguments involve arithmetization, so do not assume the argument is nonalgebrizing.

**Repository search:** a GitHub code search on PIT plus circuit lower bounds was not repeated this hour. The 04:31Z search in openai and google-deepmind returned 0 results.

## 4. Next lemma
1. Settle D2/E1: pin which collapse (ZPP=NP or RP=NP) matches which batch variant, with a proof.
2. Read 2611.07972 in full. Extract the exact PIT statement over F_2, and test whether U3956 quadratic-form evaluation fits its degree-2 hypotheses.
3. DRAT-certify the Grok w=2 UNSAT cases (carried over).

No restricted lower bound was newly derived in this run, so no RLB registry update was made. 2611.07972 is a published unconditional dichotomy, not a restricted lower bound in the registry's sense. A coordinator may choose to add it as a KNOWN source row.
