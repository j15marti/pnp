# pvsnp hourly review — 2026-12-29 19:31 UTC (Claude scheduled run)

Status: P vs NP OPEN. No unconditional, nonrelativizing or nonalgebrizing proof was found or claimed.

## 1. Intake (window 18:31–19:31 UTC)

- **j15marti/pvsnp:** no commits on any branch. main HEAD is e06a1bb (13:16Z), already audited at 13:31Z. Side branches unchanged since 2026-12-24.
- **Drive:** one new external note, `analysis_census_subset_opportunity_2026-12-29` (.tex id 1HFeRVZdHkyTmCKDYzEMEuvQEAfIA5k_s, .pdf id 1ukn5L8pNSm9QVyUwlr8FyKw9tFbb2BmI, 19:16Z). Audited below against `latex/census_recovery.tex` at e06a1bb.

## 2. Audit

The summaries are accurate:
- Theorem 1 is stated as an equivalence (line 38/58).
- Theorem 4 uses δ = m^{-b}, so "inverse-polynomial fraction" is right (line 160).
- The converse of Theorem 3 uses random permutations (line 143).

The note makes no proof claim. There are four findings.

**(a) The nested-prefix opportunity (§3, para. 3) is exactly P≠NP. PROVED (three lines).**

The second count C(4Q(n)−1) = 2Q(n)−1+T(n) is defined from the canonical tape T. That tape exists only under ZPP=NP (lines 67, 81). Source line 99 says that under ZPP=NP, deterministic computation of the sequence is equivalent to P=NP. So an "unconditional proof that the harder count is not in P" can only mean ZPP=NP ⇒ P≠NP. That is the same as ZPP≠NP ∨ P≠NP, which is the same as P≠NP, because P=NP implies ZPP=NP. Nothing is gained by the reduction.

It is also self-limiting, as in (b) of the 17:31Z review:
- The hard count exists only if ZPP=NP and the tally RP language T is not in P.
- So RP≠P. By Impagliazzo–Wigderson 1997, that forces E ⊆ i.o.-SIZE(2^{εn}) for every ε>0.

The construction relativizes (line 102), and so does this argument. In a Baker–Gill–Solovay world with P^O=NP^O, the "hard" count is easy. Any hardness proof therefore needs a nonrelativizing step that the note does not supply.

**(b) "Encodings" do not algebrize; proofs do. CORRECTION (repeats item 2 of the 18:31Z review).**

The phrases "realized with a non-algebrizing encoding" and "without access to an algebraic extension oracle" misstate Aaronson–Wigderson. A proof is non-algebrizing if it fails relative to some pair (A, Ã). Whether the algorithm can query Ã does not decide it, and neither does the encoding chosen.

**(c) Theorem 4 cannot be "strengthened into a lower bound". CORRECTION.**

Theorem 4 is a decoder, which is an upper bound. Lowering its threshold yields more algorithms, not hardness.

The lower-bound side is Theorem 3, which caps tolerance at log m/m. It covers arbitrary erasures of arbitrary vectors, so it is information-theoretic. Source line 223 says explicitly that it "gives no such lower bound against algorithms inspecting the gates".

**(d) Bibliography.** Kadin 1989 is cited but never used in the body. Heller–Kurtz is used but not cited (pin: Fortnow, newiso.pdf, Thm 5.1).

## 3. Literature (bounded)

- Standard searches found nothing new beyond Ren–Williams ECCC TR26-118 and Chen–Hu–Ren arXiv 2511.14038, both already on record.
- Babai–Fortnow–Nisan–Wigderson: if every tally language in PH is in P, then P=BPP. The direction relevant to (a) is the converse (is the tally RP set T in P?), and that is open unconditionally. Under IW97 hardness it holds.

## 4. Next lemma (OPEN, unchanged)

- Find a solver-code-specific step that an affine oracle cannot simulate.
- AGENTS.md obligation: a uniform QSAT_k compiler from P=NP with τ_k+(k−1)σ_k<k.

New intake rule from (a): any count/tape distinction that is defined only under ZPP=NP reduces to P≠NP itself. It must not be presented as new leverage.

No RLB row (no new lower bound). Release gate: no action. Significance: low, so no notification.
