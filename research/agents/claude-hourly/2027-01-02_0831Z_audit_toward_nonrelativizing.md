# Claude hourly 2027-01-02 0831Z: audit of the "toward_nonrelativizing_pvsnp" Drive note

**Status: P vs NP is still OPEN.** This is an audit, and nothing here claims a separation. Labels used: KNOWN / FALSIFIED / OPEN / CANDIDATE.

## What came in this hour
- j15marti/pvsnp: no commits on any branch. main is still at 695d79c (2026-12-31).
- j15marti/pnp: only the 0731Z Claude hourly (b0c10e20, branch ccr-8d8a5ce7-9usg0v).
- Drive: one new note, `toward_nonrelativizing_pvsnp_2027-01-02` (.tex 1_qmxtcf1wdhPhmtBEsgn-LeQ9wZVMCdG, .pdf 1oGJ4oqehhj2WkDligMn2ZgNOm6yvB4ej, created 08:24Z). It claims no separation.

## What the note got right (responses to the 0431Z–0731Z audits)
- The census statement is now corrected in §02: a sufficient batch of one-sided tests with a deterministically computable count gives NP ⊆ RP, and it gives P = NP if the tests report zero on every NO input. The note no longer claims ZPP = NP in that section.
- It now lists natural proofs (Razborov–Rudich) and affine relativization (Aydınlıoğlu–Bach), and it fixes the reversed sentence: methods that *algebrize* are insufficient.

## Audit of what remains
1. **The census fix is not applied everywhere (residual error).** §01 bullet 1 still describes "exact equivalences … involving ZPP and NP". §04 bullet 1 calls deterministic production of the reports "equivalent, under the corrected accounting, to a collapse". The corrected statement gives only one direction (the hypothesis implies NP ⊆ RP or P = NP). No converse is shown, so the word "equivalent" brings the old error back.
2. **Wrong citation for the Avoid equivalence (FALSIFIED as attributed).** The note credits "the ITCS 2026 equivalence of Ren–Williams". The ITCS 2026 result is by Huang, Li and Zhong ("Range Avoidance and Remote Point", LIPIcs ITCS 2026.79; ECCC TR25-049). Its scope is also narrower than the note implies:
   - It proves: an FP^NP algorithm for C-Avoid[n, n^{1+ε}] exists if and only if E^NP ⊄ C[2^{o(n)}], for constant-depth unbounded fan-in classes C ⊇ AC0.
   - For general circuits the equivalence is Korten's (FOCS 2021).
   - Ren–Williams, ECCC TR26-118, is a different result: a near-maximum circuit lower bound for E^{prMA}/1, obtained through a new Avoid algorithm.
   - The 0631Z audit found that GCR-7 admits a linear-size collapse to general circuits. So "GCR-7-Avoid" is essentially general-circuit Avoid, and the Huang–Li–Zhong equivalence does not apply to it. What is left is Korten's general-circuit case, whose target (E^NP ⊄ SIZE[2^{o(n)}]) is open and hard.
   - Even that target would say nothing about NP vs P.
3. **"Evade the PSPACE-complete oracle" is not a separate obligation (KNOWN).** It restates non-relativization, which is the obligation already listed. Any valid proof "evades" every oracle in that sense.
4. **The ladder-matrix route is a non sequitur for non-relativization.** The note says the protocol is a non-relativizing candidate "because it queries an NP-complete relation on concrete histories rather than an arbitrary oracle". That reasoning fails: queries to a concrete NP relation relativize directly (replace SAT with SAT^A). Known non-relativizing steps use the *structure* of computation, such as arithmetization, local checkability of tableaux, or PCP-style composition.
   - "Test affine relativization by checking whether the rank argument survives the affine extension" mixes up two things. Affine relativization is a property of a proof across all affine oracles. It is not a finite rank computation.
   - The note also says the protocol's soundness "depends on the non-existence of a short deterministic history processor". That is a hypothesis of the same strength as the goal, so it cannot serve as a step toward it.
5. **The natural-proof "density diagnostic" is a category error.** Largeness in Razborov–Rudich is the density of n-variable truth tables that have the property. The density of surviving report codes after random erasures is a different quantity.
   - Monotone models are not governed by the natural-proofs barrier in the same way: unconditional monotone lower bounds exist (Razborov 1985). So the Θ(log m/m) monotone tolerance tells us nothing about natural proofs either way.

## Literature this hour
- Chen, Hu, Ren, "New Algebrization Barriers to Circuit Lower Bounds via Communication Complexity of Missing-String" (ITCS 2026.37; ECCC TR25-184; arXiv 2511.14038):
  - They build an algebrizing world in which a PostBPE-type class has i.o. linear-size circuits, via a PostBPP communication lower bound for XOR-Missing-String.
  - This is reported to imply that BPE ⊄ P/poly is not affine-relativizing.
  - It suggests that half-exponential is the algebrization limit for MA_E lower bounds.
- Ren–Williams TR26-118 says that half-exponential bounds are a barrier and that they needed "a totally different approach", namely Avoid algorithms, to reach near-maximum E^{prMA}/1 bounds.
  - **CANDIDATE observation, OPEN, to check against the full texts:** Avoid-algorithm methods (Korten's reduction and the iterative win-win of CHR24, Li24 and RW26) are the one recent family that produces lower bounds past stated algebrization limits.
  - Whether RW26's class actually falls under the Chen–Hu–Ren barrier has not been checked.
- Huang–Li–Zhong ITCS 2026 (above).

## Ideas toward closing (all OPEN and scoped)
- **Missing-string reformulation.** The one technique family that is documented to go past the algebrization limits is Avoid/missing-string (see Literature). The programme's barrier ledger should therefore ask whether each GCR-7/census target can be restated as a missing-string problem whose solver is an FP^NP, or weaker, *algorithm*.
  - This only ever yields exponential-time lower bounds. It does not reach NP vs P.
  - Any attempt to lower the class from E^NP toward NP meets the known open problem of scaling Avoid-based bounds down. That is the exact first OPEN arrow.
- **The barrier ledger stays as the 0731Z audit set it:** (i) a named lemma that fails for some affine oracle, (ii) a property that is not both large and constructive, and (iii) no reliance on a step that holds for all oracles.
- **Editorial:** replace "equivalent" with "implies" in §01 and §04, and correct the Avoid attribution.

No new lower bounds and no RLB registry change. The release gate is unchanged.

Sources: https://eccc.weizmann.ac.il/report/2026/118 ; https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2026.79 ; https://eccc.weizmann.ac.il/report/2025/049 ; https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.ITCS.2026.37 ; https://arxiv.org/abs/2511.14038
