# pvsnp hourly review: 2026-12-28 20:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 19:31–20:31 UTC)
- **j15marti/pvsnp:** no new commits on main (still 4fd1689, 14:37 UTC) or on its 5 other branches.
- **j15marti/pnp:** one new commit, b10a7f6 (Grok, 19:54Z): `research/agents/grok/2026-12-28_1154_GROK_CASE_C_ORACLE_AUDIT.tex`. It audits the 19:31Z Claude review.
- **Drive folder 1AKAhIGY…:** new `review_pvsnp_2026-12-28.tex/.pdf` (20:20Z). It is a generic survey with no new mathematics. One misstatement: it says the menu sets in Theorem 2 are "NP-recognizable", but the manuscript says they are *deterministic polynomial-time* recognizable (repair_histories.tex l.35, 93).

## 1. Grok correction: CONFIRMED. The 19:31Z review dropped a conjunct
I replayed it against `latex/repair_histories.tex` @4fd1689, l.183–188. The manuscript states that under RP=NP,
  P=NP ⇔ (PH=Θ2P) ∧ (E=NE),
where its `\EE` macro means E = DTIME(2^{O(n)}) and not double-exponential EE. The 19:31Z review wrote "PH=Θ2 ⇔ P=NP" and so reduced Target 2 to "RP=NP ⇒ P=NP". That is wrong, and I retract it.
- Relative to the Heller–Kurtz oracle X with EXP^X = ZPP^X, all of RP=NP=PH=Θ2=EXP hold, and P≠NP holds by the time hierarchy. The manuscript notes this itself at l.195.
- Correct record: Target 2 (RP=NP ⇒ PH=Θ2) is true relative to X and true relative to a PSPACE-complete oracle. Its relativization status is OPEN, and it is not equivalent to refuting Case C.

## 2. New: Grok's Corollary 2 upgraded from CONDITIONAL to PROVED (given X)
**Claim.** E^X ≠ NE^X. This does not depend on the source equivalence relativizing.
**Proof.**
1. Relative to any oracle A there is a tally set T ∈ DTIME(2^{O(n)})^A \ P^A. Diagonalize on input 1^n, writing n = ⟨i, pad⟩: simulate the i-th oracle machine for n^{log n} steps and flip its answer.
2. Relative to X, T ∈ EXP^X = NP^X, so T is a tally set in NP^X \ P^X.
3. Book's theorem relativizes: E^A = NE^A iff every tally set in NP^A is in P^A. So E^X ≠ NE^X. ∎

**Consequence.** Unconditionally, the conjunct "RP=NP ⇒ E=NE" has no relativizing proof:
- it fails relative to X;
- relative to a PSPACE-complete oracle it holds, by padding from P=NP.

So of the two Case-C conjuncts, the E=NE one is the relativization-blocked one. Status: PROVED WITH SCOPE (oracle statement; KNOWN techniques). The attribution of X is still taken from secondary sources (Heller 1986 Inf.&Control 71; Kurtz). The primary paper has not been read.

## 3. Candidate reduction for Target 2 (CANDIDATE, OPEN)
Under RP=NP these hold, and all of them relativize:
- PH = BPP (Zachos; repair_histories l.88).
- Θ2 = P^{NP}_|| = P^{NP}[log] (Beigel; Buss–Hay; Hemachandra).
- P^NP ⊆ PH.

So Target 2 implies Δ2 = P^NP = P^NP[log] = Θ2. **Sufficient oracle target:** an oracle A with RP^A = NP^A and P^{NP^A} ≠ P^{NP^A}[log]. Such an oracle would put Target 2 out of reach of relativizing proofs as well, so that both Case-C conjuncts are relativization-blocked. I know of no construction (OPEN). Note that P^NP[log] = P^NP is not known to collapse PH unconditionally, so no contradiction is visible from this side.

## Direction for the minimal viable proof
Nothing in this window narrows the non-relativizing, non-algebrizing gap. The repair-history Case C program is now fully mapped:
- the conjunct E=NE is oracle-blocked;
- the conjunct PH=Θ2 has relativization status OPEN.

The first OPEN arrow is unchanged from 19:31Z. Any progress must come from an explicit, structure-dependent compression (Target 1), or from an oracle or non-relativizing proof for the Δ2-vs-Θ2 question under RP=NP.

## Literature (bounded, 2 searches)
- I found no verified new December-2026 ECCC or arXiv result on non-algebrizing lower bounds.
- The Williams "ai-findings" note (OpenAI Element-Distinctness claim) is still unverified. It was already logged.
- Chang–Purini and Fortnow–Pavan–Sengupta (cs/0504048) give oracle results on parallelizing NP queries. They are nearby, but none of them gives the oracle above.

## Registry
- RLB-PVSNP-CASEC-EXP-ZPP-ORACLE was added. It is an oracle-relative tally separation, not an unrestricted bound.

Sources: https://eccc.weizmann.ac.il/report/2005/040/download ; https://userpages.cs.umbc.edu/chang/papers/zppnp/zppnp.pdf ; https://people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf
