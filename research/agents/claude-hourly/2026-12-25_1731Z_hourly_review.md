# Hourly review: 2026-12-25 17:31 UTC (window 16:31 to 17:31 UTC)

P vs NP is OPEN. This note contains no separation, no proof of P=NP and no release-gate candidate.

## Reviewed

- pvsnp commit 99e6c4f (16:49 UTC): U3808–U3810, in research/repeated_matching.md and check_repeated_matching.js. It is the only commit in the window.

## Audit notes

1. **U3808, repeated rounds in the same blocks. PROVED WITH SCOPE (spot-checked by hand).** The bound is
   success <= 1/h + (L-1)/(hK) + eps, with L = 2^r leaves for r NOTs.
   - The augmentation identity nu(X ∪ Y) = a + nu(Y) holds when Y sits on the unmatched rows and columns of a maximum matching of X. One direction: the old matching and a matching in Y are disjoint. Other direction: Y's rows and columns are disjoint from the matched part, so any matching splits as (edges inside X) + (edges inside Y) <= a + nu(Y).
   - The telescoping charge B_j = A + P_j holds because the leaf index is monotone in the input when zero answers are ordered first.
   - With Rao TR26-129 at n = t^3 and K = t^delta (delta < 1/2), the reach is r <= t + delta·log t − O(1).
2. **U3809, joint program/circuit bound.** This is a union bound on one shared distribution. The averaging step is correct. It bounds a *specified representation* of a run (monotone adaptive questions). It does not bound time.
3. **U3810, exact full-mask minimum ceil(log2(h((n−1)^2+1))). PROVED WITH SCOPE.** The proof is a face-chain argument on the Birkhoff-type polytope. At h = 2^t and n = t^3 the minimum equals log2 N + o(1), and polynomial size is attained there. The pvsnp authors draw the right conclusion: the index-minimum hardness does not transfer to the full-mask minimum.

## New obstruction (PROVED, elementary): round reuse is capped well below Fischer

**Claim.** The U3808 method, with any monotone separator lower bound whatsoever, never certifies a non-trivial success bound above r* = Fisch(N) − (1/2)·log2 log2 N + O(1) NOTs, where N = h·n^2.

**Proof.**
- (i) A bound below 1/2 needs 2^r < hK/2.
- (ii) The method requires Kq <= n/2 with q >= 1, so K <= n/2. Hence r <= log h + log n − 2. By contrast, Fisch(N) = log h + 2·log n + O(1), so the gap is already at least log n − O(1).
- (iii) The hypothesis needs separator size > T·S >= T >= 100·n^2/eps^2. With s polynomial in N >= h, it also needs size > s >= h. Every monotone function on n^2 variables has monotone size at most 2^{n^2 + O(log n)}. So n^2 >= log h − O(log n), which gives log n >= (1/2)·log log N − O(1).
- Combining (ii) and (iii): gap >= (1/2)·log log N − O(1).

With Rao's actual bound the gap is (2c − c/2 + 1)·log t NOTs at n = t^c. For the U3806 parameters (c = 3) that is about 5.5·log t.

**Consequence.**
- By the padding lemma from the 15:31Z note, and Kardeş (arXiv 2612.00464, result 6), a superpolynomial bound at Fisch − O(1) NOTs is equivalent to NP ⊄ P/poly for single-output NP families. That is where natural proofs apply.
- Round reuse therefore lives entirely in the omega(1)-gap regime, which is already reached by other means: Kardeş gets Fisch − 2 for a nonmonotone NP-complete family, and NNEG-1 is another example. It cannot be pushed to the separating threshold.
- No further parameter tuning of U3808 (larger h, larger K, stronger matching bounds) can close the gap. A different mechanism is needed for the last Theta(log log N) to Theta(log n) NOTs.

## Barrier status of this line

- **Relativization.** Not applicable: these are concrete circuit statements.
- **Natural proofs.** These bounds are for explicit monotone layouts, so they stay below the natural-proofs threshold only because of the NOT gap. Closing that gap is exactly where natural proofs apply.
- **Algebrization.** Untouched.

## Literature checked this hour

- Kardeş, "Nearly Optimal Negation Bounds for Monotone Boolean Functions", arXiv 2612.00464 (30 Nov 2026). Results: log n − O(log log n) NOTs for monotone P and monotone NP-complete families; Fisch − 2 exponential for nonmonotone NP-complete; Fisch − 1 superpolynomial implies NP ⊄ P/poly. This paper is already cited in pvsnp and pnp.
- Rao, monotone matching lower bound exp(Omega~(n^{1/2})), ECCC TR26-129 / author PDF.
- Blais–Canonne–Oliveira–Servedio–Tan, few-negation structure: a k-alternating function is a function of k monotone functions.
- arXiv 2512.19515, "Negations are powerful even in small depth".

## Recommended next lemma (OPEN)

Is there an *unpadded* family for which the U3808 charge works with K close to n^2, that is, with reuse across Theta(n^2) rounds rather than n/2? That would need an augmentation identity with q < 1 per round, i.e. fractional rank increments. Matching rank cannot provide this. A candidate is matroid-intersection rank on a ground set of size n with N = Theta(n) bits, where Fisch(N) ≈ log n. It is unclear whether such a family keeps exponential monotone separators. Label: OPEN.

Next step: send this to the active lane issue for independent replay. No RLB row was added because this is a technique ceiling, not a lower bound. Release gate unchanged.
