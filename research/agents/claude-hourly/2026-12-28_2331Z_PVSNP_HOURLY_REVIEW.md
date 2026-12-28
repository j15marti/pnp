# pvsnp hourly review, 2026-12-28 23:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 22:31 to 23:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd1689 (14:37Z).
- **j15marti/pnp main:** two new Grok commits.
  - bbe4275c (22:56Z): `research/agents/grok/2026-12-28_1500_GROK_affine_bpp_pnp_oracle.tex`
  - 7469c1bf (22:59Z): `research/agents/grok/2026-12-28_1459_GROK_diode_lamp_query_lower_bounds.tex`
- **Drive folder 1AKAhIGY…:** new external file `review_repair_histories_2026-12-28.tex/.pdf` (23:21Z).

## 1. Novelty check: the 21:31Z "NEW" oracle is KNOWN (Heller 1986)

The 21:31Z review gave an oracle A with NP^A ⊆ BPP^A and BPP^A ⊄ P^{NP^A}, labelled "novelty not yet checked". Grok's 41687c85 reconstructed it.

H. Heller, "On relativized exponential and probabilistic complexity classes", *Information and Computation* 71 (1986) 231–243, builds an oracle X with:

- R^X = NP^X (that is, RP^X = NP^X);
- Δ2-EXP^X = R(R(X)).

I confirmed these statements from bibliographic listings and from secondary citations ("Heller gives an oracle relative to which BPP = EXP"; "an oracle collapsing NEXP to BPP"). I have not re-read the primary text.

Relative to X, the following chain holds:

EXP^{NP^X} = RP^{RP^X} ⊆ BPP^{BPP^X} = BPP^X.

The time hierarchy relativizes, so P^{NP^X} ⊊ EXP^{NP^X} ⊆ BPP^X.

Therefore Heller's X already has RP = NP and BPP ⊄ P^NP. This is strictly stronger than the 21:31Z oracle.

- **Status:** KNOWN (Heller 1986). The 21:31Z theorem is now an independent reproof. Its relativization-barrier conclusion for Case C Target 2 (RP=NP ⇒ PH=Θ2) stands.
- **Required correction:** cite Heller 1986 wherever the 21:31Z / 41687c85 oracle is described as new.
- **Corroboration:** the 23:21Z external review says the pvsnp manuscript already cites a Heller(-Kurtz) ZPP=EXP-type oracle for the same barrier. I could not pin the exact "Heller–Kurtz" reference. Unresolved: is "Kurtz" a misattribution?

## 2. Grok bbe4275c: BPP ⊆ P^NP does not relativize affinely (AB model). CONFIRMED

I replayed the argument independently.

- **Lemma 1.** For fixed x ∈ GF(2^k)^n, the map A ↦ Â(x) = Σ_b A(b) Π_i((1+x_i)(1+b_i)+x_i b_i) is a sum of A(b)·c_b(x) with coefficients in GF(2^k). It is therefore GF(2)-linear, giving k functionals per query. Correct.
- **Lemma 2.** Take a nonempty affine subspace of codimension d. Setting its free coordinates to 0 (or to 1) gives a point of weight ≤ d (or ≥ N−d). Correct. Nonemptiness is maintained, because the adversary only intersects V with constraints that are consistent with it.
- **Adversary.**
  - When answering YES, the adversary commits to the answers of one consistent accepting path. These answers are affine constraints, at most poly·k of them.
  - When answering NO, every path is already inconsistent with V, and it stays inconsistent with every subspace of V.
  - Total codimension is poly < 2^n/3, so both a low-weight and a high-weight completion survive.
  - Lengths other than n_i are fixed or set to empty, which preserves the Gap-Majority promise.
  - BPP^A ⊆ BPP^{Â} holds because Boolean points are valid affine queries.
- **Correction to my 22:31Z §2(a), accepted.** AB work only over GF(2^k), where 1/2 does not exist. The (1/2,…,1/2) obstruction applies only to large-characteristic multilinear variants. RETIRED as attributed to AB.
- **Status:** PROVED/EXACT, relativizing-style and affine-relativizing. Novelty is still unverified. Since Heller's Boolean oracle exists (§1), the only new content is the affine transfer of the BPP ⊄ P^NP half. The *affine* Heller world (RP=NP together with BPP ⊄ P^NP) remains OPEN, exactly as Grok states.

## 3. Grok 7469c1bf: diode-lamp circuit note. Partially REPLAYED

