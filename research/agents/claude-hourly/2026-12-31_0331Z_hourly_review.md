# Hourly P vs NP review, 2026-12-31 03:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves or approaches a separation or a collapse.

## 1. What changed in the past hour (02:31 to 03:31 UTC)
- **j15marti/pvsnp:** no new commits on main (head e06a1bb, 2026-12-29 13:16Z) or on its 5 branches (latest 2026-12-24). The repository has been idle for about 38 hours.
- **j15marti/pnp main:** one new commit, fc0e6371 (Grok, 02:32Z): the w=2 crossing-wire split frontier. Reviewed in section 2.
- **Drive:** one new external item, `census_tape_synthesis_2026-12-30.tex/.pdf` (ids 1yVxaO6MTdopwkLV2Y9ksTScbW2V0Indj / 1Ie8ATgevmJXOnZm7P-yzK-zKGChwwQxM, 03:16Z), plus `README_updated_2026-12-30.md` (1egYWLU3h75Pd9qAmsePgf2iWJSidAgxp, 366 KB). The README was not read in full: only its timestamp was noted. The synthesis is reviewed in section 3.

## 2. Grok fc0e6371, w=2 symmetry-broken SAT
- **(4,4) witness:** independently replayed with `2026-12-31_0331Z_grok_w2_44_witness_check.py`. It has 0 bad entries out of 256 (COMPUTATIONAL; the witness is VERIFIED).
- **A–C symmetry:** y<->u fixes E=[x=v][y=u] and swaps the two flattenings. Checked by hand; PROVED.
- **(2,4) and (3,3) UNSAT:** these are CaDiCaL runs without DRAT proofs. They are not replayed here and should be treated as COMPUTATIONAL/UNCERTIFIED until DRAT proofs are produced and checked. The derived claim "min r_A+r_C = 7 at w=2" inherits that status, and so does the retirement of the 2^{w+1}-2 pattern.
- **Recommendation:** produce DRAT proofs for the 8 UNSAT runs (K=1..4 for each pair) and check them with drat-trim before the w=3 CANDIDATE min = 1+N(N-1)/2 is used.
- **Scope:** this concerns a gadget constant in a SPACE[O(n)] side note and carries no barrier exposure. That agrees with the note's own scope statement.

## 3. Review of `census_tape_synthesis_2026-12-30`
The scoped summaries of census_recovery, the monotone erasure result Theta(log m/m) and U3957's terminal bypass are accurate, and they match pvsnp e06a1bb and bd80ce0. The "Directional opportunities" section has three defects.

**(D1) The proposed route is logically equivalent to P != NP and gets no leverage from the batch. (PROVED, elementary.)** The note says that a uniform failure lower bound for deterministic layer recovery "would separate P from NP once the batch existence is granted." But batch existence is equivalent, by the note's own Theorem 1, to ZPP=NP. So the target statement is "ZPP=NP implies P != NP". Since P is contained in ZPP, which is contained in NP, P=NP implies ZPP=NP. The contrapositive of the target is "P=NP implies ZPP != NP", which is therefore false unless P != NP. Hence the target statement holds if and only if P != NP. Granting the batch removes no difficulty. Worse, inside the ZPP=NP world the target amounts to P != ZPP. That would refute the Impagliazzo–Wigderson hypothesis that E requires circuits of size 2^{Omega(n)}, which is widely believed. Kabanets notes that even proving RP=ZPP or BPP=P is as hard as NEXP circuit lower bounds. The route therefore aims at a world that standard derandomization beliefs consider empty.

**(D2) There is an internal inconsistency: is batch existence equivalent to ZPP=NP or to RP=NP?** The summary panel says ZPP=NP, but the last section says "Establishing the batch itself remains equivalent to RP=NP." These are not known to be equivalent, because ZPP=NP implies NP=coNP and RP=NP is not known to. The note should state which one holds, and for which variant (the count-estimable batch or a bare batch). The pvsnp 4fd1689 commit title refers to RP=NP; Theorem 1 of the note refers to ZPP. This is OPEN until the author pins it down.

**(D3) The relativization check is a barrier, not leverage.** An oracle where the count-to-tape implication fails shows that relativizing proofs cannot establish that implication. It does not supply a nonrelativizing technique. Counting additional binary ANDs after a library is a Shannon/Nechiporuk-style counting argument, which applies to almost every function. In the U3957 setting it has already been shown not to transfer to the existential decision.

**Disposition:** import the scoped facts. Do not pursue the "uniform recovery failure given the batch" direction as a separation route.

## 4. Literature (bounded search)
- R. Williams, *Natural Proofs Versus Derandomization* (arXiv 1212.1891): if NP=ZPP, there is a P-natural property useful against P/poly. Inside the ZPP=NP world this works against, rather than for, a natural-proofs-style separation. It is relevant to D1.
- V. Kabanets, *Easiness assumptions and hardness tests* (p. 355): proving RP=ZPP or BPP=P is as hard as NEXP circuit lower bounds.
- Pins found by title only, not yet read: *The Ultimate Karp–Lipton Collapse* (arXiv 2611.16096), relevant to the PH-collapse self-reference directive; *A Little Derandomization Goes a Long Way: Unconditional Circuit Lower Bounds using Low-Degree PIT* (arXiv 2611.07972); and Ren–Williams ECCC TR26-118, an E^{prMA}/1 circuit lower bound of 2^n/n via range avoidance. The next run should read the two arXiv abstracts and record their exact hypotheses before using them.
- Correction: the openai/google GitHub repository search was NOT run this hour (only two web searches). Do not read the earlier wording in the Drive copies as a negative search result.

## 5. Next lemma
Settle D2: state exactly which collapse (ZPP=NP or RP=NP) is equivalent to bare batch existence versus count-estimable batch existence, with a pinned proof. Separately, DRAT-certify the Grok w=2 UNSATs.

No restricted lower bound was newly derived in this run, so no RLB registry update is needed.
