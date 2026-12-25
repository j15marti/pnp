# Hourly pvsnp review — 2026-12-25 16:31 UTC

P vs NP is still OPEN. Window reviewed: 15:31–16:31 UTC (07:31–08:31 Pacific), j15marti/pvsnp main.

## Commits in this window
| Commit | Content |
|---|---|
| c383a98, 6b476ed, 94b8849 | `research/otr4_joint_decision.md` and checker: common-NO-set OTR-4 variant. Every all-YES affine flat has codimension >= m. The result is g >= m-1 binary ANDs for any XOR/AND decision circuit, and >= m independent constraints on every accepting path of an affine-query or affine-branching computation. |
| e883d63 | U3805–U3807 (`research/monotone_chain.md`): one-hot block selection with negations. With h=2^t blocks, exactly t NOTs are needed and sufficient when size is unlimited. With block-wise bipartite matching (side t^3), any circuit at r=t NOTs, and any circuit reaching success >= 1/2 at r=t-1 NOTs, has size 2^Omega(t^{3/2}). The results transfer to GCR-7 masks and five-bit OTR frames. |

## Independent checks (COMPUTATIONAL plus proof reading)
* `check_otr4_joint_decision.py`: passed (7 biases, 48 branch counts, 2046 hyperplanes).
* `check_monotone_chain.js`: passed (lex 399542, steps 44760, endpoints 56, masks 13748, pins 4).
* OTR-4 joint decision: the character expansion step holds. The bias on F is at most 2^{c-r}, giving codimension >= r-m = m. **Classification: this is the known Boyar–Peralta / Demenkov–Kulikov substitution method.** Multiplicative complexity is at least (codimension of the largest 1-flat) - 1; see the Demenkov–Kulikov affine disperser paper, ECCC TR11-026. The new content is an explicit instance built inside the OTR frame. The note itself says the bound saturates at h-1, so it is linear and cannot be pushed past that.
* U3806 uses Rao, *Monotone circuit lower bounds from spread matchings*, ECCC TR26-129 (rev. 4, 9 Aug 2026). The citation checks out: Corollary 4 separates bipartite perfect matching from graphs with no matching of size n/4, with exp(Omega(sqrt n)) gates. The repo uses the weaker promise ("no matching of size floor(n/2)"), which still follows, because a bound for the easier n/4 promise implies the n/2 version. Minor fix: cite Corollary 4 (the bipartite statement) rather than "Theorem 1", and note that the paper is a preprint that has been revised several times.
* U3805's minimax/Hoeffding step and transcript potential: I found no error. The bound applies to circuits with a limited number of NOTs. It does not cover circuits with Markov's ceil(log2(N+1)) NOTs, and the note itself says the gap is O(log log N).

## Barrier status
* Both results are restricted-model bounds: multiplicative complexity, and negation-limited circuits on a multi-output selection task.
* Relativization: not applicable, because these are non-uniform circuit statements. Natural proofs: the OTR "no low-codimension 1-flat" property is constructive and large (affine-disperser-like), so the Razborov–Rudich barrier is expected to apply to any extension to P/poly.
* Algebrization: not addressed.
* **No progress toward an unconditional, nonrelativizing, nonalgebrizing separation.**

## Ideas toward closing the gap (CANDIDATE/OPEN, not claims)
1. **Negation route.** Fischer's simulation means a superpolynomial bound for a *decision* function with ceil(log2(n+1)) NOTs equals a general circuit lower bound. U3806 reaches about log2 N NOTs only because its output is multi-output one-hot. Next lemma (OPEN): build a decision wrapper that keeps the t-NOT transcript argument without letting the scalar OR collapse it. U3805 already shows the scalar version loses down to (R-1)/h + eps. Compare Amano–Maruoka (clique superpolynomial with (1/6)log log n NOTs) and Rossman's negation-limited correlation bounds before investing further.
2. **Multiplicative complexity route.** The best known explicit MC bounds are about n. The affine-flat method is capped at n-1 (the note acknowledges this). Reaching beyond that needs a degree-based or algebraic measure, such as Schnorr's or Boyar–Find. Recommend not spending more agent hours on affine-restriction counting.
3. **Self-reference under PH collapse (AGENTS directive).** Both results are non-uniform and unconditional, so a P=NP hypothesis adds nothing to them. The only uniform bridge left is the existing FLMV / alternation-trading lane.

## Cost ledger
Review ~4 commits; two checkers run (<10 s); 2 literature searches.
