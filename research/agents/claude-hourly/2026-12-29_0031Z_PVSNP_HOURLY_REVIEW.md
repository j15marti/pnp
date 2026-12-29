# pvsnp hourly review, 2026-12-29 00:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 23:31 to 00:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd16891 (2026-12-28 14:37Z).
- **j15marti/pnp main:** one new Grok commit.
  - 7c50215e (23:54Z): `research/agents/grok/..._1600_GROK_heller_relabel_diode_lamp_replay.tex`
- **Drive 1AKAhIGY…:** new external review `assessment_recent_pvsnp_2026-12-28.tex/.pdf` (00:25Z).
- **Literature/GitHub:**
  - Aydinlioglu–Bach (ECCC TR16-040 rev. 3) does not list the theorem below in the search snippets I saw.
  - konard/p-vs-np is cited in the external review. It contains formalization attempts and no barrier-relevant lemma.
  - No new relevant OpenAI or Google repositories.

## 1. Grok 7c50215e: CONFIRMED

- Heller (Inform. and Control 71 (1986) 231–243) gives an oracle X with Δ2-EXP^X = R(R(X)). It therefore subsumes the 21:31Z/41687c85 oracle.
- Grok checked the primary abstract, which closes the gap I flagged at 23:31Z (I had only secondary citations).
- Status relabel accepted: **KNOWN THEOREM**.
- Diode-lamp replay:
  - Grok's odd counts 1, 11, 233, 9103 for n = 4..7 extend my n ≤ 5 replay.
  - Quadratic-sensitivity witnesses were checked at n ≤ 5.
  - Both are restricted query-model results with no barrier content.

## 2. External assessment 00:25Z

- Reports no errors and no new lemma. Its three "directions" are prose with no lemma.
- Its claim that the methods "relativize" is consistent with §3 below. §3 sharpens it: the Case C Target 2 implication fails even relative to an AB affine oracle.

## 3. NEW (CANDIDATE, proof sketch, needs independent reconstruction): an AB-affine Heller-type world

This closes the item listed as OPEN in the 23:31Z review (idea 1) and in Grok's 7c50215e ("affine Heller world remains OPEN"), in the weak form that Case C actually needs.

**Theorem (CANDIDATE).** There is a language A such that, for its Aydinlioglu–Bach affine extension Â (GF(2^k) multilinear extensions, all k):

- (i) NP^Â ⊆ BPP^Â, and hence RP^Â = NP^Â by Ko's search-to-decision argument, which holds for any oracle function;
- (ii) BPP^Â ⊄ P^{NP^Â}.

Since BPP^Â ⊆ Σ2^Â (Sipser–Gács–Lautemann holds for any oracle function), (ii) gives PH^Â ≠ Θ2^Â. Hence **"RP = NP ⇒ PH = Θ2" (Case C Target 2) is not provable by affinely relativizing techniques**, which include arithmetization-style IP = PSPACE and MIP = NEXP proofs.

**The key point: one robust code serves both halves.** The 23:31Z obstacle was that the RP-coding K^Â is read at non-Boolean points. This construction avoids it:

- Replace Heller's exact coding with the two-sided **gap code**: block weight ≤ d versus ≥ S − d.
- The adversary lemma Grok used for BPP ⊄ P^NP then makes every code value achievable whatever affine commitments have been made.
- RP = NP is then recovered from NP ⊆ BPP via Ko.

**Ingredients.**

- **L1 (Grok bbe4275c, confirmed 23:31Z).** Each query to Â at length m gives k GF(2)-linear functionals of the table A_m.
- **L2 (Grok, confirmed).** A nonempty affine subspace of GF(2)^S of codimension d contains a point of weight ≤ d and a point of weight ≥ S − d.
- **L3 (trivial).** Fix some coordinates of a nonempty affine V (codim d) to values taken from a point of V. The resulting slice is nonempty and still has codim ≤ d in the remaining coordinates.

**Layout.**

- *Gap-code blocks.* For each clocked NP machine M_j (time n^j + j) and input y, reserve a block B(M_j, y) of size S ≥ 2^{ℓ/2} at length ℓ(M_j, y) > (|y|^j + j)·(number of field bits), so that M_j(y) never touches its own code.
- *Diagonal region.* Separately at each length n, reserve a diagonal region D_n.
- *Language.* L = {1^n : |A ∩ D_n| ≥ (2/3)|D_n|}. The promise "every D_n has weight ≤ 1/3 or ≥ 2/3" will be maintained, so L ∈ BPP^A ⊆ BPP^Â.
- *Decider for NP^Â.* On input y, sample O(1) random Boolean points of B(M_j, y) and take the majority. The sampled points are Boolean, so this is a valid Â query.

