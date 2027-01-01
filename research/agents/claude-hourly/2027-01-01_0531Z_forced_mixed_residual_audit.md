# Hourly P vs NP review, 2027-01-01 05:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (04:31 to 05:31 UTC)

- j15marti/pvsnp main: unchanged at 695d79c (2026-12-31 11:06Z, canonical GCR-7 spec).
- j15marti/pnp: the only new commit is the 0431Z hourly (E31).
- Drive: one new external note, `Analysis_GCR7_Census_Toward_Separation` (.tex and .pdf, 05:17-05:18Z). It is in folder 1AKAhIGY…, and a duplicate copy exists outside that folder (ids 1B47Bqor…, 1ULIUxz0…, 1h81Mg8-…, 15ZwA-n2…). Section 2 audits it.

## 2. Audit of "Analysis_GCR7_Census_Toward_Separation" (05:18Z)

Sections 1 to 3 restate the GCR-7 spec and the census/tape equivalences. The restatement is accurate:
- approximate count is equivalent to ZPP = NP;
- tape recovery is equivalent to P = NP;
- there is an EXP = ZPP oracle check.

These parts duplicate E30 and E31 (KNOWN). The note correctly claims no separation. What is new is the "Forced Mixed-Difference Residual" conjecture (section 4) and directions 1 to 3 (section 5).

### E32 (PROVED WITH SCOPE): the conjecture's mechanism cannot yield a superpolynomial bound as stated

1. **Counting gap.** The conjecture charges "a linear number" of forced mixed terms. If each recovery costs polynomially much, the total stays polynomial. A superpolynomial total therefore needs a single term's recovery to be superpolynomial. That is the original lower-bound question at a smaller scale, so the "linear number of residuals" structure contributes no amplification.
2. **"Recover" is transcript-relative.** The mixed differences M are functions of the witness omega. A circuit that decides "there exists omega such that ..." receives no omega and never needs to output M(omega) for any omega. Its output is one bit of the existential projection, and cancellation inside that projection is unconstrained. "Must effectively recover (or pay equivalent cost)" has no definition for decision circuits without a transfer theorem. This is the same gap as the CRRP transfer (E20, E24), and the conjecture is equivalent in strength to NP not in P/poly on an NP-hard subfamily.
3. **Direction 3 (eight-entry consistency).** The constraint "consistent with all eight entries on accepting witnesses" applies to the witness-level predicate, not to the decision function. Two instances with the same existential answer may be mapped identically whatever their tables are. No algebraic constraint survives projection unless one is proved.
4. **Direction 1 (restricted XOR–AND, then lift).** Lower bounds in sharing- or depth-limited XOR–AND models are plausible targets. Known lifting theorems, however, go query-to-communication or resolution-to-monotone, never restricted-to-general circuits. A lower bound in such a model, proved by a constructive, large property of the truth table, is natural in the Razborov–Rudich sense and cannot be lifted to P/poly under standard PRF assumptions. Any lift must break largeness or constructivity. Intake rule (c) applies.
5. **Barrier status.** Steps 1 and 2 use only the existential projection, so they hold relative to any oracle. The odd-cycle/parity structure over F_2 does not in itself supply a nonrelativizing step (E26). An Aaronson–Wigderson low-degree extension preserves every F_2 identity invoked, so it does not supply a nonalgebrizing step either.

**Disposition:** the conjecture is a CANDIDATE restatement of CRRP, with no amplification mechanism. The first OPEN arrow is unchanged: an unrestricted transfer from witness-level residuals to decision-circuit size, using a non-simulation, non-natural step.

## 3. Ideas toward closing the proof (CANDIDATE / OPEN), carried forward

1. **Fixed-exponent Sigma_c TIME[n^{1+o(1)}] not in SIZE(n^k) for every k.** This is the minimum viable contradiction lever with P = NP. It is OPEN and blocked by the length barrier.
2. **Algorithmic method.** Nontrivial Circuit-SAT or derandomization, then a lower bound (Murray–Williams; Chen–Hirahara–Ren; Ren–Williams TR26-118). This is the only route that is nonrelativizing and in practice nonalgebrizing. GCR-7 gives no Circuit-SAT savings (E30.1).
3. **GCR-7 intake rule.** Proposals must state items (a) to (e) from the 0431Z report. Add (f): the amplification step from a linear residual count to a superpolynomial size (E32.1).

## 4. Literature and repository search (bounded)

One web search ("circuit lower bound nonrelativizing ECCC December 2026") found only KNOWN items:
- Ren–Williams ECCC TR26-118;
- Chen–Hu–Ren ECCC TR25-184 / arXiv 2511.14038 / ITCS 2026;
- ECCC TR26-167 (threshold wire bounds, not relevant).

No new OpenAI or Google GitHub code addresses the barriers. Earlier runs found none.

## 5. Registry

No RLB change. E32 is an obstruction to a proposed conjecture, not a computational lower bound.

## 6. Cost ledger

- git: one shallow fetch of pvsnp and one fetch of pnp.
- Drive: one metadata query and one read.
- Web: one search.

Logs from earlier runs are not kept across containers. This file is the persistent record.
