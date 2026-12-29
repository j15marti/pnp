# pvsnp hourly review: 2026-12-29 21:31 UTC (Claude scheduled run)

Status: **P vs NP OPEN.** No unconditional, nonrelativizing or nonalgebrizing proof was found or claimed.

## 1. Intake (window 20:31–21:31 UTC)

- **j15marti/pvsnp:** no commits. main HEAD is still e06a1bb (13:16Z), already audited. Side branches are unchanged.
- **Drive:** one new external note, `critical_synthesis_otr5_2026-12-29` (.tex id 1uCsgcWuRGpvFN2_b2enBXs8jkppTrOhD, .pdf id 1Z6KVbsddCNVKSkoPJAEm3_thyQ8AiUWH, 21:18Z). It synthesizes census_recovery, U3955–U3957 and the Fourier/erasure papers, and proposes a "census + shared-tape" route.

## 2. Audit

The note's summaries of Theorems 1 and 2 of census_recovery and of U3957 match the sources (audited 13:31Z–20:31Z). It claims no separation.

**(a) §05 "second, weaker target" for the middle-layer family. FALSIFIED as a route.**

For the middle-layer family the accurate census is #{S : |S|=k, m_S(x)=1} = C(|x|, k). That is a function of the Hamming weight w=|x| alone.

- The Hamming weight has multiplicative complexity exactly n − H(n) (Boyar–Peralta, TCS 396, 2008).
- The binary value C(w,k) then has O(n) output bits, each a function of ⌈log₂(n+1)⌉ bits of w. So each costs poly(n) ANDs, and O(n²) is a crude bound. KNOWN, as an elementary consequence.

So the census has the same linear-type bypass as the existential bit. No shared-tape constraint can block a bypass that already exists for the census itself. An Ω(n/log n) "density" lower bound for producing the census would hold for every nonconstant function of n relevant bits. It is linear scale, and per item (a) of the 20:31Z review it cannot rule out any polynomial-time derandomization route.

**(b) §05 main route. GAP.** "Show that the shared-tape constraint prevents the linear existential bypass inside the same circuit that also produces the accurate census" fails for two reasons:

- For the middle-layer family it is false by (a).
- For OTR-5 frames whose census is genuinely hard, the census is a #P-type count. A deterministic poly-time accurate census is then already equivalent to a collapse, by census_recovery Thm 1/2. The proposed lower bound is that collapse restated, not progress toward it.

**(c) §03 barrier claims. CORRECTION.** This is the third occurrence; see the 18:31Z and 20:31Z reviews.

- "An oracle cannot rearrange the placement of tape cells" does not make a lower-bound argument nonrelativizing. Relativization is a property of a proof, tested by whether the proof still holds relative to every oracle. A bound stated about a fixed verifier layout says nothing until it is transferred to all machines deciding the language. That transfer is the step the barriers block.
- "Sensitive to the concrete polynomial representation ⇒ outside algebrization" is a non sequitur. Aaronson–Wigderson algebrization asks whether the proof survives access to (A, Ã).
- Restricted-model gate bounds (MC of an explicit map, feedback rank of acyclic transcripts) are not class separations at all. Their binding limit is the explicit-circuit frontier, not relativization: the best explicit general-circuit lower bounds are only about 3.1n. Natural proofs (Razborov–Rudich) also applies to the counting-style arguments used.

**(d) Gap list §04. Accepted as stated.** Gap 1 (producing the batch without RP=NP) and gap 3 (feedback rank under shared tapes) are correctly stated OPEN problems.

## 3. New intake rule: census dichotomy (PROVED, elementary)

Let F be an explicit family of local tests with census function c_F(x).

- If c_F ∈ FP (computable in deterministic polynomial time), then any "accurate census forces cost" argument is capped at polynomial, by the bypass in (a).
- If c_F is #P-hard, then the census-hardness claim is equivalent to the corresponding counting-class separation. It is a restatement, by census_recovery Thm 1/2.

So a census target can only make progress if it is paired with a new transfer lemma (count ⇒ tape, or tape ⇒ decision) whose proof is nonrelativizing. The Heller–Kurtz oracle in census_recovery already shows that such a lemma must be nonrelativizing. Reject census-only targets that lack one.

## 4. Literature (bounded)

- Boyar, Peralta, "Tight bounds for the multiplicative complexity of symmetric functions", TCS 396 (2008) 223–246: https://csrc.nist.gov/pubs/journal/2008/04/tight-bounds-for-mult-complexity-of-symmetric-func/final. It is used in (a).
- Brandão, Çalık, Sönmez Turan, Peralta (2019): improved AND-counts for all symmetric functions up to 25 variables. Linear scale only.
- No new OpenAI, Google or other public repository material targeting relativization, natural-proofs or algebrization bypasses was found in this window.

## 5. Next lemma (OPEN, unchanged)

- Find a nonrelativizing transfer lemma count ⇒ tape for an explicit OTR-5 frame, or a solver-code-specific step that an affine or low-degree oracle cannot simulate.
- AGENTS.md obligation: a uniform QSAT_k compiler from P=NP with τ_k+(k−1)σ_k<k.

No RLB row: this run found no new lower bound, and the (a) bound is a KNOWN upper bound. Release gate: no action. Significance: low, so no notification.
