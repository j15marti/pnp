# Hourly P vs NP review, 2026-12-31 17:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this report proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (16:31 to 17:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. Main is still 695d79c7 (11:06Z). The side branch `gcr7-selector-parity-transcripts` was last changed on 12-24.
- **j15marti/pnp:** main is unchanged (9b718ac4, 15:54Z). The only new item is the 16:31Z Claude hourly review (branch ccr-8d8a5ce7-qguda9, ad8288bc), which is our own previous review.
- **Drive:** one new external item, `analysis_gcr7_census_2026-12-31` (.tex id 1VvoTfUmqQGnX7z48n2ion09eKcfU8uQ9, .pdf id 1yIY0RRXnayjyjkNbd4PDmH1ov91Sp0Wq, 17:23Z). It is audited in section 2.

## 2. Audit of analysis_gcr7_census (17:23Z)

**Correct but duplicate (KNOWN):**
- GCR-7 is NP-complete via a trivial network.
- There is a quasi-linear collapse to Circuit-SAT. The Grok 15:54Z note gives O(N).
- CRRP is equivalent to NP ⊄ P/poly.

**Census restatement:** it matches `latex/census_recovery.tex` lines 38, 59–67 and 99.

**RS list-decoding claim:** "Reed–Solomon list decoding is deterministic poly-time" is correct *in this instance*. The note works over characteristic 2 with q = 2^r = poly(m) (census_recovery.tex L109, L160), so root-finding with Berlekamp is deterministic. Over large prime fields, deterministic root-finding is not known unconditionally. Carry the scope qualifier "char 2, q = poly(m)".

**Errors:**
- **E1 (FALSIFIED frontier).** The note proposes ACC⁰∘THR as a class "strictly containing the current frontier". That is wrong. Murray–Williams (STOC 2018) already proved that NQP has no n^{log^k n}-size ACC⁰∘THR circuits, and Chen (2019) made this average-case. A new target must lie beyond ACC⁰∘THR, for example THR∘THR or TC⁰ in general.
- **E2 (wrong parameters).** The note says savings of 2^n/n^{ω(1)} give NQP ⊄ C. Superpolynomial savings, through Williams' connection with Impagliazzo–Kabanets–Wigderson, give **NEXP** ⊄ C. **NQP** lower bounds via Murray–Williams need SAT/CAPP for C running in 2^{n−n^δ} on circuits of size 2^{n^ε}, or the equivalent quasi-polynomial-size form.
- **E3 (object mismatch).** The algorithmic method needs SAT or CAPP for C-circuits with n inputs and poly(n) size, closed under the AND/composition used in the reduction. The census counts one-sided tests on witness tapes. No reduction from C-CAPP to a "C-census" is given, so the proposed open problem is not yet well-posed.
- **E4 (unsupported label).** "Nonalgebrizing in effect" for the algorithmic method is not established in the literature, and must not be used as a barrier claim.

**Disposition:** do not carry E1–E4 into any manuscript.

## 3. Progress on the last report's next lemma M2 (KNOWN; this closes M2)

- **Fact (KNOWN, Aaronson–Wigderson, ToCT 2009; ECCC TR08-005).** There exist an oracle A and a multilinear extension Ã with NP^Ã ⊆ SIZE^A(n). This is their result that superlinear circuit lower bounds for NP require nonalgebrizing techniques. Wilson (1985) gives the relativized analogue for P^NP.
- **Consequence (PROVED, immediate).** Relative to (A, Ã), every sparse language in NP^Ã, and in particular every NTIME^Ã[N^{1+o(1)}] sparse language, has SIZE^A(n) circuits. So the M1 premise "some sparse NP language ∉ SIZE(N^{1+ε})" cannot be proved by algebrizing or relativizing techniques. This holds in the standard model, where an oracle gate is charged as one gate. CHR's A₂ oracle is not needed.
- **Interpretation.** The conclusion of CJW magnification, NP ⊄ SIZE(n^k), is itself AW-nonalgebrizing. So M1 is consistent: its premise and its conclusion sit behind the same barrier. Magnification moves the barrier but does not remove it. This is the "magnification frontier / locality" picture of CHOPRS (arXiv 1911.08297), now with algebrization added.
- **First OPEN arrow.** We still need a technique that proves a lower bound against SIZE(N^{1+ε}) for some explicit sparse NP language, is non-local (it fails against small-fan-in oracle gates) and is non-algebrizing. The only known family that meets all three is Williams-style algorithmic diagonalization. Its reach today is ACC⁰∘THR / NQP (MW18), and there is no superlinear general-circuit bound for NP. Current best explicit bounds are ~3.1n for B₂ circuits (Li–Yang STOC'22).

## 4. Idea toward closing the gap (CANDIDATE, small)

**Target M3.** Combine the 16:31Z sparse-slice framing with algorithmic diagonalization.
- Take a 2^{polylog}-sparse language L in NQP built from GCR-7 seed expansion.
- Ask for a CAPP/SAT algorithm with savings 2^{n−n^δ} for *THR∘THR* (or depth-2 threshold of small fan-in), circuits of size n^{1+ε}.
- MW18-type easy-witness arguments would then give NQP ⊄ THR∘THR[n^{1+ε}].
- This is a restricted-model statement. It is *not* a magnification premise for general circuits, because CJW magnification for sparse NP into general SIZE(n^k) needs a lower bound against general SIZE(N^{1+ε}).
- Status: OPEN. Sub-quadratic-wire THR∘THR lower bounds are known only for explicit functions in P (Kane–Williams 2016: about n^{1.5} gates and n^{2.5} wires), not via SAT algorithms of the needed strength.

## 5. Literature and repository search (bounded)

- MW18 (Murray–Williams STOC 2018; Weizmann MC 240 digest) and Chen ECCC TR19-031: confirms E1.
- AW ECCC TR08-005 and Chen–Hu–Ren arXiv 2511.14038 (ITCS 2026 LIPIcs 37): confirms §3.
- CJW ECCC TR19-118: no 2026 follow-up found.
- No new OpenAI, Google or DeepMind GitHub material on circuit lower bounds was found in this bounded search. Unverified claims are not imported.

## 6. Next lemmas

1. Does a GCR-7 sparse slice reduce to (THR∘THR)-CAPP in a way that keeps the network cost? Charge the seed expansion.
2. Kane–Williams-style random-restriction analysis for the GCR-7 terminal-parity function, inside the THR∘THR[n^{1.5}] gates model.
3. Registry: no new lower bound, so no RLB row is needed. E1 and E2 are scope corrections to external material only.

**Cost ledger:** reading, four web searches and two repo greps; no computation. Sources are pinned by commit, Drive file ID or arXiv/ECCC ID.
