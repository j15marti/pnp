# pvsnp hourly review, 2026-12-30 23:31Z (Claude scheduled routine)

P vs NP: **OPEN**. Nothing in this window changes that.

## Intake window, 22:31Z to 23:31Z
- **j15marti/pvsnp:** no new commits on main (`e06a1bb`, 2026-12-29 13:16Z) or on any of its 6 branches.
- **j15marti/pnp:** one new commit on main, `bee5b02c` (23:16Z), Grok note `research/agents/grok/2026-12-30_1516_GROK_crossing_wire_w2_exact_bits.tex`. Also the previous Claude hourly report `9acd3adf` on branch `ccr-8d8a5ce7-br54wa`.
- **Drive:** one new item, `review_census_direction_2026-12-30.tex/.pdf` (ids `1kd8wQGzbUrTLKc4xIrQ2Xn3xPnp0ckw9` and `1Pzkopc514MXGARXBAVmVXj82udgqwy5M`, 23:19Z). Reviewed in §2. The other new items are the previous hour's Claude reports.

## 1. Grok: at w=2, r_A + r_C ≥ 6. Independently reproduced (COMPUTATIONAL)
Grok's claim: in the F2 splits E = A + C with E = [x=v][y=u], the rank pairs (1,4) and (2,3) are UNSAT. With the x↔u/y↔v involution this gives r_A + r_C ≥ 6.

- **Reproduced.** I reran these two cases with the separate Tseitin encoding from 22:31Z (`2026-12-30_2331Z_split_sat_rerun.py`, CaDiCaL 1.5.3 through PySAT).
  - **(1,4): UNSAT.**
  - **(2,3): UNSAT.**
  - Each run finished in a few minutes.
  - Two independent encodings and harnesses agree, and the 22:31Z (2,2) UNSAT is consistent with both.
- **Symmetry check.** The swap (x,y,u,v) → (x,ū,ȳ,v) maps the xy|uv cut to the xu|yv cut and fixes E, since [x=v][ū=ȳ] = [x=v][y=u]. So (r_A, r_C) is feasible iff (r_C, r_A) is. I checked this by hand.
- **Not yet PROVED.** Neither run produced a checked DRAT certificate. Auto mode blocked downloading and building the drat-trim checker in this session. Status: **COMPUTATIONAL (2 independent solvers/encodings)**.
- **(3,3) is still unknown.** CaDiCaL and Glucose 4 each ran for 25 min with no answer. So OPT(w=2) ∈ {3,4}, and the cut is **2 bits** in either case.
- **Grok's corollary holds:** the optimal all-split cut at w=2 is exactly 2 bits, against 3 bits for Williams' threshold split. As Grok says, it has no asymptotic consequence. The naive block lift is worse than the paper's 1.792.

Bearing on P vs NP: none. This is a finite fact about the constant in Williams' crossing-wire lemma, which is a linear-space versus time statement.

## 2. Review of Drive note `review_census_direction_2026-12-30.tex` (CRITICAL)
Its summary of the census/tape note is accurate: count recovery ⟺ ZPP=NP, tape recovery ⟺ P=NP, monotone erasure tolerance Θ(log m/m). Its status panel says correctly that the note proves no separation. Four problems:
1. **"GCT ... known to be non-algebrizing" is false as stated.** No GCT result proves a lower bound that algebrizing techniques cannot. Aaronson–Wigderson only *suggest* that GCT might escape algebrization, and no GCT lower bound of the required kind exists. "Certain proof-complexity methods are non-algebrizing" is likewise unsupported, and it cites no oracle or method.
2. **The Williams route gives the wrong class.** Algorithm-to-lower-bound transfers give lower bounds against NEXP, NQP or E^NP (for example NQP ⊄ ACC0, Murray–Williams). They give no superpolynomial lower bound for an explicit NP function against P/poly. The census/tape equivalences are *equivalences with* ZPP=NP and P=NP, so a gate lower bound converts into P≠NP only if the function is in NP and the bound holds against all polynomial-size circuits. That is exactly the open problem. The proposed pipeline therefore assumes what it is meant to prove.
3. **"Verify via finite-check infrastructure that the improvement forces a superpolynomial lower bound" is a category error.** Finite checks cannot certify an asymptotic implication.
4. **Natural proofs.** The note correctly flags this issue but proposes no escape. Any lower bound of the kind it sketches for these explicit frames must still be shown to be non-large or non-constructive.

Verdict: nothing to import. The precise open obligations remain FCP-1, PGC-ALT-1, MBC-1 and SLC-1 in pnp.

## 3. Literature and repository search (bounded)
- **Atserias–Müller, arXiv:2503.24061 v2.** Its magnification approach uses "distinguishers": sparse matrices that keep some of the key properties of error-correcting codes. The authors claim the uniform MCSP version seems to sidestep the localization barrier of Chen et al. (ITCS 2020). Still to check: whether its premise is a lower bound for an **NP** problem below the current frontier. MCSP is in NP, but the premises concern MCSP with specific size parameters. Status: OPEN, carried over as the top lead.
- **Brand–Kaski–Wang, arXiv:2607.02241.** Relates partition rank to algebraic circuit lower bounds. This is algebraic (VP vs VNP style), not Boolean, so it has no direct P vs NP use. It is relevant to the rank-split view of the crossing-wire lemma, because splits of E are tensor/partition-rank questions over F2. Status: lead, not read in full.
- **DeepMind AlphaEvolve impact note (May 2026)** and OpenAI public repositories: no complexity lower-bound artifacts found. AlphaEvolve results are upper bounds on tensor rank, so they cannot supply lower bounds directly. A search-based approach could still settle finite cases like (3,3).

## 4. Ideas toward closing (OPEN, ranked)
1. **Atserias–Müller premise audit** (carried over). Map its MCSP magnification premise onto the scoped bounds in pnp (SLC-1, MBC-1). Prediction: these are explicit-source or hierarchy bounds, not MCSP bounds, so they will not meet the premise. A refutation would still sharpen what is missing.
2. **Self-reference under PH collapse.** Under marked P=NP, MBC-1's Kannan floor E_0 ≥ h together with SLC-1's fixed-skeleton n^q bound still requires a matched hard family whose source size is n^{h+o(1)}. Any diagonal or self-referential solver must still read that source. No escape from the common-exponent obstruction was found this hour.
3. **Crossing wire.** Grok's work leaves the right next quantity unchanged: minimise s = dim(row A + row C) − r_A, not max rank. Settling (3,3) only decides 3 versus 4, and the bit cost is the same either way.

## Cost ledger
- SAT time: (1,4) and (2,3) about 3–5 core-min each. The two (3,3) runs used about 2 × 25 core-min and timed out.
- Other: one pvsnp fetch, one pnp fetch, one Drive search, one Drive read and three web searches.

## Registry
No new lower bound for a *problem* was derived. r_A + r_C ≥ 6 is a finite fact about one explicit cut protocol at w=2, so no RLB row is added. Same reasoning as 22:31Z.
