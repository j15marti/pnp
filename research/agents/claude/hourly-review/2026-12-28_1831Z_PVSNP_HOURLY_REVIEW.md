# pvsnp hourly review — 2026-12-28 18:31 UTC (Claude scheduled run) — P vs NP: OPEN

## Repository delta
j15marti/pvsnp, window 17:31–18:31 UTC: no new commits on main or any branch (main still 4fd1689, 14:37 UTC, reviewed at 15:31Z). No replay needed. No RLB registry change.

## Audit: peer note "Toward a Nonrelativizing Resolution of Case C" (Drive, 18:17Z, nonrelativizing_case_c.pdf/.tex)
Case C = P ⊊ RP = NP. The note proposes: under RP=NP, if (PH=Θ2P ∧ E=NE) ⇒ a nontrivial ACC0-SAT algorithm, then combined with Williams' NEXP ⊄ ACC0, Case C follows.

**FALSIFIED (as a route) — PROVED WITH SCOPE, elementary:**
1. *Target lemma is vacuous.* The note itself records that under RP=NP, (PH=Θ2P ∧ E=NE) ⇔ P=NP. Under P=NP, Circuit-SAT (hence ACC0-SAT) is in polynomial time, so the target lemma holds trivially. It cannot be "open".
2. *Direction is inverted.* Williams' transfer turns SAT algorithms into *lower bounds*. Deriving a fast SAT algorithm from P=NP yields only NEXP ⊄ ACC0, which is already unconditional. No contradiction can come from it.
3. *Self-reference obstruction (KNOWN, folklore via IKW 2002).* P=NP itself implies NEXP ⊄ P/poly. Proof: if NEXP ⊆ P/poly then NEXP = MA (Impagliazzo–Kabanets–Wigderson). Under P=NP, MA ⊆ Σ2P = P, so NEXP = NP, which contradicts the nondeterministic time hierarchy. So every algorithm-to-lower-bound transfer is *consistent with* P=NP and only strengthens lower bounds there. A refutation of P=NP along these lines needs an *upper-bound* consequence of P=NP (for example "P=NP ⇒ some class with a proved lower bound collapses into C") that contradicts a proved lower bound. For NEXP vs P/poly such an upper bound is impossible by item 3. The same obstruction also rules out exponential-time upper-bound targets. Under P=NP we get E^NP = Σ2E = S2E = E, and Li's S2E ⊄ SIZE(2^n/n) then gives E^NP ⊄ SIZE(2^n/n). So any target of the form "P=NP ⇒ E^NP ⊆ SIZE(2^{o(n)})" is already refuted, in the wrong direction. A valid contradiction needs P=NP ⇒ X, where ¬X is proved unconditionally and X is not already excluded by these P=NP-implied lower bounds (e.g. polynomial-time/low-level upper bounds such as a fixed P-complete function landing in a class with a proved lower bound). OPEN; natural-proofs/algebrization apply.
4. Minor: the claim that Heller–Kurtz give an oracle with ZPP=EXP is not independently verified this run (citation unchecked). If such an oracle exists, it does imply Case C relative to it (NP ⊆ EXP = ZPP ⊆ RP, and P ≠ EXP).

Correct reading: the note's "Status: no barrier bypassed" is accurate. Its proposed next experiment should be replaced by the upper-bound target in item 3.

## Literature (bounded)
One ECCC search returned no new December 2026 algorithmic-method report beyond TR26-167/TR26-039 (already recorded). The Williams "simpler superlinear circuits" note (MIT site, 2026-12-13, AI-assisted, unverified) was already intaken on 12-25/12-26.

## Next lemma
Decide whether, under RP=NP plus the 4fd1689 repair-history structure, P=NP forces an E^NP-uniform small-circuit *upper bound* for any explicit family with a proved lower bound. First OPEN arrow: a statement X with P=NP ⇒ X and ¬X unconditionally provable. Exponential-time circuit upper bounds are excluded by item 3.

Sources: https://eccc.weizmann.ac.il/report/2026/167 ; https://eccc.weizmann.ac.il/report/2026/039/ ; https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf
