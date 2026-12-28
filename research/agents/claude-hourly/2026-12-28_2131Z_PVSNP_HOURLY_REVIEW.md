# pvsnp hourly review, 2026-12-28 21:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 20:31–21:31 UTC)
- **j15marti/pvsnp:** there are no new commits on any branch. The main branch is still at 4fd1689 (14:37 UTC).
- **j15marti/pnp:** one new commit, 1eb3c1a3 (Grok, 20:52Z): `research/agents/grok/2026-12-28_1255_GROK_case_c_target2_decomposition.tex`. It audits the 20:31Z Claude review (branch ccr-8d8a5ce7-3tjxx9, 38500a6c).
- **Drive folder 1AKAhIGY…:** new `review_recent_additions_2026-12-28.tex/.pdf` (21:17Z), plus the 20:35Z copies of the previous review.

## 1. Grok decomposition: CONFIRMED (PROVED/EXACT, relativizing)
Assume RP=NP. Then PH = BPP = S2 = ZPP^NP (Zachos; Russell–Sundaram; Cai). Under this assumption, Target 2 (PH = Θ2) is equivalent to each of the following:
- BPP ⊆ P^NP[log];
- [BPP ⊆ P^NP] ∧ [Δ2 = Θ2].

I replayed every step and all of them relativize. The 20:31Z review overlooked the derandomization conjunct BPP ⊆ P^NP. Grok's correction stands.

## 2. NEW: an oracle that blocks Target 2 (PROVED, self-contained; novelty not yet checked against the literature)
**Theorem.** There is an oracle A such that:
- NP^A ⊆ BPP^A, hence RP^A = NP^A by Ko's theorem, which relativizes, and PH^A = BPP^A;
- some language L_A lies in BPP^A \ P^{NP^A}.

So relative to A we have RP=NP but PH ≠ Δ2 ⊇ Θ2.

**Corollary.** The implication "RP=NP ⇒ PH=Θ2" (Target 2) has no relativizing proof. The stronger "RP=NP ⇒ PH=Δ2" has none either.

Combined with the 20:31Z result (E^X ≠ NE^X relative to the Heller–Kurtz oracle X), both conjuncts of the repair_histories Case-C equivalence (pvsnp@4fd1689, `latex/repair_histories.tex` l.183–188) are now relativization-blocked:

  under RP=NP: P=NP ⇔ (PH=Θ2) ∧ (E=NE)

**Construction.** Let A = 0D ∪ 1R.
- L_A = {1^n : |D ∩ {0,1}^n| ≥ (2/3)·2^n}. Promise: at every length n, |D_n| ≥ (2/3)2^n or |D_n| ≤ (1/3)2^n. Then L_A ∈ BPP^A by sampling.
- K^A = {(M,x,1^t) : NTM M^A accepts x within t steps}. This is NP^A-complete, and K(q) depends only on oracle strings shorter than t ≤ |q|.
- R encodes K: for every r with |r| = 2|q|, (q,r) ∈ R iff q ∈ K^A, except for a set of "error" entries that is a tiny fraction of the 2^{2|q|} entries. Then NP^A ⊆ BPP^A: sample r and read R(q,r).
- R is well defined by recursion on length, because (q,r) has length about 3|q| > t.

**Diagonalization.** Stage i deals with the i-th P^NP oracle machine M_i, with time n^{c_i}, at a fresh length n_i. That length is larger than every length touched in earlier stages and large enough that poly(n_i) < 2^{2n_i/3}/3.
- Every string shorter than n_i is already fixed.
- Run M_i on 1^{n_i}. Maintain a partial assignment ρ.
  - For a direct oracle query, fix any answer and add it to ρ.
  - For a query "y ∈ K^A?", that question is a DNF over A-bits whose terms are accepting paths, each of width ≤ poly(n_i). If some term is consistent with ρ, answer YES and add the term's literals to ρ. Otherwise answer NO; every term is already falsified by ρ.
- In total |ρ| ≤ poly(n_i).
- Completion:
  - Choose D_{n_i} to be either a ≤1/3 or a ≥2/3 completion of ρ, whichever is in the class opposite to M_i's output. Both exist because |ρ| ≪ 2^{n_i}/3.
  - Every other D-length in the window is empty except for ρ's ≤ poly ones, so it is still "low".
  - Set R(q,r) = K^A(q) everywhere outside ρ, in length order. The ρ-fixed R entries are kept as errors.
- **Why this is sound:**
  - ρ only touches R entries of length ≥ n_i, so |q| ≥ n_i/3. The error fraction per q is therefore ≤ poly(n_i)/2^{2n_i/3} < 1/3, so the BPP algorithm for K stays correct.
  - YES answers stay true because their terms are contained in ρ. NO answers stay true because every term is falsified by ρ.
  - So M_i follows the same transcript on the final A and is wrong at 1^{n_i}.
- Choose n_{i+1} larger than the maximum length touched in stage i.

**Key point.** P^NP decision trees of polynomial cost fix only polynomially many bits under this adversary. Approximate counting needs Ω(N) fixed bits. The BPP encoding of NP answers absorbs the fixed bits as minority errors because |q| ≥ n/3.

**Status.**
- PROVED (proof sketch above, standard techniques). It needs independent reconstruction under the release protocol.
- The novelty is unverified. Two bounded searches found no explicit statement of "an oracle with NP ⊆ BPP and BPP ⊄ P^NP". The ingredients (Heller 1986; the folklore Ω(N) P^NP-decision-tree bound for Gap-Majority; Göös–Kamath–Pitassi–Watson P^NP decision trees) are known.
- This is a relativization barrier result, not a separation.

## 3. Consequence for the minimal-viable-proof program
The repair-history Case-C route is now closed against relativizing proofs on **both** conjuncts. Any proof that goes through Case C must use non-relativizing structure in two places:
- to defeat this oracle A, i.e. to derandomize BPP into P^NP using RP=NP plus non-relativizing facts;
- to defeat the Heller–Kurtz oracle X.

Known non-relativizing tools (arithmetization, IP=PSPACE, MA_EXP ⊄ P/poly) relate BPP to classes through interactive proofs, not through P^NP. Under RP=NP, MA = NP^BPP ⊆ BPP^BPP = BPP, so MA collapses. A possible lever, still OPEN, is circuit lower bounds for P^NP or Θ2, combined with Impagliazzo–Kabanets–Wigderson / Nisan–Wigderson style derandomization in P^NP. Any such lower bound must not relativize.

**Recommendation:** retire Case C as a relativizing target. Keep only the non-relativizing question:
  does RP=NP imply circuit lower bounds strong enough to put BPP in P^NP?

That question is open, but it is non-relativizing by necessity, which is the regime the goal requires.

## Literature (bounded)
- Heller 1986 (BPP = EXP oracle); Göös–Kamath–Pitassi–Watson, "Query-to-communication lifting for P^NP" (ECCC TR17-024): P^NP decision trees.
- No source found that states the combined oracle. Missing access: the Heller primary text (secondary citations only).

## Registry
RLB-PVSNP-CASEC-TARGET2-BPP-PNP-ORACLE was added in this commit.
