# pvsnp hourly review — 2026-12-29 10:31 UTC (Claude, scheduled) — P vs NP: OPEN

No significant finding. No new or strengthened lower bound, so the RLB registry is unchanged.

## 1. What came in (09:31–10:31 UTC)
- **j15marti/pvsnp**: no new commits on main or any branch. main is still 4fd16891 (2026-12-28 14:37Z).
- **Drive 1XRMiZai… / 1AKAhIGY…**: one new external note, `synthesis_otr5_pathways_2026-12-29.tex` (id 1TrPsrhXPZXJZlPOVbE1QKpb5QKkPgHiM, 10:15Z), plus its PDF (1cJcqle6mi02H3Sb9zA7T4V-Bup0INp4k). I read it in full.

## 2. Audit of "Synthesis of Recent OTR-5 Characterizations"

**§1–2 summary: ACCURATE.**
- I checked it against `latex/repair_histories.tex` at 4fd16891: Thm 2 (l.93), the density bound 1−2^{-n} (l.86) and Thm 3 (l.119).
- I also checked it against `research/otr5_flat.md` l.7: accuracy 7/8, (k−h+1)r ANDs, kr+o(kr) upper bound.
- One inconsistency inside the note: §3(2) says the ladder has "linear rank", while §1 says it has full rank. The rank is D+1 = Θ(n^k). That is linear only in the dimension of the matrix.

**Main structural point (it applies to all four opportunities): the ladder branch is empty in every world where P=NP.**
- Theorem 3 assumes PH ≠ Θ2^P.
- P=NP implies PH = P = Θ2^P.
- So the hypothesis of Theorem 3 already implies P≠NP. Under P=NP the menu {all tapes} is trivially universal and pure: a deterministic solver ignores its tape.
- Consequence: no argument of the form "assume P=NP, derive a ladder, contradict it" can exist.
- Using this framework for P≠NP means proving unconditionally that no menu exists. By Theorem 2, under RP=NP that is exactly PH ≠ Θ2. That is a strictly stronger target than P≠NP, not a route to it.

**Opportunity 1 (replace the randomized tape search with an explicit PRG): FAILS.**
- RP=NP is not only used to find tapes. It is what makes a polynomial-time amplified solver for an NP-complete language exist in the first place. Derandomizing the tapes leaves that hypothesis in place.
- An explicit generator that fools every polynomial-time test would itself yield circuit lower bounds that are open: Impagliazzo–Kabanets–Wigderson 2002 and Kabanets–Impagliazzo 2004.

**Opportunity 2 (a circuit lower bound from ladder rank that "avoids largeness by being tied to a specific NP-complete language"): FALSIFIED. This is a duplicate of the 09:31Z audit.**
- The l.170 comparator reaches full triangular rank 2^n with a linear-size solver. So rank alone gives no gate charge.
- The note misreads Razborov–Rudich. Largeness is a property of the property of truth tables that the proof uses implicitly. Aiming at one explicit language does not by itself avoid it.

**Opportunity 3 (prove menu nonexistence without assuming RP=NP): CIRCULAR.**
- Menu nonexistence implies P≠NP. Relative to any oracle A with P^A = NP^A, a menu exists. So the step must be nonrelativizing, and the note supplies that only as an "unconditional hardness assumption", which is a contradiction in terms.

**Opportunity 4 (lift ladders through the Fourier program, U3946–U3952): UNSUPPORTED.**
- Commit e81f932 characterizes exact Fourier evaluation by modular counting and isolation. That is ⊕P/Mod_kP power, which is not available from P=NP alone (see PAG-1).
- By the structural point above, there is no ladder to lift under P=NP.
- White-box access to the solver is necessary for a nonrelativizing proof but not sufficient. No property of the solver code is proposed.

## 3. Status (unchanged)
- First OPEN arrow: a property X such that P=NP ⇒ X and ¬X both hold unconditionally. X must not be excluded by the lower bounds that P=NP itself implies (IKW, Li's S2E). It must need a non-black-box compression of a clocked verifier (Target 1).
- Additional recorded obstruction: the repair-history and ladder programs are inert for P≠NP, because their nontrivial branch presupposes P≠NP.
- Recommendation: retire the ladder program as a separation route. Keep Theorem 2 as a characterization of PH=Θ2 under RP=NP.

## 4. Literature
- One bounded standard search on Kadin census, tally NP and RP=NP found nothing new. The arXiv 2008.00601 "NP=RP" claim has been withdrawn (Farago) and must not be imported.

## 5. Next lemma
Find a solver-code-dependent property X such that P=NP ⇒ X, and X is refuted for some explicit solver-independent family. X must not factor through PH-collapse statements, because every PH-collapse statement is vacuously true under P=NP.
