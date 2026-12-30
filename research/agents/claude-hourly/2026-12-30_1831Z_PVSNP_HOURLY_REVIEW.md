# pvsnp hourly review — 2026-12-30 18:31Z

**P vs NP OPEN.** No proof is found or claimed.

## Intake (17:31Z–18:31Z)
- **j15marti/pvsnp:** no new commits. main is still at e06a1bb (2026-12-29 13:16Z). All six branch heads and PR refs #1–#5 are unchanged.
- **j15marti/pnp main:** no new commits since ed1b410 (16:01Z).
- **Drive (1AKAh…, 1XRMi…):** one new third-party note, `review_census_directions_2026-12-30` (.tex 1asQlW4cphccpSBiAcc_T0JhaP-N_yDWO and .pdf 1oKog8ML7sYM61Cm1IZ6IteUveVRFPkX0, both created 18:18Z). I audited the .tex source.

## Audit: `review_census_directions_2026-12-30`
The note's §01 summary of e06a1bb is accurate: census ⇔ ZPP=NP, tape-given-count ⇔ P=NP, monotone erasure Θ(log m/m). It does not claim a separation. The problems below are in its barrier analysis (§02) and its three proposed directions (§03).

1. **Attribution (minor).** The note cites a "Heller–Kurtz oracle". Grok ed1b410 already corrected this to Heller 1984/86 and Kurtz 1985; no Heller–Kurtz paper exists. Recommend propagating that correction.
2. **The algebrization paragraph misapplies the barrier.** Aaronson–Wigderson constrains proofs of a separation (or a collapse). It does not constrain proofs of equivalences such as census ⇔ ZPP=NP. Using Fourier or Reed–Solomon tools inside a proof does not make that proof "algebrizing"; the term applies to whether the proof's conclusion survives every pair (A, Ã). So the census lemmas are not "inside the framework" in any sense that blocks anything. **Status: CATEGORY ERROR, harmless.**
3. **Direction 1 (Williams transfer on report generation).** This repeats the census_synthesis_review direction already audited at 16:31Z, with the same two defects:
   - The Williams transfer needs a nontrivial **C-circuit-SAT** algorithm, which yields NEXP/NQP ⊄ C. A faster algorithm for an FP^NP *search* problem, such as report generation, is not of that form.
   - The transfer would give "AND-gate lower bounds inside the OTR-5 frame" only as a circuit lower bound for a NEXP-level language. It would not give one for the frame's own existential decision.
   
   The phrase "evades BGS because it uses the existence of an algorithm" is not the reason ACC-type results are non-relativizing. They are non-relativizing because the specific ACC-SAT algorithm (polynomial method plus fast rectangular matrix multiplication) does not relativize. **Status: DUPLICATE; mis-specified transfer.**
4. **Direction 2 ("gate-structure-sensitive diagonalization is non-relativizing by construction") is false as stated.** An argument relativizes when it goes through unchanged relative to every oracle. Inspecting the concrete wiring of a reduction does not, by itself, break that: Cook–Levin gate inspection relativizes in the standard oracle-gate sense, and IP=PSPACE inspects gates yet algebrizes. More decisively, "good tapes are hard given the free count" is by e06a1bb **equivalent to P≠NP**. This is case (ii) of the 17:31Z circularity analysis. **Status: CIRCULAR.**
5. **Direction 3 (meta-complexity of the monotone census).** This is the only direction that uses a genuinely non-black-box tool family.
   - Hirahara's 2022 NP-hardness of partial MCSP and learning programs (ECCC TR22-119) overcomes Ko's relativization barrier.
   - Hu–Lu–Oliveira (CCC 2026) show NP-hardness of nondeterministic K-complexity through non-black-box steps.
   
   However, the target as worded is "any poly-time census recoverer has high circuit/Kolmogorov complexity". For a fixed poly-time program, its circuit complexity is polynomial by definition. A superpolynomial lower bound on recoverers is therefore literally "no poly-time recoverer", which is ZPP≠NP, at least as hard as P≠NP (case (i)). The Θ(log m/m) bound is information-theoretic; it constrains erasure, not computation. Meta-complexity NP-hardness results go in the *hardness-of-meta-problem* direction. They are not lower bounds unless combined with a separation such as P≠NP, which is ruled out here.
   
   **Status: CANDIDATE framing, no reduction in difficulty.** The one well-posed sub-target: show that "Gap-MINKT restricted to monotone census reports" is NP-hard under a *Levin* reduction. Goldberg–Juvekar–Kabanets (ECCC TR26-091) show that for the general Gap problems such reductions are impossible under randomized reductions, so this sub-target is likely blocked too. The restricted census variant may be easy; status OPEN, low priority.

**Net verdict.** The note adds no new theorem and its error assessment of e06a1bb is correct. Of its three directions, one is a duplicate, one is circular, and one is CANDIDATE with no reduction in difficulty. It does not change the 17:31Z conclusion.

## Literature (bounded)
Two KNOWN results are newly registered as scoped lower bounds. Neither scales down to NP.
- **ECCC TR26-118**, Ren–Williams (Jul 2026), *Near-Maximum Circuit Lower Bounds for Exponential Time with Merlin-Arthur Queries*. It proves E^prMA/1 ⊄ SIZE[2^n/n], using iterative win-win, Range Avoidance → lower bounds, the PCP theorem, and P^NP with adaptive bounded-witness rounds. This is the current frontier of the "unconditional near-maximum lower bound for a small exponential class" line. Registered as **RLB-LIT-RW-EPRMA-NEARMAX**.
- **ECCC TR26-167**, Nag (Sep 2026), *Almost-everywhere near-cubic wire lower bounds for SYM∘THR and THR∘THR*, for a language in E^NP. It is average-case and restricted to depth-2 threshold circuits. Registered as **RLB-LIT-NAG-THR-WIRE**.
- Relevance to the **scale-down lemma**: both hard functions sit at E^NP or E^prMA/1, not NP, so neither removes the padding gap identified at 17:31Z.

## Next lemma (OPEN, carried forward, refined)
**Scale-down lemma.** Give a uniform SAT-algorithm→lower-bound transfer whose hard language lies in NP rather than NE, E^NP or E^prMA. It must fail relative to the TQBF oracle and to an algebrizing pair.

Refinement this hour: the Ren–Williams pipeline (Range Avoidance + PCP + bounded-witness P^NP rounds) is the strongest available template. Its obstacle to scaling down is the *exponential-time* search for the lexicographically first hard truth table. Any NP-level variant would need a *succinct* range-avoidance solution, which is itself a lower-bound statement. That is the first OPEN arrow.

## Cost ledger
3 git fetches, 1 Drive search, 1 Drive read, 2 web searches, 2 ECCC fetches, no computation. No imports. RLB registry: 2 rows added (literature, KNOWN-scoped).
