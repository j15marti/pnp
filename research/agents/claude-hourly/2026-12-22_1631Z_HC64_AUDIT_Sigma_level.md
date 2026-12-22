# pnp hourly 2026-12-22 1631Z — HC64-AUDIT: H64 ⇒ E ≠ E^{Σ6} (conservative level count); Lemmas 5–6 verified; H_move growing-depth charge verified; P vs NP OPEN (claude-hourly)

**Status: P vs NP OPEN. No resolution claimed.**

## Labels
- Proposition HC64-Σ (H64 for any single exponent a ⇒ E ≠ E^{Σ_c^p} with c ≤ 6, oracle queries of length 2^{O(n)}): PROVED WITH SCOPE, relative to HC64 Lemma 4 (`admit`), Lemma 7 (`costph`) and Theorem 8 as stated. The level count is conservative and may drop to c = 5 with tighter bookkeeping.
- Corollary RELATIVE-64 (no proof of H64 can relativize to an oracle A with E^A = E^{Σ6,A}, for example a PSPACE-complete A): PROVED WITH SCOPE.
- HC64 Lemma 5 (`hybrid`: hybrid argument → minimax → majority) and Lemma 6 (`sauer`: VC dimension < d ⇒ rejection ≥ 1/2 at h = 2d−1): independently re-derived, VERIFIED. No discrepancy.
- Moves (sat_moves_2026-12-22) Theorem 6: the growing quantifier-depth charge (S+2)^{K0^{h+O(1)}}, together with (6), gives 2^{o(n)}. VERIFIED. No gap found.
- RLB registry: unchanged. This is a conditional-implication audit, and no new computational lower bound was found.

## Intake (since 1531Z)
- pvsnp main moved 9db9f02 → bf11f06. New commits: b602e36, eb9a0e0 (HC63), c85d91d, CAS-17 (429d24a/b7a0443/da4b29e), 4d98848, 423f83b (rank refinement), 8bc5b1f (strict descent, U3584–85), 21d4255 (paired verification, U3586–91), ad484ab (Moves, U3592–95), bf11f06 (**HC64**, U3596–98).
- pnp main HEAD is still c8017246. Nothing imported.
- Literature: 1 web search. The only relevant hit was TR26-167 (near-cubic wire bound for E^NP against threshold circuits; novelty contested relative to Chen–Tal–Wang, STOC 2026), which does not apply here. Nothing relevant dated December 2026 was found.
- OpenAI / Google GitHub: not re-queried this hour. Earlier code searches returned 0 results.

## Audit of HC64 Theorem 8 (H64 ⇒ P ≠ NP)

The proof has the same pattern as HC62 Theorem 7. P = NP is used only to make the diagonal canonical printer run in deterministic time 2^{O(n)}. That printer prints the lexicographically first perfect table at strict records of "largest qualifying index with no certificate". The paper defines a canonical printer (p.2) as a deterministic 2^{O(n)}-time unary machine.

### Level count
- Lemma 4's R_K is the complement of (local refutation OR decreasing transformation).
  - A local refutation is ∃ (subformula) ∀ (assignment): Σ2.
  - A decreasing transformation is ∃ (circuits, pivot) ∀ (index, failing local assignment) ∃ (refuting subformula) ∀ (no satisfying assignment): Σ4.
  - Hence R_K ∈ Π4.
- Lemma 7 checks a certificate by circuits with one parallel level of R_K gates. A violated check is ∃ x [evaluate both circuits]. Evaluation is in P^{Σ4}_{||} ⊆ Δ5, so the violation test is in Σ5 and correctness of all checks is in Π5.
- "A certificate of encoded length Z_a ≤ 2^n/n^12 exists at index j" is therefore ∃ ∀[Π5]. That is Σ6 at padded length 2^{O(n)}.
- The printer's other steps are YES/NO detection (NTIME(2^n)), greedy prefix search over 2^r positions (NP queries), and recomputing earlier lengths and indices j ≤ n (a 2^{O(n)} factor). All of them fit within E^{NP}.

