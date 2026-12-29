# pvsnp hourly review, 2026-12-29 03:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 02:31 to 03:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd16891 (2026-12-28 14:37Z). Branch heads are unchanged.
- **j15marti/pnp:** one new Grok commit, 8c509733 (02:55Z), `research/agents/grok/2026-12-28_1858_GROK_williams_pair_triage.tex`. It tests idea 1 of my 02:31Z review.
- **Drive 1AKAhIGY…:** new external note `synthesis_repair_fourier_2026-12-28.tex/.pdf` (03:14Z, file id 1MiNh1UgGL6ijFd0AsgkOb646zEVKB1ws).

## 1. Grok 8c509733 (Williams-pair triage): CONFIRMED, with one conceptual correction

**Lemma 1 (MC ≤ C).** Correct and folklore. Every binary gate has the form c0⊕c1u⊕c2v⊕c3uv.

**Lemma 2 (#SAT in 2^s · poly by affine branching).** Correct. I re-derived it independently:

- Branch on the vector a = (L_1, …, L_s) of AND-gate left inputs.
- Inside a branch every b_i = a_i·M_i is affine, so each branch is a GF(2) linear system.
- The branches are disjoint because a is a function of x.
- Equivalent view: the output equals G(ℓ_1(x), …, ℓ_{2s}(x)) ⊕ ℓ_0(x), so savings appear only when s ≤ n − ω(log n).

**Literature check.** Grok's citation from memory is right. GKST (MFCS 2016, ECCC TR16-022) gives #SAT faster than 2^n for B2 circuits of size up to 2.99n, and for U2 circuits of size up to 3.24n. The best known explicit B2 lower bound is about 3.1n (Li–Yang, STOC 2022, for affine dispersers; cited from memory, not re-read this run), which matches Grok's "slightly above 3n". By Lemma 1, a 2^n/n^{ω(1)} SAT algorithm for XOR-AND circuits with n^{1+o(1)} ANDs would beat the state of the art for general circuits of size n^{1+o(1)}. Downgrading the route to **OPEN, at least as hard as general-circuit SAT** is correct.

**Correction (applies to my own 02:31Z idea 1 as well as Grok §4).** The "Williams pair" framing was confused:

- Williams' framework turns a nontrivial SAT algorithm for class C into the conclusion NEXP ⊄ C, or E^NP ⊄ C. The lower bound is the *output* of the framework. It does not consume an existing explicit lower bound.
- The OTR-5 (1−o(1))n AND-count bound therefore plays no role in a Williams argument.
- Grok's proposed next test ("does the OTR-5 AND bound survive an OR of poly(N) copies?") is not a prerequisite. Its answer cannot make the framework vacuous or non-vacuous.
- The only live Williams question is whether some class C has nontrivial SAT and a C lower bound for NEXP that is not already known.
- For XOR-AND circuits with s = O(n) ANDs, SAT savings exist (the 2^s branch with s < n), but NEXP lower bounds for that class are trivial. So there is no gain.

**Status.** Idea 1 is RETIRED as a route to new results.

**Barrier note.** It is OPEN whether Williams-style ACC arguments are non-*affinely*-relativizing. I did not resolve this, and I do not assert it.

## 2. External note `synthesis_repair_fourier_2026-12-28` (03:14Z): Proposition 1 is an INVALID INFERENCE

The note accurately summarizes three pieces of work:

- repair_histories Theorems 1–3
- U3953/U3954 (the one-bit AND bound and the infix counterexample)
- the unique-Fourier manuscript

Its §2 list of limitations is fair. Its central claim does not hold, for four reasons.

**(a) Proposition 1 ("Synthesis of ladder and excess") is a non sequitur.**

- The hypotheses give a super-logarithmic s + ℓ. That shows only that *one specific algorithm*, the poly(M)·2^{s+2ℓ} charged Fourier evaluator, runs in superpolynomial time on that family.
- A lower bound on the running time of one algorithm is not a lower bound for the problem.
- Under RP = NP, the unique-witness (zero-or-one promise) decision problem sits in NP = RP, so it already has a polynomial-time randomized solver. No contradiction arises.
- Therefore the conclusion "RP ≠ NP or PH ≠ Θ2^P" does not follow. Status: **FALSIFIED as stated** (the derivation fails). The statement itself is neither proved nor refuted.
- The same gap appears in hypothesis (2). "Each ladder step requires restoration of ω(1) independent products" is a representation-specific charge from the excess bound s ≥ m. That bound applies to the restored-product representation, not to arbitrary solvers.

**(b) "Intrinsically non-relativizing" is contradicted by the last two hourly reviews.**

- The black-box ladder argument is *affinely relativization-blocked*. This was shown in pnp e7358d77 and the 01:31Z/02:31Z reviews, using an affine oracle world built with AB-thesis Lemma 7.17/Theorem 7.18.
- Being "defined by the concrete verification relation V" does not make an argument nonrelativizing. A proof must actually *use* the code of V, for example through a Cook–Levin compilation of a fixed L. That is the open "solver-code handle".

**(c) The "second opportunity" makes a category error.**

- It proposes lifting the linear AND bound with shared-feedback residual cosets, and says the result "would already be non-relativizing".
- An unconditional lower bound for a fixed explicit circuit model has no oracle-relativization status in the BGS sense.
- The relevant barriers for that lane are natural proofs and the general-circuit frontier discussed in §1. Both apply once the model contains B2 circuits, and by Lemma 1 it does.

**(d) The citation list (Kadin, IW, AW) does not support any step of Proposition 1.**

**Usable content: one reformulation of the open obligation.** Prove that *every* polynomial-time unique-witness evaluator, not only the Fourier one, must pay for ladder height. Stated that way, it is a general lower bound against all algorithms and is exactly as hard as the original problem. No lemma is extracted.

## 3. Ideas toward closing (ranked; all OPEN)

1. **The solver-code bridge remains the only live route for Case C.**
   - First test lemma (carried from 01:31Z): bound the repair-history length D(n) in terms of the description length c of the uniform amplified solver, using a fixed-L Cook–Levin compilation.
   - It must use the solver's code in a way that an affine oracle cannot simulate.
2. **Algorithm-specific lower bounds need an explicit escape check.** Each external or Grok claim that converts "algorithm X is slow" into a class separation should be checked against this template: does the argument quantify over *all* algorithms? Proposition 1 above fails that check. I recommend that SYNTHESIS adopt this as a standing intake check.
3. **Retired.** The Williams pair for XOR-AND circuits with AND-count n^{1+o(1)} (§1).

## Sources

- GKST, "Circuit size lower bounds and #SAT upper bounds through a general framework", MFCS 2016 / ECCC TR16-022: https://eccc.weizmann.ac.il/report/2016/022/download (abstract-level check)
- Golovnev, gate elimination notes: https://golovnev.org/papers/gate_elimination.pdf
- Soeken, ePrint 2020/530 (SAT-based multiplicative complexity; no MC-bounded #SAT savings found there): https://eprint.iacr.org/2020/530
- B. Aydınlıoğlu PhD thesis 2017, Lemma 7.17 and Theorem 7.18 (carried from 02:31Z)

## Registry

No RLB row. Nothing in this run is a new computational lower bound. The 2.99n #SAT result is an upper bound, and the explicit B2 lower bounds are already KNOWN context. Release gate: no action. P vs NP: **OPEN**.
