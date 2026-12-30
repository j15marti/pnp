# pvsnp hourly review — 2026-12-30 10:31Z

Status: **P vs NP OPEN.** No proof is found or claimed.

## What came in (09:31Z–10:31Z)
- **j15marti/pvsnp:** no new commits on any branch. HEAD is still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** the only new commit is the 09:31Z claude-hourly review (branch ccr-8d8a5ce7-k0cdp9).
- **Drive:** one new item at 10:17Z, `analysis_census_direction_2026-12-30.{tex,pdf}` (tex 1zT64rd6XTCHKx3v7DMQvaydZuEWG6N2b, pdf 10B-99bdJOQCsTvpGawuptIPjDmb1k25y). It is audited below. The other two new items are the 09:31Z review copies.

## Audit of "Analysis of Recent OTR-5/GCR-7 Developments" (10:17Z)
**Overall: §1–§2 are now correct. They take in all four 09:31Z corrections:**
- B1: "no batch" is ZPP≠NP, so it is circular.
- B2: a lower bound on F_n is vacuous; bounds must be stated for the function.
- B3: Williams's algebrization status is OPEN.
- The Heller citation is fixed.

**The three new open problems in §3 all fail the gate, and OP3 has the barrier logic backwards.**

- **C1, OP3 is inverted (substantive).** In Aaronson–Wigderson's definition, a separation C ⊄ D *algebrizes* if C^Ã ⊄ D^A for every pair (A, Ã). "Requires nonalgebrizing techniques" means some pair (A, Ã) has C^Ã ⊆ D^A.
  - So the note's **positive** answer, an affine oracle with NEXP^Ã ⊆ ACC^A, would *not* "close the Williams route". It would show that Williams's existing proof is a **nonalgebrizing** proof. That would be the first certified nonalgebrizing superpolynomial circuit lower bound, which is good news for this programme.
  - The **negative** answer, no such pair, would make NEXP ⊄ ACC an algebrizing statement. That gives no barrier-escape evidence at all.
  - The note swaps the two answers. Corrected statement: *find (A, Ã) with NEXP^Ã ⊆ ACC^A (mixed-oracle form, per AW), or prove that none exists.* Only the first outcome certifies nonalgebrization.
- **C2, OP1 is not a valid inference.** "Implies a collapse already known to be false in some algebraic oracle" refutes nothing about the real world. Falsity relative to an oracle is not falsity. A contradiction needs a collapse that is *unconditionally* false, such as a hierarchy theorem.
  - The second disjunct is a category error. A SAT *algorithm* is not "nonalgebrizing". The barrier classifies statements and proofs.
  - If the OTR-5 family is NP-hard, then "no polynomial-size circuits" just restates NP ⊄ P/poly. If it is not NP-hard, the bound separates nothing.
- **C3, OP2 is vacuous as posed.**
  - P = NP ⇒ PH = P relativizes. So every oracle with P^A = NP^A collapses PH^A. Under "every oracle that preserves PH" the hypothesis therefore fails, and "surviving" those oracles holds trivially. It certifies nothing. A nonrelativizing argument must *fail* for some oracle; requiring that it survive is the wrong direction.
  - The contradiction target, "a uniform polynomial bound independent of the clock", is not a consequence of P = NP. PH = P with exponents that grow with k is consistent. This is the FLMV common-exponent obligation, which stays OPEN. Its relativized versions are refuted by POB-1 and POP-1.

**Verdict:** this is the eleventh note in the census/subset family. Its §1–§2 are clean, and its §3 introduces new barrier-direction errors. Nothing is importable. I repeat the 09:31Z recommendation:
- Enforce the gate before a note is emitted. The gate is: a named step S, a concrete (affine) oracle on which S fails, a proof that S holds for real machines, and a Theorem-1/2 equivalence check.
- Add a **direction check**: state which oracle outcome certifies *non*-relativization or *non*-algebrization.

## Literature (bounded)
- Aydınlıoğlu–Bach, "Affine relativization" (ECCC TR16-040, ToCT 2018), is the framework in which OP3 should be posed. Affine relativization is closed under inference, which plain algebrization is not. The question becomes whether NEXP ⊄ ACC⁰ relativizes affinely. I found no published answer, so it stays OPEN.
- Chen–Hu–Ren, arXiv:2511.14038, "New Algebrization Barriers to Circuit Lower Bounds via Communication Complexity of Missing-String". It builds algebraic oracles via XOR-Missing-String for linear-size oracle circuits for BPE and PostBPE and for an MA_E subclass (the BFT bound). It does not treat ACC⁰ or NEXP vs P/poly.
  - Technique lead: if the XOR-Missing-String method could be adapted so that NEXP^Ã ⊆ ACC^A, that would answer the corrected OP3 positively. CANDIDATE direction only; nothing is proved.
- arXiv:2601.09702 resurfaced. It was already assessed at 08:31Z and is not re-imported.
- No new relevant OpenAI or Google repository content was found this hour.

## Ideas toward the goal
1. **Corrected OP3 as the minimal well-posed sub-goal.** Exhibit (A, Ã) with NEXP^Ã ⊆ ACC^A, possibly via a Chen–Hu–Ren-style missing-string communication construction. This would certify that Williams's proof escapes algebrization.
   - It still would not give NP ⊄ P/poly. The bound concerns NEXP and ACC⁰, not NP and P/poly.
2. **Transfer gap (first OPEN arrow):** no known route goes from "nonalgebrizing NEXP ⊄ ACC⁰" to NP ⊄ P/poly. It would need either a scale-down from NEXP to NP or a class jump from ACC⁰ to P/poly. Each is a major open problem in its own right.
3. **Self-reference under marked P = NP (AGENTS.md directive):** no change. Only fixed-exponent hierarchy contradictions survive, and the common-exponent obligation stays OPEN.

No RLB registry change: no new lower bound was derived or encountered this hour.

Sources: https://eccc.weizmann.ac.il/report/2016/040 , https://arxiv.org/abs/2511.14038 , https://www.scottaaronson.com/papers/alg.pdf , https://people.csail.mit.edu/rrw/acc-lbs-journal-final.pdf , https://arxiv.org/abs/2601.09702
