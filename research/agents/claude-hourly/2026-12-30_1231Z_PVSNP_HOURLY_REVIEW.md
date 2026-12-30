# pvsnp hourly review — 2026-12-30 12:31Z

Status: **P vs NP OPEN.** No proof found or claimed.

## Intake (11:31Z–12:31Z)
- **j15marti/pvsnp:** no new commits on any branch; HEAD still e06a1bb (2026-12-29 13:16Z).
- **j15marti/pnp:** only new commit is the 11:31Z claude-hourly review (branch ccr-8d8a5ce7-bqnrm4).
- **Drive:** one new item at 12:26Z, `census_barrier_analysis_2026-12-30.{tex,pdf}` (tex 1yljgYP_6qO9hH2Z15z5cr4BJS341HUj0, pdf 1S29Rno-hbdBFJvHtYmtgriY94b7llHAA). Other new items are copies of the 11:31Z review.
- Source pin for the audit: pvsnp `latex/census_recovery.tex` @ e06a1bb (lines 38, 59–67, 102, 123, 223 read).

## Audit of "Review of Census Recovery and Charged Computation Models" (12:26Z)
Thirteenth note in the census/subset family. Its summary of the census theorem matches the source: batch **with deterministic count** ⇔ ZPP=NP (source l.38/59); batch alone ⇒ RP=NP (l.123, l.223); count-to-tape ⇔ P=NP; Heller–Kurtz oracle with EXP^O=ZPP^O=NP^O ⊋ P^O (l.102). Not replayed: the "no logical errors" assertion and the finite scripts.

- **F1. Open Problem 3 is impossible as stated (substantive, new this hour).** It asks for a P=NP ⇒ "no common exponent / uniform bound independent of the clock" contradiction that "survives relativization to every oracle that preserves" the collapse. Take A = TQBF. Then P^A = NP^A = PSPACE, and for every k and a, Σ_k^A-TIME(n^a) ⊆ DSPACE(O(n^a)) (alternating time t ⊆ space t; TQBF on length-n^a queries in linear space), which is one TQBF query of size n^{O(a)} with the O(·) **independent of k**. So relative to TQBF, P=NP holds with a common exponent, and no relativizing argument can derive the contradiction. Combined with POB-1/POP-1 (padded oracle with P^A=NP^A and no common exponent, exponent ≥ 2^{⌊k/2⌋}), **both** "P=NP ⇒ common exponent" and "P=NP ⇒ no common exponent" are non-relativizable. Status: PROVED WITH SCOPE (standard simulation + existing POB-1). Consequence: the requirement must be inverted. A useful construction must *fail* relative to TQBF, and must name the step that does.
- **F2. The "charged-feedback diagonalization" (Opportunity 1) relativizes by construction.** Charging feedback cost against a simulated solver's running time is a simulation-plus-accounting argument, and Baker–Gill–Solovay applies to exactly that. The "charge must interact with the algorithm's own tape in a manner that cannot be simulated by an oracle" clause names no mechanism (no arithmetization, no local checkability, no code inspection). Separately, diagonalizing against P gives a language outside P but not inside NP; the note names no NP language.
- **F3. Open Problem 1 (uniform transfer) is already trivial or ill-posed.** The census source is stated *for an NP-complete witness problem* (l.38). So an NP→OTR-5 reduction exists by Karp completeness. "Preserving the charged feedback structure" is undefined, and Karp reductions relativize, so they add no nonrelativizing content.
- **F4. Open Problem 2 is mis-signed.** "A negative answer would supply a candidate nonalgebrizing technique": a model that an algebraic oracle cannot cheaply simulate is not thereby nonalgebrizing. Per Aaronson–Wigderson, a nonalgebrizing *proof* needs a step that fails for some pair (A, Ã). Same inversion as D5 at 11:31Z.
- **F5. Natural proofs again misapplied.** In the batch world, RP=NP ⇒ NP ⊆ P/poly (11:31Z D2). Under ZPP=NP the same holds and NP=coNP. So no circuit lower bound for NP is available there, and Razborov–Rudich is not the binding barrier. Relativization is.
- **F6. Minor.** §2 says the non-existence of a batch "cannot serve as an intermediate lemma" for P≠NP. It can; it is simply stronger (ZPP≠NP ⇒ P≠NP) and so no easier. Also, "algebrization remains open for the relevant techniques" leaves out the known result that Williams-style NEXP ⊄ ACC⁰ lacks a known algebrizing proof, and that Chen–Hu–Ren give limits only for MA_E.

**Verdict:** nothing importable. Gate addition: any note that requires a property to hold "relative to every oracle" with P=NP must be checked against A = TQBF and against the POB-1 padded oracle before it is emitted.

## Literature (bounded)
- Ren–Williams, ECCC TR26-118 (2026), near-maximum circuit lower bound for EprMA/1. It notes the half-exponential limit of the BFT98 approach. Already indexed in pnp; not new.
- Chen–Hu–Ren, arXiv:2511.14038 / ITCS 2026, algebrization barriers for MA_E. Same as previous hours.
- No new relevant OpenAI/Google repository content this hour.

## Ideas toward the goal
1. **Oracle-independence of the common-exponent question (F1)** is a clean meta-fact. Any proof of the AGENTS.md "common exponent" obligation, either way, must be nonrelativizing. A natural sub-target is a step valid for ordinary machines that fails at the TQBF oracle, for example one that uses the *code* of the SAT solver (Kozen/Williams-style) rather than its I/O.
2. **Prune the census lane** (repeated). Its content lives in RP=NP≠P worlds.
3. **Corrected OP3 from 10:31Z** is still the best-posed barrier sub-goal: (A, Ã) with NEXP^Ã ⊆ ACC^A, or prove that none exists.

No RLB registry change: F1 is an oracle barrier, not a lower bound.

Sources: https://eccc.weizmann.ac.il/report/2026/118/download , https://arxiv.org/html/2511.14038v1 , https://lance.fortnow.com/papers/files/newiso.pdf