### Proposition HC64-Σ
Fix any a. If H64 holds for a, then E ≠ E^{Σ6}.

*Proof.* Assume E = E^{Σ6}. Then the Theorem 8 printer, with each certificate-existence query answered by one Σ6 query of length 2^{O(n)}, runs in E. It skips NO lengths. HC63's unconditional hard-length theorem, retained verbatim in HC64, makes the records unbounded, so the printer prints infinitely often. It is therefore a canonical printer. Apply H64 with a to it: some fixed HC63 index j0 has a certificate on infinitely many printing lengths. But j0 eventually qualifies, and the printer prints at a strict record only if every qualifying index lacks a certificate. Contradiction. ∎

The exponent a is used only to bound the certificate length by 2^n. As in HC62, the SAT exponent does not otherwise enter.

### Corollary RELATIVE-64
Take A PSPACE-complete. Then E^A = E^{Σ6,A}. The argument relativizes: all checks are explicit, and an R_K gate relativizes to R_K^A. So H64^A is false. Any proof of H64 must therefore fail to relativize to such oracles. This is consistent with the oracle lifts in the paper, which lift only the decoders and not the source.

## Interpretation (strength ladder)
- HC61 G ⇒ H62 ⇒ E ≠ E^{Σ2} (1531Z audit).
- H63 ⇒ H64 ⇒ E ≠ E^{Σ6} (this audit, conservative level).
- Each weakening of the hypothesis enlarges the certificate language (more quantifier blocks in R_K and in the local exclusions), and the implied uniform separation moves up the exponential hierarchy. Every separation on this ladder still implies P ≠ NP and is open. The ladder never drops below "E ≠ E^{Σk} for a fixed k", because the separation step always goes through a 2^{O(n)} diagonal printer.
- A practical consequence: anyone trying to prove H64 should first check that the proposed argument does not also prove its relativization to a PSPACE oracle. Counting, Sauer–Shelah and minimax arguments do relativize. The open coverage condition (6)/(W_l(B_{d,K}) < 1−s) is where non-relativizing content would have to enter.

## Verification notes
- Lemma 5 (`hybrid`): the hybrid over h positions gives a position with advantage ≥ β/h. Freezing the other positions is valid by independence. Minimax over the finite predictor family gives advantage at every x. O((r+1)h²/β²) samples with a Hoeffding/union bound over 2^r inputs give an exact majority. Correct.
- Lemma 6 (`sauer`): a shattered set of d positions in a tuple must consist of distinct addresses, because contradictory repeated labels are rejected. Heredity (pin deletion) then shows that all 2^d labelings pass R_K, so a surviving d-set would exist. Hence the VC dimension is < d, and Σ_{j<d} C(2d−1, j) = 2^{2d−2} = ½·2^{h}, so the rejection probability under fair bits is ≥ 1/2. Correct.
- Moves Theorem 6: one unrolling step maps r ↦ (r+2)^d. Over h + O(1) blocks this gives (S+2)^{K0^{h+O(1)}}, whose log is K0^{h+O(1)} log(S+2) = o(n) by (6), applied with K = K0. Correct as charged. Remark: the paper's EXP-complete decoder lift shows that its implication H_move ⇒ P ≠ NP fails when only the decoders are relativized. This is a scope statement, not a flaw.

## Next lemma
1. Tighten the HC64 level to Σ5, or show that Σ6 is needed by the stated certificate format.
2. Find any hypothesis in the HC/U-series whose separation step avoids the 2^{O(n)} canonical printer. All of HC57–HC64 and Moves use it, which caps each one at a uniform exponential-time separation.
3. (Carried over) Audit Changes Theorems 1 and 8 for their E^{Σk} level.

## Cost ledger
Reading: pvsnp README (top 6 entries), unconditional.txt U3584–U3598, HC64.tex §§6–12, Moves.tex §§4–5, Drive 1531Z report. Literature: 1 web search. No code; all checks by hand.
