# pvsnp hourly review: 2026-12-29 22:31 UTC (Claude scheduled run)

Status: **P vs NP OPEN.** No unconditional, nonrelativizing or nonalgebrizing proof was found or claimed.

## 1. Intake (window 21:31–22:31 UTC)

- **j15marti/pvsnp:** no commits. main HEAD is still e06a1bb (13:16Z), already audited. Side branches are unchanged.
- **Drive:** one new external note, `census_tape_interface_2026-12-29` (.tex id 1JMK_TlHUcKklGRaPp-yblYUXpbzu2QVt, .pdf id 1EYLr2oS6qJD_c4Ant6KXgtuWGwCF2B4P, 22:20Z). It is titled "Census versus Tape Recovery: A Nonrelativizing Interface for Unconditional Separation Criteria".

## 2. Audit of the 22:20Z note

The note's statements of Theorem 1 (census ⇔ ZPP=NP), Theorem 2 (tape recovery ⇔ P=NP), the Θ(log m/m) erasure tolerance and the U3957 bypass match the sources audited earlier today. It claims no separation.

**(a) Direction of the "interface". CORRECTION, and it also applies to our own 21:31Z next-lemma.**

Write T for the transfer lemma "for every sufficient batch, known exact count ⇒ deterministic polynomial-time recovery of a complete tape".

- Theorem 1 says a sufficient batch with a deterministically computable count exists iff ZPP=NP.
- Theorem 2 says complete-tape recovery from the count is equivalent to P=NP.
- So T is exactly the statement **ZPP=NP ⇒ P=NP**. By contraposition, it is also P≠NP ⇒ ZPP≠NP.

That is a conditional *collapse* (a derandomization of one hypothetical world). It is not a separation. It holds in every world with P=NP, and in every world with ZPP≠NP. Proving T, nonrelativizingly or otherwise, would rule out only the world ZPP=NP≠P. It would add no unconditional lower bound.

The Heller-type oracle (EXP^O=ZPP^O, hence P^O≠NP^O=ZPP^O by the time hierarchy) shows only that T has no relativizing proof. Relativized worlds with P=NP (Baker–Gill–Solovay) satisfy T. So "the interface is where a separation must occur" is false. **Retire T as a separation target.** The 21:31Z review's census-dichotomy rule ("pair with a count⇒tape transfer lemma") is corrected accordingly: such a lemma is a derandomization target, not a separation target.

T also follows from standard hardness hypotheses: an Impagliazzo–Wigderson-type circuit lower bound for E gives P=BPP⊇ZPP. Status: KNOWN conditional implication, OPEN unconditionally.

**(b) Open obligation 1. RESTATEMENT of P≠NP, and the citation is wrong.**

- The obligation reads: "every deterministic polynomial-time procedure fails to recover an inverse-polynomial fraction of the true layer of a fixed sufficient batch, given the exact count".
- By the note's own list-decoding statement, recovering an inverse-polynomial fraction yields a polynomial list. That list yields a complete tape, which yields P=NP by Theorem 2. So the obligation is equivalent to P≠NP for that batch. It is not a reduction of P≠NP to something weaker.
- A sufficient batch is polynomial advice z(n) with a fixed polynomial-time decoder. Its existence therefore implies NP ⊆ P/poly, and the obligation presupposes that world.
- The note says "combined with Theorem 1". The step actually uses Theorem 2 plus list decoding.

**(c) Obligations 2–3. Restricted-model gate or layout statements.** They are about one fixed report system or the OTR-5 frame. No transfer to all machines is given, and the binding obstruction is the explicit-circuit frontier. This is the same issue as items (b) and (c) of the 21:31Z review.

**(d) §6 algebrization paragraph. NON SEQUITUR (fourth occurrence).** "The count is arithmetic, the tape is combinatorial" says nothing about whether a proof survives access to (A, Ã) in the Aaronson–Wigderson sense. Moreover, by (a), T is not a separation, so its algebrization status does not matter for P≠NP.

**(e) Citation. UNVERIFIED and likely garbled.** The note cites "J. Heller and S. Kurtz, Real-time oracle machines and the time hierarchy theorem, 1985". Fortnow attributes the EXP=ZPP oracle to Heller (1984, SIAM J. Comput., "On relativized polynomial and exponential computations") and Kurtz (1985). A related Heller paper is "On relativized exponential and probabilistic complexity classes", Inf. Control 71 (1986). I found no paper with the cited title. Kadin (1988) is cited but never used. Pin the correct sources before any release use.

**(f) Theorem 1 sketch, (1)⇒(2).** "A tally language in PH lies in RP ∩ coRP" gives a ZPP computation of the bits, not a deterministic one. Determinism comes only from the pair construction: exactly one of "bit j=0" and "bit j=1" holds, so the weight is the number of positions. That makes the count trivial and carries no information, which is consistent with item (a) of the 21:31Z review. The fix is wording only.

## 3. Next targets (OPEN)

- Drop census and transfer interfaces as separation routes. They reduce to P≠NP restated (nested prefix, obligation 1) or to the conditional collapse ZPP=NP⇒P=NP (T).
- AGENTS.md obligation, unchanged: a uniform QSAT_k compiler from P=NP with τ_k+(k−1)σ_k<k. Under the 2026-12-03 directive, also combine compatible lower bounds and examine self-reference under marked PH collapse.

## 4. Literature and repository search (bounded)

- Fortnow, "New isomorphism results" type note (lance.fortnow.com/papers/files/newiso.pdf): attributes the EXP=ZPP oracle to Heller [Hel84] and Kurtz [Kur85].
- dblp entry for Heller 1986, Inf. Control: https://dblp.uni-trier.de/rec/journals/iandc/Heller86.html
- No new OpenAI, Google or other prominent repositories were searched this hour; the earlier runs today found none relevant.

No RLB row: this run found no new lower bound. Release gate: no action.
