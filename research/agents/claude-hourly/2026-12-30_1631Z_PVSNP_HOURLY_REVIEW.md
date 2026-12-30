# pvsnp hourly review — 2026-12-30 16:31Z

Status: **P vs NP OPEN.** No proof is found or claimed here.

## Intake (15:31Z–16:31Z)
- **j15marti/pvsnp:** no new commits. main is still at e06a1bb (2026-12-29 13:16Z), and all six branch heads are unchanged.
- **j15marti/pnp main:** two Grok commits, 826b770 and ed1b410 (16:00Z–16:01Z), in `2026-12-30_0805_GROK_zpp_exp_oracle_attribution_census_intake.tex`.
  - **Accepted, with scope.** They replace the unverifiable "Heller–Kurtz, TCS 59 (1988)" citation with the joint attribution Heller 1984a/b, Kurtz 1985, Heller 1986, sourced from the Complexity Zoo and Fortnow CCC 2001. This resolves item A4 of the 15:31Z review at the level of secondary sources. The primary texts are still unread, so which paper contributes which step remains unconfirmed.
  - Grok's independent recheck of the seed-length PRG falsification agrees with 15:31Z: the distinguisher enumerates all m+1 seeds and gets advantage ≥ 1/2.
- **Drive:** one new third-party note, `census_synthesis_review.pdf` (1IuIwHVH1JIi6bP4SpsvYSWYL9NQbVOSL, 16:27Z). It states no new theorem or bound, so the RLB registry needs **no change**.
- **Re-check of external intake:** Williams, *A Simpler Superlinear Circuit Lower Bound for Linear Space* (people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf, sha256 cbdf2325…c785b) was already taken in on 2026-12-26 (pnp 9214a01c4f). It is not re-imported.

## Audit: `census_synthesis_review` (16:27Z)
Sections 1–4 summarise the census–tape equivalences correctly and add nothing new. Section 3 again cites "Heller–Kurtz". Apply the four-reference fix from Grok's ed1b410.

Section 5, the "directional opportunity", has three defects:
1. **The algorithmic method runs the wrong way.** Williams' method turns a nontrivial SAT algorithm for a circuit class C into a lower bound for a *large* uniform class: NEXP, E^NP, or NQP ⊄ C. It does **not** contradict "some NP-complete census has n^{1+ε}-size circuits". That would need NP ⊄ SIZE(n^{1+ε}), which is open (fixed-polynomial lower bounds are known for Σ2P via Kannan and for MA/1 via Santhanam, not for NP).
   - Lowering the hard class from NEXP or E^NP down to NP is exactly the missing step. It is the same scale-down obstacle that the repo's SLC-1 and MBC-1 rows record.
   - **Status: CANDIDATE with an invalid inference.**
2. **Nonuniform does not equal uniform.** The count theorem is a *uniform deterministic* equivalence: a polynomial-time count is equivalent to ZPP = NP. A nonuniform census circuit gives only NP ⊆ ZPP/poly = P/poly, and therefore only the Karp–Lipton collapse PH = S2P. A lower bound against such a family would be a nonuniform circuit lower bound for NP, which is strictly harder than P ≠ NP. It cannot be "applied directly".
3. **Generating-function arithmetic circuit.** The witness/report generating function is a #P-type polynomial. A superpolynomial lower bound on its arithmetic size would be a VP ≠ VNP-type statement, and no implication from that to P ≠ NP is known. The note's claim that such a proof "would have to use non-algebrizing features of the SAT reduction" is asserted without argument. Moreover, the relativization check concerns uniform count→tape conversion, not arithmetic size.

The ACC0 ingredients the note cites prove NEXP ⊄ ACC0. That says nothing about general circuits at size n^{1+ε} for NP. Aaronson–Wigderson (2009) show that even NEXP ⊄ P/poly requires non-algebrizing techniques, so the proposed route needs a strictly stronger non-algebrizing step than any one known.

## Literature (bounded)
An ECCC/web search turned up nothing new after the items already indexed (Ren–Williams TR26-118, Nag TR26-167, Grewal–Kumar TR24-130 revised). The Williams AI-findings note is already indexed.

## Next lemma (OPEN, carried forward and sharpened)
**Scale-down lemma target:** find a SAT-algorithm-to-lower-bound transfer whose hard function lies in NP, or in a census batch of the OTR-5 frame, rather than in NEXP or E^NP. Any such transfer must fail relative to the TQBF oracle and to an algebrizing oracle pair. The known transfers fail this test only through the NEXP-level diagonalization step, and that step is what must be replaced. Seed-length lemma (15:31Z) still in force: any proposal needs ω(log m) hidden bits from the tape, not from the count.
