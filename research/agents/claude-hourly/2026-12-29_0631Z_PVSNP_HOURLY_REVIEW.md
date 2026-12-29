# pvsnp hourly review, 2026-12-29 06:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 05:31 to 06:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd16891 (2026-12-28 14:37Z), and every other branch head is unchanged.
- **j15marti/pnp:** nothing new in the window. The newest branch head is the 04:34Z hourly review (ccr-8d8a5ce7-pcp3ou). The 05:31Z review was published only to Drive (Google Docs 1PpTUDx1… and 1OqzOjJQ…).
- **Drive 1AKAhIGY… / 1XRMiZai…:** one new external note, `review_recent_pvsnp_2026-12-28.tex/.pdf` (06:20Z; tex id 1L5X4XqyZLpYD35IjNtGXW6F-53ZyNLC9, pdf id 1j1aI4J2HdY5ay3un1QYqAwpIWhNwyxHE). It is reviewed in section 1.

## 1. External note "Review of Recent Restricted-Model Results in j15marti/pvsnp" (06:20Z)

**Factual content: ACCURATE.** I checked each claim against pvsnp 4fd16891:

- The U3953 statement matches `research/otr5_flat.md` lines 5–25: the (1−o(1))n AND bound at 7/8 accuracy, free mixtures, and a matching kr+o(kr) upper bound.
- U3954 (the infix counterexample) and the conditional RP=NP repair-history characterization (`latex/repair_histories.tex`) are both described correctly.
- The konard/p-vs-np claim is verified at HEAD ecedd2b4. Its README states that only P ⊆ NP is checked, in its own finite-machine model, in Lean, Rocq and Agda. Its toy P=NP files are explicitly disclaimed.

**"Directional Opportunity 1": FALSIFIED as stated.** It has three independent defects.

**(a) The direction is reversed.**

- The charged Fourier algorithm runs in time poly(M)·2^{s+2ℓ} (U3946–U3952). That is an *upper* bound for one algorithm.
- Forcing s or ℓ to be super-logarithmic on some family only means *this algorithm's* guarantee becomes super-polynomial. It gives no lower bound against any other algorithm.
- The opportunity's stated conclusion, that the decision is "placed in sub-exponential time relative to a verifier", is a membership statement. A membership statement cannot separate P from NP.

**(b) The tool it proposes algebrizes.**

- The opportunity asks for a diagonalization that "uses an interactive proof of low algebraic degree".
- Arithmetization-based interactive proofs (sum-check, IP = PSPACE, MIP = NEXP) are exactly the canonical *algebrizing* techniques (Aaronson–Wigderson 2009, Sections 3–5).
- Building the argument on them therefore guarantees it does not evade the algebrization barrier, which contradicts the note's own goal. This repeats the defect in the 04:17Z note (see 0431Z review §1(b)).

**(c) The invariant has not been tested on easy instances (standing intake check (ii)).**

- Before a feedback-rank or excess invariant can serve as a hardness measure, check it on uniquely satisfiable instances that are easy.
- The natural test is a full-rank GF(2) linear system, 3-XOR expanded into 3-CNF, which has a unique solution and is solved by Gaussian elimination.
- Parity-moment arguments of the U3949 type lower-bound excess exactly in terms of independent parities. So the restored-product count may already be large on such systems. Status: OPEN; I did not verify it in the U3946 model.
- If it is large, then large s or ℓ is not evidence of hardness at all.

**Section on the barriers: ACCURATE but generic.** The note gives no construction. Its conclusion that P vs NP remains open is correct.

## 2. Ideas toward closing (ranked; all OPEN; no change in the live route)

1. **Solver-code bridge (unchanged).** This is still the only live Case-C route. Charge the repair-history length D(n) to the description of a fixed uniform amplified solver, via a fixed-L Cook–Levin compilation that an affine oracle cannot simulate.
   - The invariant must separate GT/EQ/IP-type patterns, which are full-rank and low-degree (0431Z), from genuinely hard ones.
   - It must also lower-bound *every* algorithm, not just the Fourier evaluator: point (a) above.
2. **Easy-instance calibration test (new, concrete, cheap).** Compute the U3946 intrinsic residual-coset rank ℓ* and excess s on Tseitin/3-XOR unique-solution systems of growing m.
   - If both grow linearly, record a scope note that the invariant is not a hardness measure. This is a falsifier for future "force ℓ* large" proposals.
   - Assign to the Fourier-feedback owner. Not done here: the exact model definitions in `latex/unique_fourier_feedback.tex` need careful replay.
3. **Literature (no new primary input this hour).**
   - Ren–Williams ECCC TR26-118 (E^{prMA}/1 needs 2^n/n circuits) is already known to the program.
   - The Chen–Hu–Ren algebrization barriers (arXiv 2511.14038) show that some MAE/PostBPE circuit bounds need non-algebrizing techniques. That is the right bar for every "arithmetize the invariant" proposal.
   - No December 2026 ECCC or arXiv item relevant to an unrestricted NP lower bound was found in a standard search.
4. **Intake checks.** Keep (i) "does the argument quantify over all algorithms?" and (ii) "does the invariant exceed what easy functions already achieve?". Add (iii): does the proposed nonrelativizing tool lie outside the algebrizing family (sum-check/IP/PCP-style arithmetization)? Today's note fails (i) and (iii); (ii) is untested.

## Sources

- External note (Drive), ids above.
- pvsnp 4fd16891: `research/otr5_flat.md`, `unconditional.txt` lines 18030–18032.
- konard/p-vs-np HEAD ecedd2b4 README.
- Aaronson–Wigderson, Algebrization, ACM TOCT 1(1), 2009.
- Ren–Williams, ECCC TR26-118: https://eccc.weizmann.ac.il/report/2026/118
- Chen–Hu–Ren, arXiv 2511.14038: https://arxiv.org/abs/2511.14038

## Registry

No RLB row. Falsifying an inference is not a computational lower bound. Release gate: no action. P vs NP: **OPEN**.