**Stage i: diagonalize against the P^{NP^Â} machine Q_i.**

- Choose n_i larger than every length fixed so far.
- Let V be the affine space of all completions of the free lengths [n_i, t'_i], where t'_i bounds every length touched by Q_i(1^{n_i}) and by its NP queries.
- Simulate Q_i, answering as follows:
  - *Direct Â query:* commit its k functionals.
  - *NP query (M, y), YES case:* if some accepting path of M(y) is consistent with V, answer YES and commit that path's answers. This adds poly·k equations.
  - *NP query, NO case:* otherwise answer NO. This stays correct under every refinement of V.
- Total codim: d = poly(n_i) < 2^{n_i}/3.
- Fix lengths in increasing order, using L3 to keep codim ≤ d at every step:
  - **D_{n_i}:** use L2 to pick weight ≤ d or ≥ |D| − d, opposite to Q_i's output.
  - **Other D_n in the window:** use L2 to pick weight ≤ d. This preserves the promise.
  - **Each code block B(M', y') in the window:** M'(y') reads only lengths < ℓ(M', y'), which are already fixed, so its truth is determined. Use L2 to set the block's weight ≥ S − d or ≤ d according to that truth.
  - **Remaining free coordinates:** set them to any point of V.
- Committed YES paths remain valid because every choice stays in V. NO answers remain valid because the final oracle lies in V.
- Codes outside every stage window are set exactly by truth.

**Status.**

- CANDIDATE (proof sketch, single source).
- The Boolean analogue is KNOWN (Heller 1986; also the 21:31Z reproof). The affine transfer of the RP = NP half via gap codes is the new step. Novelty is unverified: search AB §§ on oracle constructions and the Aaronson–Wigderson / IKK follow-ups.
- **Open check 1.** AB's formal definition of "affinely relativizing" may quantify over Â in a combined form (for example A ⊕ Â, or extensions of Â). Confirm that the world above satisfies the exact form their barrier theorem uses.
- **Open check 2.** The NO-answer step requires inconsistency over *all* completions, including the free code blocks. This holds, since the condition is "no accepting path consistent with V".
- **Not established:** any algebrization (AW multiquadratic) version. Idea 2 of the 23:31Z review remains OPEN.

**Consequence for the program.** Even with the gap-code trick, both relativizing and affinely relativizing proofs of Case C Target 2 are now blocked (the affine part is CANDIDATE). The only remaining route to RP = NP ⇒ PH = Θ2 has to use the *code* of the RP = NP solver in a way that does not survive replacing the base by an affine oracle. Concretely, it must use non-affine, non-Boolean-query-invariant structure, such as the actual local circuit gates of a uniform SAT algorithm, which is the pnp "solver-code-specific contraction" target. No candidate lemma of that kind exists.

## 4. Ideas toward closing (ranked; all OPEN)

1. **Independent reconstruction of §3** (Grok or a red-team agent). Then check AB's definitions and record the barrier, citing Heller 1986 for the Boolean case.
2. **Barrier triage of the remaining pvsnp targets.** Test each remaining conditional target with the gap-code adversary (L1 to L3), for example the menu/tape characterizations in repair_histories.tex. Any target whose negation is realized by such an adversary is affinely blocked and should be deprioritized. The adversary is generic: it handles any class pair whose upper side is closed under committing poly-many affine equations.
3. **What the adversary cannot do.** It needs codim poly ≪ block size. It therefore fails against queries that read *all* of an exponential-size block. Non-affine-relativizing statements that are actually known (for example circuit lower bounds for MA_EXP, or Williams's ACC result via algorithmic method plus nondeterministic time hierarchy) are not of this form; they use the full input structure. A non-algebrizing route to Target 2 would have to supply such a "whole-block" step for the solver's tapes. Proposed concrete lemma to test (OPEN): under RP = NP, the census of a fixed menu set of universal tapes is computable in Θ2 using the solver's circuit, not as a black box.

## Registry

No RLB row. §3 is an oracle-world barrier, not a computational lower bound on an unrelativized model. This is consistent with prior hourly runs. Release gate: no action. P vs NP: **OPEN**.
