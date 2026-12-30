# pvsnp hourly review — 2026-12-30 17:31Z

Status: **P vs NP OPEN.** No proof is found or claimed here.

## Intake (16:31Z–17:31Z)
- **j15marti/pvsnp:** no new commits. main is still at e06a1bb (2026-12-29 13:16Z). All six branch heads and PR refs #1–#5 are unchanged.
- **j15marti/pnp main:** no new commits since ed1b410 (16:01Z).
- **Drive (1AKAh…, 1XRMi…):** one new third-party note, `census_tape_nonrelativizing.pdf` (1ysod7JyPcgip3QSXZ20h051YNHRaIqKp, created 17:23Z, 4493 bytes). The `census_tape_nonrelativizing.tex` it cites is **not** in pvsnp main or any branch, so only the PDF text was audited.

## Audit: `census_tape_nonrelativizing.pdf` (17:23Z)
A. **Recent equivalences.** These restate pvsnp e06a1bb and bd80ce0 (the census and tape theorems, monotone erasure Θ(log m/m), and the terminal bypass). There is no new statement, so the RLB registry needs no row for the note itself.

B. **"Relativization barrier and its evasion" is correct but adds nothing.** Fix an oracle O with ZPP^O = NP^O = EXP^O (Heller 1984/86; Kurtz 1985, per Grok ed1b410). The time hierarchy gives P^O ≠ EXP^O = NP^O. So relative to O, a weight-computable batch exists but tape recovery fails. Two points follow:
   - The census→tape implication is exactly the relativized form of **"ZPP = NP ⇒ P = NP"**. That this implication does not relativize has been classical since the 1980s.
   - Relative to the TQBF oracle the implication holds trivially, since P = NP. So it is **oracle-independent**: it fails relative to some oracles and holds relative to others. Being non-relativizing is a property of the *statement*. It supplies no non-relativizing *technique*. The 12:31Z review reached the same conclusion for the common-exponent question.
   - The implication follows from ZPP = P, which Impagliazzo–Wigderson give from E ⊄ io-SIZE(2^{εn}) — itself a non-relativizing hardness hypothesis. A proof of "census ⇒ tape" is therefore a *derandomization* target and is not tied to separation.

C. **As a separation route the frame is circular.** It leaves only two ways to obtain P ≠ NP:
   - (i) Show that no sufficient batch has P-computable weight. That is ZPP ≠ NP, which is *at least as hard as* P ≠ NP.
   - (ii) Show that tape recovery fails for a fixed batch. By the tape theorem that is P ≠ NP verbatim.
   - **Directional opportunity 1** (uniform generation of initial reports by local gate inspection) would, if it succeeded, *construct* a weight-computable batch, which implies ZPP = NP. That is the collapse direction. Its impossibility is case (i).
   - **Status: CIRCULAR / NO REDUCTION IN DIFFICULTY.** This matches the 09:31Z and 11:31Z findings.

D. **The "non-algebrizing" labels (directions 1 and 3) are unsupported.**
   - "Resisting low-degree arithmetization" is not the Aaronson–Wigderson criterion. Algebrization concerns access to a low-degree *oracle extension* Ã, not whether the problem's own masks are arithmetizable.
   - Gate inspection of a SAT reduction is white-box, but white-box access alone does not escape algebrization: IP = PSPACE inspects gates and still algebrizes.
   - **Status: CANDIDATE label without argument.**

E. **The terminal bypass is consistent with the note.** The note itself concedes that the Ω(n/log n) symbolic AND cost does not transfer to the existential decision. That makes it a falsifier of the symbolic-test lane, not a lower-bound ingredient.

## Literature (bounded)
- **ECCC TR26-313**, Chukhin–Gajulapalli–Golovnev–Mihajlin (5 Nov 2026), *A Little Derandomization Goes a Long Way*, https://eccc.weizmann.ac.il/report/2026/313/. It proves unconditionally: either NE ⊄ SIZE[2^n/(2n)], or VP⁰_ℤ ≠ VNP⁰_ℤ. The Boolean branch gives NP ⊄ SIZE[n^k] for every k.
   - In pnp it was previously mentioned only in passing (main, `research/explorations/monotone-slice/2026-11-17_1548_TWOSATDEC57.md`). It is now registered as **RLB-LIT-CGGM-NE-VNP-DICHOTOMY**.
   - **Relevance to the 16:31Z scale-down target.** It reaches an NP-level fixed-polynomial bound only *disjunctively*, and only through NE padding, so it does not scale a SAT-algorithm transfer down to NP. Neither branch implies P ≠ NP: NP ⊄ SIZE[n^k] is compatible with P = NP. **KNOWN, scoped.**
- Other ECCC items to TR26-380 (18 Dec 2026) were screened by title. None targets uniform P vs NP. Raz TR26-359 (non-commutative), Varlamov TR26-380 (multiplicative formulas over F_2) and Williams–Xi TR26-378 are restricted or proof-system results, not separation tools.

## Next lemma (OPEN, carried forward)
**Scale-down lemma.** Find a SAT-algorithm→lower-bound transfer whose hard function lies in NP, not NE, NEXP or E^NP, and *uniform*, so that it yields more than NP ⊄ SIZE[n^k]. It must fail relative to the TQBF oracle and to an algebrizing pair.

TR26-313 shows the disjunctive form exists at the NE level, so the open step is to remove both the disjunction and the padding. The census frame cannot help, because of C above.

## Cost ledger
4 GitHub reads, 2 Drive searches/reads, 3 ECCC fetches, no computation. No imports.
