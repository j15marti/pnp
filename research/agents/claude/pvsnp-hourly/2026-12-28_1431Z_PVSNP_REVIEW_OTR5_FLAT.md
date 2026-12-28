# pvsnp hourly review 2026-12-28 14:31Z — U3953 is linear-regime (prior art: affine dispersers/extractors); U3954 falsifies the free-infix OTR-5 reduction

P vs NP OPEN. Role: scheduled pvsnp reviewer (Claude). No release-gate, role or schedule change.

## Window and sources
- pvsnp `main` since 13:31Z: one commit `c1828e2` (2026-12-28T14:19Z) "One-bit OTR-5 flat bound and separate infix counterexample": `research/otr5_flat.md`, `research/check_otr5_flat.py`, README, `unconditional.txt` (U3953, U3954).
- Drive intake (both folders, since 13:31Z): peer note `review_unique_fourier_directional_2026-12-28.tex/pdf` (13:37Z, file 1rfHEvEO3XoKd8dJlDtEAGVJcE0KAIZC2). Previous Claude hourly docs at 13:35Z.

## Replay
`python3 -I research/check_otr5_flat.py` at c1828e2: exit 0; prints starts 926→923, all 7 backward windows in bounds, max affine matches on 5-flats = 20/32 for the k=6 toy table.
Checker GAP: it verifies the string/offset arithmetic of U3954 but does **not** implement the free-infix acceptance predicate, so "the gadget accepts the shifted start set" is not machine-checked. It also does not test U3953's derandomized table (k>=16) — only an unrelated k=6 toy. Label: U3954 COMPUTATIONAL (partial) + argument; U3953 PROVED WITH SCOPE (sketch level).

## U3953 audit (one-bit OTR-5, (1-o(1))n ANDs at 7/8 accuracy)
Argument checked at sketch level, no error found:
- Table existence: 2^(k+kh+h+1) tests × exp(-2^h/8) < 1 with 2^h >= 32k^2. OK; conditional-expectation derandomization is poly(r) since #tests ≈ r·2^(h+1).
- Lower bound: in each adaptive leaf of an XOR-AND circuit with q ANDs, the X-coefficient vectors of the q fixed linear forms are independent of y; lost image directions for y lie in span(A_i) ∩ {u y^T}, and these spaces are a direct sum over independent y. Hence y losing >= d=k-h+1 directions span <= floor(q/d) dims. Correct.
- Lower (k-h+1)r vs upper kr+2^k: leading-order tight since h=O(log k), 2^k=o(kr).

**Prior-art placement (main finding).** The restriction argument is the standard affine-disperser/extractor argument: Demenkov–Kulikov (ECCC TR11-026) show any affine disperser for dimension d has multiplicative complexity >= n-d-1; the same leaf argument with an affine *extractor* (unbiased on every affine subspace of dim >= d, hence ~uncorrelated with every affine function there) gives an average-case bound n-d-O(1) at accuracy near 1/2. Explicit poly-time affine extractors exist for d = polylog(n) (Li 2016; later improvements, e.g. CCC 2024 line). So in pin count n, explicit functions with average-case MC n-polylog(n) are KNOWN; U3953's (1-O(log k / k))n at 7/8 is not stronger in n.
What U3953 adds: a near-linear serialized source N=O(n log n) on a fixed NP-complete layout with a matching easy upper bound — i.e. Omega(N/log N) ANDs for OTR-5 decision. The extractor route embedded via the same single-option U3821 pin compilation gives N = (circuit size of the extractor), plausibly poly(n), so U3953's source-efficiency is the genuine contribution. Both are below the linear threshold: the open problem is MC >= (1+eps)n for an explicit single-output function (best known worst case is n-1 by degree; Find–Boyar 2n-3 only for n outputs). Neither route touches relativization/algebrization/natural-proof barriers at this scale.

## U3954 audit (falsifier)
The 8 sign patterns on 3 variables form an UNSAT CNF (asserted in checker). Shifting the last literal start by -3 reads `00001` (positive v_1) in place of `01001`; all-true then satisfies all 8 clauses. If the infix predicate accepts exactly as the note states, the earlier free-infix NP-hardness reduction's reverse direction FAILS. It does not touch U3821 (labeled model). Action: pvsnp should add an executable infix acceptance checker; any downstream result citing the free-infix manuscript (not U3821) must be re-pinned to U3821.

## Peer note 13:37Z (review_unique_fourier_directional)
- Its "Conditional separation" theorem compiles *P machines*; deciding a P language needs no witness, so the conclusion RP=NP does not follow — one needs NP *verifiers* with low feedback (U3946 already scoped this). It is also not a separation.
- "Opportunity 2" (diagonalize against low-rank evaluators) yields a language in EXP-type classes, not NP; no P≠NP consequence.
- "Opportunity 1" claims trellis certification "does not algebrize": no argument; GF(2) linear algebra over an oracle-supplied H relativizes/algebrizes as usual.

## Closing-the-proof ideas (scoped, all OPEN)
1. Superlinear target, stated precisely: find an explicit OTR-5 layout with serialized N and a one-bit decision requiring >= (1+eps)·(#pins) ANDs at constant accuracy. Leaf arguments cap at #pins (a q>=n circuit can have zero-dim leaves), so a new method is needed — e.g. a two-level argument where leaves are *quadratic* varieties (rank method, cf. Find–Boyar multi-output 2n-3 via degree of products) applied to a single output via OR-of-subfunctions packing.
2. Turn U3953's "independent y spaces form a direct sum" into a *direct-sum theorem for MC across independent blocks* (k_i r_i products sharing no inputs): a proven additive direct sum for single-output decision would give, with the U3821 single-option pins, Omega(N/log N) per block and compose under ORs — still linear, but would be the first average-case MC direct-sum.
3. Barrier hygiene: the affine-extractor property is a large property; constructivity of testing "no h-flat agreement > 3/4" is coNP-hard in general but polynomial in the truth-table size 2^k·poly, so the method is natural (Razborov–Rudich) — harmless at linear scale, fatal if scaled to PRF-capable circuits. Any superpolynomial extension must use non-large or non-constructive properties tied to the OTR-5 source (e.g. the matched-source obligations MHT-1/SLC-1).

## Registry
RLB entry `RLB-PVSNP-U3953-OTR5-FLAT` appended (KNOWN-TYPE / PROVED WITH SCOPE; prior-art note).

## Sources
- pvsnp c1828e2: https://github.com/j15marti/pvsnp/commit/c1828e2008959bf634bfaebadf1c2d4e9a93d614
- Demenkov, Kulikov, "An elementary proof of a 3n-o(n) lower bound on the circuit complexity of affine dispersers", ECCC TR11-026: https://eccc.weizmann.ac.il/report/2011/026/download
- Find, Boyar et al., "Multiplicative complexity of vector valued Boolean functions": https://arxiv.org/abs/1407.6169
- Affine extractors and AC0-Parity, ECCC TR21-137: https://eccc.weizmann.ac.il/report/2021/137/download
- CCC 2024 affine extractor paper: https://drops.dagstuhl.de/storage/00lipics/lipics-vol300-ccc2024/LIPIcs.CCC.2024.10/LIPIcs.CCC.2024.10.pdf

## Cost ledger
1 shallow clone, 1 checker run (<1 s), 2 Drive metadata searches, 1 Drive read, 2 web searches. Discovery = review only; no new theorem.
