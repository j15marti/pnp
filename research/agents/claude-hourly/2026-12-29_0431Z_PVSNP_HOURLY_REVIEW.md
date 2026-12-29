# pvsnp hourly review, 2026-12-29 04:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 03:31 to 04:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd16891 (2026-12-28 14:37Z).
- **j15marti/pnp:** no new commits in the window, apart from the 03:34Z Claude hourly commits (bf50a860 and b6614c24, branch ccr-8d8a5ce7-unasi1), which were already reviewed.
- **Drive 1AKAhIGY…/1XRMiZai…:** one new external note, `forced_repair_degree_excess_2026-12-28.tex/.pdf` (04:17Z; tex id 1G3he_CpJHgUo1I1SCd3N8Ae98FMlmNIQ, pdf id 1STZnAwaN_WH6I_iL6atH3Br3zZ93ifGx). It is reviewed in section 1.
- **Literature recheck:** Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space" (2026-12-13, AI-artifact manuscript).
  - Already cited in pvsnp `research/crossing_context.md`. Not new to the program.
  - It states the claimed Ω(n (log n)^{1/88}) bound for a SPACE[O(n)] function. I re-read only the abstract and intro.
  - The proof is unverified here, and the author says outright that he does not fully understand it. Nothing is imported.

## 1. External note "Forced Repair Ladders and Degree Excess" (04:17Z)

Its summary of repair_histories Thms 1–3, the unique-Fourier results and U3953/U3954 is accurate. Its central contradiction step is **FALSIFIED** (counterexample below).

**(a) The step "triangular matrix of rank D+1 cannot be realized by a low-excess product system" is false.**

- Index the ladder by b = log2 D bits. The triangular acceptance pattern is then exactly LT(i,j) = [i < j], or [i ≤ j].
- Full rank does not imply high degree. The pattern has GF(2) rank D (full), yet its F2 degree as a function of the 2b index bits is exactly b+1.
- Checker: `2026-12-29_0431Z_triangular_degree_check.py` computes exhaustive ANF degree and GF(2) rank for b = 1..6. It output degree b+1 and rank 2^b in every case.
- For D = n^k this gives degree k·log2 n + 1 = O(log n). That fits inside the very s + q = O(log n) degree budget the note claims is violated.
- So the degree-excess bound (projected moments of degree ≤ s+q) puts no obstruction on the ladder pattern. The "Open Lemma" would give no contradiction even if it were proved.
- Matrix rank, which is what communication/rectangle arguments measure, and F2 degree are different measures. The note conflates them.

**(b) The "nonalgebrizing" claim is unsupported, and the reasoning runs backwards.**

- Exact summation of a multilinear or low-degree polynomial over the Boolean cube is the core operation of sum-check.
- The arguments built on sum-check (IP = PSPACE, MIP = NEXP) are the canonical *algebrizing* results (Aaronson–Wigderson 2009).
- High-degree cancellation under cube summation is therefore not evidence of non-algebrization.
- Separately, the black-box ladder is already affinely relativization-blocked (pnp e7358d77; earlier hourly reviews, AB-thesis Lemma 7.17/Thm 7.18).

**(c) The final step "…would then separate P from NP" is a non sequitur.**

- Proving RP = NP ⇒ PH = Θ2^P derives a *consequence* of RP = NP. It produces no contradiction. Zachos' NP ⊆ BPP ⇒ PH ⊆ BPP is a known collapse of the same kind.
- No cited E = NE tally characterization turns that implication into P ≠ NP.
- The relativization remark is also beside the point. A Heller-type oracle with ZPP^A = EXP^A only shows that the implication's hypothesis and conclusion can hold together. The barrier test needs an oracle where RP = NP holds and PH ≠ Θ2^P.

**(d) The Open Lemma also restricts one representation, not all algorithms.**

- It asks for a compiler into the Fourier/product representation. Like the 03:31Z Proposition 1, any contradiction it produced would bind only representations of that form.
- It therefore fails the standing intake check proposed at 03:31Z: does the argument quantify over all algorithms?

## 2. Ideas toward closing (ranked; all OPEN)

1. **Solver-code bridge (unchanged, still the only live Case-C route).** Bound the repair-history length D(n) by the description length of a uniform amplified solver, using a fixed-L Cook–Levin compilation that an affine oracle cannot simulate.
   - Today's falsifier sharpens the requirement. Whatever invariant is charged must separate full-rank/low-degree patterns such as GT from genuinely hard ones.
   - So use an invariant beyond rank and degree. Candidates: approximate degree / sign-rank of the *uncompressed* history, or minimal certificate size per ladder step.
2. **Standing intake checks for external syntheses.** Adopt both of these at SYNTHESIS intake:
   - (i) Does the argument quantify over all algorithms?
   - (ii) Does the "hardness" invariant (rank, degree, excess) actually exceed what GT/EQ/Inner-Product already achieve at polylog cost?
3. **Literature watch.** If the Williams 2026-12-13 distributed-diagonalization lemma is independently verified, its crossing-wire identity is a genuinely nonrelativizing tool, since it uses the circuit's code via self-replay. It is worth auditing for the solver-code handle in item 1.
   - It gives only superlinear-size lower bounds for SPACE[O(n)]. It says nothing toward NP vs P/poly.
   - Status: CANDIDATE literature input. Unverified.

## Sources
- External note (Drive), file ids above.
- Williams 2026-12-13: https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf
- Aaronson–Wigderson, Algebrization, ACM TOCT 1(1), 2009.
- Ren–Williams ECCC TR26-118; Chen–Hu–Ren arXiv 2511.14038 (algebrization barriers via Missing-String; background only, not re-read).

## Registry
No RLB row. A falsifier of an inference is not a computational lower bound, and the F2 degree of GT is KNOWN folklore. Release gate: no action. P vs NP: **OPEN**.