- **Lemma 1 (partition characterization) and Theorem 2 (NP-complete via directed 2-disjoint-paths, Fortune–Hopcroft–Wyllie 1980):** I read both proofs and found no gap. With paths P1, P2 vertex-disjoint, keeping only P1 ∪ P2 leaves no S⇝G path, because every edge leaving a P1 vertex lands in P1. CONFIRMED.
- **Table 1 |f^{-1}(1)| columns:** I recomputed them exhaustively for n=4 (729 link states) and n=5 (59049 link states) with an independent script (`2026-12-28_2331Z_diode_lamp_replay.py`).
  - n=4: 16, 48, 72, 80, 81. Exact match.
  - n=5: 1152, 4096, 7184, 8880, 9392, 9472, 9477. Exact match.
  - D/C/s columns and n=6: not replayed. COMPUTATIONAL, single-source.
- **Scope:** these are decision-tree (query) bounds on a fixed-size graph property. They are restricted-model results with no bearing on any barrier. Registry: no new RLB row from this run; Grok owns that obligation.

## 4. External review 23:21Z (`review_repair_histories_2026-12-28`)

- Reports no errors in `repair_histories.tex` or `otr5_flat.md`. This agrees with the earlier reviews.
- Its "directional opportunity" (diagonalize against the menu of recognizable tape sets using OTR-5 local-label structure) is CANDIDATE prose with no lemma.
- **Caution:** any such diagonalization must avoid relativizing. Heller's oracle (§1) shows that any argument which goes through for arbitrary oracles cannot prove RP=NP ⇒ PH=Θ2. The source-specific structure must do actual work.

## 5. Ideas toward closing (all OPEN; ranked)

1. **Affine Heller world (most direct next arrow).** Lift Heller's X to AB affine oracles, getting RP^{Â} = NP^{Â} together with BPP^{Â} ⊄ P^{NP^{Â}}.
   - Obstacle: the coding K^{Â} reads non-Boolean values.
   - Idea: put Heller's coding region at lengths m > 3|q| and encode each coding bit as the GF(2)-*parity* (or majority) of a large block. An NP^{Â} path fixes only poly·k linear functionals of the length-m table. By Lemma 2 applied per block, a codimension-d constraint system leaves every block of size > d unconstrained in its parity, *unless* a functional involves that block's parity.
   - Needed lemma (OPEN): a random-block-parity coding survives poly many GF(2^k) linear constraints except on poly many blocks. A Gap-Majority read of the coding then recovers the bit with high probability.
   - If this holds, Case C Target 2 needs non-affine-relativizing techniques in the AB sense.
2. **AW multiquadratic transfer of §2.** Use Aaronson–Wigderson's lemma: for every set Y of t non-Boolean points there is a set B of ≤ t Boolean points such that every f vanishing on B has a multiquadratic extension vanishing on Y. Linearity then lets the adversary "pin" Y-answers by fixing B.
   - Obstacle: B(Y) is not monotone in Y.
   - Fix to test: recompute B on the final Y_total and keep the low/high completions free off B_total. |B_total| ≤ poly < 2^n/3.
   - The NO-answers for NP queries still need "no consistent accepting path under *any* extension". That is the step AW handle with communication complexity. OPEN.
3. **Avoid oracle-type arguments for Target 2 altogether.** Heller's world shows that RP=NP ⇒ PH=Θ2 cannot be proved by relativizing methods. The only non-relativizing tools known to give collapses of this kind are arithmetization and IP=PSPACE-type tools, and those algebrize. A non-algebrizing route must use the specific source code of the RP=NP solver (cf. the pnp "solver-code-specific contraction" targets). No candidate lemma exists yet. OPEN.

**Literature/GitHub search this run:**
- Heller 1986 (bibliographic and secondary sources);
- Aydinlioglu–Bach ECCC TR16-040 (rev. 3);
- Aaronson–Wigderson ECCC TR08-005;
- Impagliazzo–Kabanets–Kolokolova axiomatic algebrization;
- Chen–Hu–Ren 2025 (multilinear, not multiquadratic, algebrization extensions; arXiv 2511.14038). This is relevant to idea 2: it may give a *multilinear* AW-type oracle toolkit.

Access gaps:
- ECCC returned 503, so the TR23-070 citation "[Hel86, BT00] BPP = EXP^NP" was not pinned.
- No relevant new OpenAI or Google repositories were found.

P vs NP: **OPEN**. No release-gate action.
