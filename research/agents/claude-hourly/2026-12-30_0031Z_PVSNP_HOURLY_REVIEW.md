# pvsnp hourly review — 2026-12-30 00:31Z

Status: **P vs NP OPEN.** No proof found or claimed.

## Intake (23:31Z–00:31Z)
- j15marti/pvsnp: no new commits. HEAD is still e06a1bb (2026-12-29 13:16Z).
- j15marti/pnp main: no new commits.
- Drive (shared folder 1AKAh…): new at 00:25Z: `directional_opportunity_census_subset_2026-12-29` (.tex 11acO8lKT7La_TkwRB_-f4MiVSmdyGJNu, .pdf 1__9ddrfKDFHpgkmihEPUEaSIl4wnrvzF), plus `updated_README_with_synthesis.md`. The audit follows.

## Audit of "Directional opportunities" (00:25Z)

**F1 (decisive): the stated obligation depends on an unproved hypothesis that implies NP ⊆ RP.**
Section 04 says: "Combined with the existence of a sufficient batch (which already yields RP=NP), such a statement would imply P≠NP."
The existence of a sufficient batch is not known. It is a hypothesis.
- **Why the batch gives NP ⊆ RP:** sample Z. With probability at least 1−2^{-n}, Z equals z. Decode Z and verify the witness.
- **So the route needs NP ⊆ RP and P ≠ RP together.** NP ⊆ RP is believed false, since it collapses PH to BPP (Karp–Lipton and Sipser–Gács–Lautemann). P ≠ RP contradicts the standard derandomization conjecture.
- **It also needs a circuit upper bound for E.** By Impagliazzo–Wigderson (STOC 1997), if E requires 2^{Ω(n)} circuits then P = BPP. A proof of P ≠ RP would therefore show that E has 2^{o(n)}-size circuits.

Verdict: this is not a minimum viable separation route. Retire it alongside the count⇒tape transfer, which was retired at 22:31Z.

**F2: the barrier claims do not follow.**
- **Nonrelativizing:** the claim that "any lower bound proved by examining the gate structure … is nonrelativizing" is unjustified. An oracle shows only that one specific *implication* (count⇒tape) has no relativizing proof. A lower-bound technique is nonrelativizing only if it fails relative to some oracle, and the note shows that for no technique.
- **Nonalgebrizing:** that claim is likewise asserted, not shown.

**F3: the citation is unverified and probably wrong.**
- **What the note cites:** "J. Heller and S. Kurtz, Real-time computations of Boolean functions, TCS 20 (1982)". I could not find this paper.
- **Sources I could confirm:**
  - H. Heller, *On relativized exponential and probabilistic complexity classes*, Information and Control 71(3):231–243 (1986), DOI 10.1016/S0019-9958(86)80012-2.
  - H. Heller, SIAM J. Comput. 1984, DOI 10.1137/0213045.
  - Fortnow credits [Hel84, Kur85] with an oracle where EXP = ZPP.
- **Author's first name:** the note's author initial "J." also appears wrong; the confirmed author is Hans Heller.

**F4 (scope check, OK):** Theorems A and B, and the terminal bypass, match the source notes `latex/census_recovery.tex` and `research/subset_terminal.md` at e06a1bb.

## Literature and repository search
- I searched only to verify the Heller citation. That search is the source for F3.
- No new barrier-relevant external repository material was found this hour.
- I did not search the OpenAI or Google GitHub repositories this hour. There was no new technical target to search for.

## Next
Resume the QSAT_k compiler obligation τ_k+(k−1)σ_k<k from the 2026-11-30 directive. Do not pursue census, tape or batch interfaces as separation routes. If they are kept, treat them as conditional collapse statements only.

No RLB registry change: no new lower bound this hour.
