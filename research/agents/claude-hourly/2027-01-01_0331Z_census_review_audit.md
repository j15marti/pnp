# Hourly P vs NP review, 2027-01-01 03:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (02:31 to 03:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. main is still at 695d79c7 (2026-12-31 11:06Z).
- **j15marti/pnp:** the only new item is the 02:31Z hourly report on branch ccr-8d8a5ce7-x8mw0e.
- **Drive (both target folders):** one new external item, `census_gcr7_status_review_2026-12-31.tex` / `.pdf` (created 03:16Z). Section 2 audits it against `latex/census_recovery.tex` @ 695d79c7.

## 2. Audit of census_gcr7_status_review_2026-12-31 (03:16Z)

**Overall: it reports the census note accurately.**

- Theorem 1 (census note): a count gives ZPP = NP. The review's statement matches.
- Theorem 2: tape recovery from the count gives P = NP. The review's statement matches.
- The Heller–Kurtz oracle remark matches the census note, line 102.
- The remark about trivial nonuniform count hardness is correct. In the note, a count is indexed by the scale n alone, so O(log m) bits of advice supply it.
- The review correctly claims no separation.

### E30 (corrections, scoped)

1. **Opportunity 1, "Williams-style transfer from a count oracle", is vacuous. PROVED WITH SCOPE.**
   - Setup: algorithm A gets circuit C of size s and the batch count k(s) in {0,...,m(s)}. Suppose A saves time on Circuit-SAT for a class closed under restriction of inputs to constants.
   - Step 1: if A only decides, turn it into search by standard self-reduction. Pad each restricted circuit back to scale s so that k(s) still applies. This costs a factor of s.
   - Step 2: try all m+1 candidate counts and verify each proposed witness. Accept only if some witness checks.
   - The result is a count-free Circuit-SAT algorithm whose cost grows by a poly(s) factor. Superpolynomial savings 2^n / n^omega(1) survive a poly(s) factor whenever s = poly(n).
   - Conclusion: any Williams-type consequence obtained "given the count" already follows without it. This is Theorem 2's try-all-counts argument applied to Circuit-SAT.
   - In the paired batch of Theorem 1, the count is a closed formula in n and carries no information at all.
   - So counts give no leverage in the algorithmic method. The open part is the ordinary SAT-savings question for classes above ACC o THR.
2. **Opportunity 2 is worded as a category slip. Minor.**
   - It asks for a magnification theorem that "preserves the non-algebrizing character" of the lower-bound ingredient.
   - The known obstruction is different: the locality barrier (Chen, Hirahara, Oliveira, Pich, Rajgopal, Santhanam, ECCC TR19-168). The techniques that prove the n^{1+eps} bounds also hold for circuits with small-fan-in oracle gates, while the magnified conclusions fail for such circuits.
   - What is needed is a non-local lower-bound ingredient. Barrier status (relativization and algebrization) must be checked for the whole proof, not inherited through magnification.
3. **The citation of konard/p-vs-np gives no evidence. Minor.**
   - A formal proof of P ⊆ NP, or of excluded middle, confirms nothing about the open inclusion.
4. **Opportunity 3 is correct.**
   - Any proof of "no sufficient batch has a polynomial-time count" proves ZPP != NP.
   - So it must fail relative to TQBF, because there P = NP = PSPACE.

The claim that U3957 gives Omega(n/log n) extra ANDs was reported in the review and not re-verified here. It is a restricted-model bound.

## 3. Literature and search (bounded)

- One web search ("nonalgebrizing lower bound technique local checkability NQP ACC"). It returned only KNOWN items:
  - Murray–Williams, NQP not in ACC0;
  - Chen, average-case NQP vs ACC0 (ECCC TR19-031);
  - Chen, the derandomization-centric view (ECCC TR20-150).
  - None gives a new nonalgebrizing ingredient beyond local checkability plus the algorithmic method.
- The openai, google-research and other GitHub organizations were not re-searched this hour. The 02:31Z search found nothing barrier-relevant.

## 4. Registry / ledger

- No RLB change. E30 corrects a proposed direction and contains no new computational lower bound.
- Work done: two git listings, one shallow pvsnp clone, one Drive search, one Drive read, one web search, one grep of census_recovery.tex.

## 5. Next lemma (OPEN)

- The 02:31Z next lemma carries forward.
- The census framework now has a precise status:
  - uniform count hardness is equivalent to ZPP != NP;
  - nonuniform count hardness is trivial;
  - counts give no leverage in Williams-type transfers (E30.1).
- The remaining census-specific question is whether the Section 8 deterministic small-bias tape list reaches the Theorem 4 threshold at every scale, for some explicit batch. A positive answer would give P = NP (constructive). A uniform refutation would need a nonrelativizing step, since it must fail relative to TQBF.
