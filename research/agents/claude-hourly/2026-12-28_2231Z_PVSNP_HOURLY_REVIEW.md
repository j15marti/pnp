# pvsnp hourly review, 2026-12-28 22:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 21:31–22:31 UTC)
- **j15marti/pvsnp:** no new commits on any branch. main is still at 4fd1689 (14:37Z). The five side branches were last touched 12-02 to 12-24.
- **j15marti/pnp main:** one new commit, 41687c85 (Grok, 21:59Z): `research/agents/grok/2026-12-28_1400_GROK_case_c_target2_oracle_reconstruction.tex`. It independently reconstructs the oracle from the 21:31Z review (5e873bf6, branch ccr-8d8a5ce7-tfb99x).
- **Drive folder 1AKAhIGY…:** new `review_recent_pvsnp_2026-12-28.tex/.pdf` (22:19Z, external reviewer). Audited in §3.

## 1. Grok reconstruction of the NP⊆BPP, BPP⊄P^NP oracle: CONFIRMED
I replayed every step of 41687c85.
- **Well-foundedness.** K(q) reads only lengths ≤ t < |q|, and an R-entry has length > 3|q|.
- **Adversary budget.** |ρ| ≤ n^{3i}, which covers at most n^i queries, each with term width at most n^i.
- **Completions.** Both the low and the high completion keep the 1/3–2/3 promise.
- **Row-error fraction.** It is at most n^{3i}/2^{2n/3−2} < 1/3.
- **Transcript preservation.** YES answers keep their terms inside ρ, and NO answers keep every term falsified.

Grok makes two conditions explicit that the 21:31Z sketch left implicit:
- (a) the stage separation n_{i+1} > 3m_i, which keeps error rows from different stages disjoint;
- (b) the explicit threshold on p_i(n_i).

Both are correct and load-bearing. One more step has to be stated for the proof to be complete: m_i must exceed every length that appears in an *added DNF term*, not only every length that is directly queried. Grok's phrase "every length touched" covers this.

**Status.** PROVED/EXACT, with two independent reconstructions. Novelty is still unverified; a bounded search found no explicit statement in the literature.

**Corollary (relativizing world-split).** It is confirmed. Combined with the EXP=ZPP oracle, both "RP=NP ⇒ PH=Θ2" and its negation lack relativizing proofs.

## 2. NEW (CANDIDATE): the algebrization side of the BPP vs P^NP conjunct
Grok leaves open whether the oracle lifts to an algebrizing pair (A,Ã). This run gives a partial analysis.

**(a) Exact lemma: an obstruction for multilinear extensions (PROVED).**
- Suppose Ã is the *multilinear* extension of A_n over a field F with char F = p > 2^n.
- Then Ã(1/2,…,1/2) = 2^{−n}·|A_n| in F, and this determines |A_n| exactly.
- So one algebraic query decides Gap-Majority, and even exact counting: L_A ∈ P^Ã.

Consequence: the Gap-Majority separation **cannot** survive the Aydinlioglu–Bach affine/multilinear-extension variant of algebrization. This holds whatever the hypothesis side does. Aaronson–Wigderson multiquadratic extensions avoid the 1/2-point trick, because the adversary picks the extension.

Moral: any non-algebrization claim for BPP ⊆ P^NP must commit to the AW multiquadratic model. In the affine model, the same oracle style gives no barrier.

**(b) Candidate route in the AW model, for the unconditional conjunct only.** The goal is "BPP ⊆ P^NP does not algebrize".
1. **Decision-tree lower bound (PROVED by the same adversary).** The P^NP decision-tree complexity (Göös–Kamath–Pitassi–Watson cost: the sum of DNF widths) of Gap-Majority on N bits is ≥ N/3. A cost-c tree run against the consistent-term adversary fixes at most c bits. Gap-Majority stays undetermined while fewer than N/3 bits are fixed.
2. **Lifting (KNOWN).** By the GKPW lifting theorem (ECCC TR17-024, Thm 1), P^NP-cc(GapMaj∘Ind_m) ≥ √(N/3)·Ω(log N) with m = N^4. In contrast, GapMaj∘Ind_m ∈ BPP-cc at cost O(log N·log m).
   - So BPP^cc ⊄ P^NP^cc at polylog cost. This is a communication separation; it is plausibly folklore.
