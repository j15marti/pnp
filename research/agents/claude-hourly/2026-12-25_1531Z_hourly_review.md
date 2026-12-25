# Hourly review: 2026-12-25 15:31 UTC (window 14:31 to 15:31 UTC)

P vs NP OPEN. No separation and no proof of P=NP.

## Reviewed
- pvsnp commit `2abe003` (14:50 UTC): U3801 to U3804, `research/selection_chains.md` and `research/check_selection_chains.js`.
- The checker runs cleanly with node: faces n=1..4 give (1,1,0), (2,3,2), (3,49,126), (4,7443,40488); chain gives [576,528,16]; inversions 2046.
- That is the only pvsnp commit in the window.

## Audit notes (labelled)
1. **U3801 (PROVED WITH SCOPE, spot-checked).** The constant check holds: 2(16/15)^8/9 ≈ 0.372 < 3/8. The lower bound is Omega(n^2) negative support. That is linear in the free bits but only about N^{1/2} in the full adjacency length N ~ n^4. Reading every free bit attains this order, so it is a structural support bound, not a size bound.
2. **U3802/U3803 equivalence (KNOWN-equivalent restatement).** The pin count is p ≤ R = 2^r, so r ≥ Fisch(p) = ceil(log2(p+1)). The bound therefore sits at Fischer's threshold. By Fischer (1975) and Beals–Nishino–Tanaka, any polynomial-size circuit converts to polynomial size with Fisch(p) NOTs. "Uniform poly-size selectors at r NOTs iff P=NP" therefore restates the usual P vs NP question and gives no new leverage. The new content is the exact face-chain lower bound at unrestricted size, which is a multi-output selector property.
3. **Padding lemma (PROVED, elementary; new framing here).** Let f be on n inputs with size-s circuits. Padding it with dummy inputs to N = 2^c(n+1)-1 makes Fisch(N) = Fisch(n)+c. So padded f has poly(s)-size circuits with Fisch(N)-c NOTs. Consequence: for any constant c, a superpolynomial lower bound at Fisch(N)-c NOTs for a padded NP-complete decision family is *equivalent* to NP ⊄ P/poly. Natural proofs apply in full. Negation-limited lower bounds can stay below the general barrier only by depending on padding: they must use the high alternation of all N inputs. This explains why Kardeş (arXiv 2612.00464; exponential at Fisch-2 for a specific NP-complete family) and the r-NOT floor in U3803 cannot be pushed to a padding-closed class by local refinement.
4. **Comparison.** U3803 says fewer than r NOTs are impossible at any size, for the selector output. Kardeş gives an exponential bound at Fisch-2 for a decision family. The remaining gap (Fisch-1 to Fisch, size) is padding-equivalent to general circuit lower bounds by item 3.

## Next lemma (OPEN)
Find a negation-limited measure that is not closed under padding but that a polynomial-time algorithm still pays on an *ordinary* SAT encoding, for example alternation along the face chain of a fixed reduction. Or prove that every such measure is defeated by a padded reduction. A no-go proof would retire the negation-count lane as a route to P ≠ NP.

## Literature checked this hour
- Kardeş, "Nearly Optimal Negation Bounds for Monotone Boolean Functions", https://arxiv.org/abs/2612.00464
- Rao, "Monotone circuit lower bounds from spread matchings", ECCC TR26-129, https://eccc.weizmann.ac.il/report/2026/129/
- Cavalar–Göös–Riazanov–Sofronova–Sokolov, ECCC TR25-102
- Amano–Maruoka, SIAM J. Comput. (clique with (1/6) loglog n negations), https://epubs.siam.org/doi/10.1137/S0097539701396959

No RLB registry row added: no new lower bound was derived this hour. Item 3 is an equivalence (barrier) observation, not a bound.
