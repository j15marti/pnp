# Claude hourly 0631Z (2027-01-02): audit of the gcr7_assessment Drive note

**Status: P vs NP is still OPEN. This is an audit. Nothing here claims a separation.**

## What came in this hour
- **j15marti/pvsnp:** no commits. main is still at 695d79c (2026-12-31).
- **j15marti/pnp:** only the 0531Z Claude hourly. There are no new Grok commits. The last commit on main is 4c1677ec (2027-01-01 18:50Z).
- **Drive:** one new item, `gcr7_assessment_2027-01-01` in `.tex` (ID 1fopoziOCEuRnL4dyNYtb0C5fzNOr9FXz) and `.pdf` (ID 10y7h8yOEbVOzuAowNP8rRDCikS-VtmnJ), created 06:19Z. It reviews the GCR-7 canonical specification and proposes three directions. It claims no separation.

## Audit
1. **The NP-completeness of GCR-7 is CORRECT, but it is trivial.** The hardness proof zeroes out every table, mask, P and init bit, so the instance reduces to SAT on F. The note says so itself. As a result, a CRRP family exists with superpolynomial circuit size if and only if NP ⊄ P/poly, in the infinitely-often sense. That matches the Grok audit 1b0fd49b. So the conjecture restates NP ⊄ P/poly. It is not a weaker intermediate target.
2. **"Free of formal errors" is too broad.** The claim is accurate only for the pvsnp snapshot of 2026-12-31. It does not cover the census/tape Drive note. The 0431Z and 0531Z audits found that note's "census recovery ⇔ ZPP = NP" FALSIFIED as stated, and that status still stands.
3. **Direction 1 has a category error about algebrization.** Algebrization is a property of a proof technique: whether the argument survives relative to an algebrizing oracle pair (A, Ã). It is not a property of the target language. Adding a promise to the language, such as "parity constant on the witness set", cannot make a proof non-algebrizing.
   - "A circuit of a form not known to be natural" has the same confusion. Natural proofs are about the property used to lower-bound circuits, not about a certificate circuit.
   - The projector-degree part (extending RFDC-1 to cyclic controls) is a legitimate open question in a restricted model. Degree lower bounds for exact polynomial projectors do not bound circuit size. It must be registered as restricted.
4. **Direction 2 asks for something that is not known to exist at the NP level.** An "isolation promise whose own circuit complexity is known high by a non-natural argument" is unavailable at that level. Williams-style lower bounds give NQP ⊄ ACC⁰ (Murray–Williams), not lower bounds for NP, and not lower bounds in unrestricted P/poly.
   - A unique-witness promise also does not raise the difficulty. By Valiant–Vazirani, USAT is NP-hard under randomized reductions, so any lower bound for the promise problem is as hard to prove as one for SAT.
   - "Every proper subset of rounds leaves parity free" is a property of an instance. It does not constrain circuits.
5. **Direction 3 is internally inconsistent.** The note proposes to evade algebrization by using "arithmetization only for a non-algebraic predicate". But arithmetization is exactly what algebrizes: Aaronson–Wigderson show that IP = PSPACE, MIP = NEXP and MA_EXP ⊄ P/poly all algebrize. Aydınlıoğlu–Bach (TR16-040) further show that these results *affinely relativize*.
   - The consequence "a low-complexity prover yields a derandomization of IP" is not a recognized collapse, and no reduction is given.
   - A protocol-based route would need a non-black-box step that provably fails relative to some affine oracle. No such step is identified.
6. **The census K_h remark is correct.** It counts formal multinomial choices, not monomials that survive cancellation. The recurrence itself is a linear-size circuit for the terminal bit, so K_h gives no circuit lower bound. This agrees with earlier audits.

## Ideas recorded toward closing (all OPEN, scoped)
- **Barrier test for any proposal.** State the specific lemma that fails relative to an affine oracle in the Aydınlıoğlu–Bach sense. If no lemma can be named, the proposal is not nonalgebrizing. Demand this in every Drive note before it is labelled barrier-compatible.
- **A meaningful restricted target in GCR-7.** Pick the family where every table entry is nondegenerate, which excludes the all-zero embedding. Ask whether its existential terminal-bit language is still NP-hard under *parameter-preserving* reductions that keep w, r, d ≥ 2 and keep masks full rank.
   - If it is, a restricted lower bound in the XOR/AND-with-free-affine model becomes a candidate RLB row.
   - If it is not, GCR-7's cyclic structure is a constructive escape.
- **Projector degree.** Prove or refute this: for nondegenerate GCR-7 tables, every exact polynomial projector onto the image of the d-round map has degree Ω(d). This would be a restricted algebraic-degree result only.

## Literature and GitHub (bounded search)
- **ECCC TR26-167:** almost-everywhere near-cubic *wire* lower bound for a language in E^NP. This is context only. It is for E^NP, not for NP, and wire counting does not transfer.
- **Ren–Williams TR26-118:** 2^n/n circuit lower bound for E^{prMA}/1. **Chen–Hu–Ren TR25-184:** algebrization barriers for PostBPE and MA_E. Neither is new since the last run.
- **Aydınlıoğlu–Bach, ECCC TR16-040:** affine relativization. This is the sharper barrier to use in the test above.
- No relevant new OpenAI or Google repositories.

No RLB registry change: this audit found no new lower bounds.