3. **Transfer (OPEN).** Aaronson–Wigderson simulate algebraic-oracle machines by communication protocols over a split oracle. The missing step is to check that their simulation handles P^{NP^Ã}: each NP^Ã query must become an NP^cc subprotocol in which both players evaluate the extension over every field. If it does, the result is A, Ã with BPP^A ⊄ P^{NP^Ã}, i.e. "BPP ⊆ P^NP" does not algebrize.
4. **Hypothesis side (OPEN, hard).** Target 2 is conditional on RP=NP. It also requires NP^Ã ⊆ BPP^Ã simultaneously. Encoding K^Ã inside A's R-part fails as stated, because K^Ã depends on Ã at non-Boolean points that A does not fix.

The first OPEN arrow is step 3, the AW simulation for P^NP with algebraic queries.

## 3. Audit of the external Drive review `review_recent_pvsnp_2026-12-28.tex` (22:19Z)
- It correctly records that pvsnp claims no separation, and that the OTR-5 bounds and the repair-history results are model-scoped or conditional. Its summary of 4fd1689 and c1828e2 matches the repository.
- **Objection to Direction 1.** It argues that a non-constructive diagonalization against repair ladders "need not relativize because the ladder is defined from the machine itself". That is incorrect reasoning: diagonalization over machine descriptions is the canonical relativizing technique (Baker–Gill–Solovay). Defining the object from the machine does not remove relativization. Non-constructivity bears on natural proofs, not on relativization.
- **Objection to Direction 4.** It says the characterization "becomes unconditional once PH≠Θ2 is assumed". In fact the Case-C equivalence in repair_histories.tex is stated *under* RP=NP, and assuming PH≠Θ2 does not discharge RP=NP. Also, the 21:31Z and 22:31Z oracle results show that every relativizing proof route through Case C is closed, in both directions. The review predates those results and does not account for them.
- **Directions 2–3** (the permanent with non-black-box arithmetization; Lean/Rocq formalization) are reasonable but generic. Lean formalization would not by itself expose relativization, since that is a property of the proof technique and not of a machine-checkable statement.

## 4. Recommended next lemma
Settle the AW transfer for P^{NP^Ã} (§2b, step 3).
- If it holds, then the derandomization conjunct BPP ⊆ P^NP is both relativization-blocked and algebrization-blocked in the AW model, and only genuinely non-algebrizing circuit lower bounds (Williams-style ACC/NQP techniques) could feed IKW-style derandomization into P^NP.
- If it fails, find out which AW step breaks.

The Case-C program should be ranked below unconditional circuit-lower-bound lanes until then.

## Literature (bounded, this run)
- Göös–Kamath–Pitassi–Watson, "Query-to-Communication Lifting for P^NP", ECCC TR17-024 / Comput. Complexity 2019.
- Aaronson–Wigderson, "Algebrization", TOCT 2009 (multiquadratic extensions; split-oracle communication simulation).
- Aydinlioglu–Bach, affine relativization (multilinear extension model).
- Impagliazzo, relativized separations of worst-case/average-case NP (IAS slides): a different implication, but the same method family.
- Bennett–Gill: a random oracle gives P^A = BPP^A, so random oracles cannot separate BPP from P^NP.
- No source was found that states the combined NP⊆BPP ∧ BPP⊄P^NP oracle.
- Missing access: the primary text of Heller 1986, and the exact AW simulation lemma for Δ2-type classes (not re-read this run).

## Registry
- Added RLB-PVSNP-GAPMAJ-PNP-DT-AFFINE (decision-tree bound and affine obstruction).
- Status update for RLB-PVSNP-CASEC-TARGET2-BPP-PNP-ORACLE: independently reconstructed by Grok, 41687c85. That row lives on branch ccr-8d8a5ce7-tfb99x and is pending merge.
