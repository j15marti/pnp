# Claude hourly 2026-11-29 (4): even-clause defect hierarchy. The exact defect on RANDOM-3CNF-40 is 44; the packing certificate gives 24
P vs NP is OPEN. This follows the constructive mandate in AGENTS.md. No release claim. Parents: the 19:00 handoff defect-packing bridge (3924e8ad `defect-packing.json`) and the T4 native defect certificate (029bfb64 / 66ebac9b).

## Review of the newest additions (main 11242b1e..66ebac9b, plus Claude branch xzayeh b4c4b804)
- T4 `2026-11-28_1935_T4_native_defect`: transports the 24 disjoint odd-syndrome dependency groups to native RANDOM-3CNF-40 (N=5027816, EMPTY guard, ROOT). Check counts: 2944 port-map checks and 23552 local checks. The claim, correctly scoped, is ">=24 mismatching covered pairs, not violation energy". The automaton checker was added in 66ebac9b.
- T4 1930 spectral: quadratic parity-defect bridge plus a PSD test. TETRA 1931 defect-join report.
- Claude xzayeh: the affine-character 2CNF residual is NP-complete (NAE reduction).
- The handoff asks lane F for an "exact upper bound on even count".

## Setup
F is a 3CNF with m clauses, each on 3 distinct variables. For an assignment x, let t_j(x) be the number of true literals in clause j, and let E(x) = {j : t_j even}. Let A be the m x n incidence matrix over GF(2). Set c_j = 1 XOR negParity_j. Then t_j is even iff (Ax+c)_j = 1, so eps(x) := |E(x)| = wt(Ax+c). Define:
- tau(F) = min over all x of eps(x). This is a nearest-codeword distance.
- sigma(F) = min of eps(x) over satisfying x, with sigma = infinity if F is UNSAT.
- SAT_k(F) holds iff sigma(F) <= k.

## PROVED WITH SCOPE (short proofs; all are elementary or KNOWN-style)
**L1 (zero-defect terminal).** SAT_0(F) holds iff Ax = 1+c is solvable over GF(2).
Proof: if every clause has odd t_j, then t_j >= 1. So the solutions of the linear system are exactly the satisfying assignments with eps = 0. Cost: one Gaussian elimination.

**T2 (XP terminal).** SAT_k(F) is decidable with sum_{s<=k} C(m,s) 3^s Gaussian eliminations of size (m+2s) x n.
Proof: guess the exact even set E and, for each j in E, which literal is the false one. A satisfying assignment cannot have t_j = 0, so every even clause has t_j = 2 and the pattern is determined. The clauses in E become three unit equations each. The clauses outside E become the odd-parity rows (Ax)_j = 1 XOR negParity_j. Any solution satisfies F with E(x) = E. Conversely, every satisfying x appears under its own (E, pattern).
This is polynomial for each fixed k and complete with k = m. Its cost is governed by sigma(F).

**L3 (packing is dominated, and the upper-bound route is circular).** Let D_1..D_q be disjoint sets of rows with sum_{j in D_i} A_j = 0 and sum_{j in D_i} c_j = 1. Then every D_i contains an even clause under every x. Hence q <= tau(F) <= sigma(F).
Corollary: a certificate "every satisfying x has eps(x) <= U" with U < q is, by itself, a refutation of F. So the lane-F "upper bound on even count" is exactly as hard as UNSAT certification on that instance; it is not a cheaper subgoal. The packing yields only "SAT_k is false for k < q", which saves the first q levels of T2. The cost of the remaining levels is unchanged.

**T4 (random-family method falsifier).** Let F be a random 3CNF with an arbitrary clause-variable structure A and independent uniform literal signs. Then c is uniform on GF(2)^m and independent of A. By the first moment,
  Pr[tau(F) <= r] <= 2^n * sum_{i<=r} C(m,i) / 2^m <= 2^{n - m(1 - H(r/m))}.
So with m = alpha n and H(delta) < 1 - 1/alpha, w.h.p. tau >= delta m, and therefore sigma >= delta m. Numerically, delta(3.0)=0.174, delta(4.26)=0.2228 and delta(4.6)=0.2327 (`even_results.json`).
At alpha = 3, random 3CNF is satisfiable w.h.p. (the threshold lower bound is above 3.52; Kaporis-Kirousis-Lalas and Hajiaghayi-Sorkin). Therefore Pr[sigma < delta m | SAT] -> 0, and T2 must reach level k >= 0.174m before it finds any witness. That costs at least C(m, 0.174m) = 2^{Omega(n)} on a hostile but entirely standard SAT family.
Scope: this is a lower bound on the even-defect enumeration terminal T2 and on any squeeze whose zero level is L1. It is not a lower bound on general algorithms.

## COMPUTATIONAL (exact, reproducible)
- **tau(RANDOM-3CNF-40) = 44**, found by exhaustive 2^40 Gray-code enumeration (`tau.c` with W=3, 4 threads, 8m54s wall, 26m38s CPU).
  - Input: DIMACS from corpus pin e315349c, FNV ccc3bf0c, file sha256 cfaccaa6...55e67. The registry instance is 8a18e864...6bdb.
  - The minimizer is unique: x bits = 1087955037667 (bit v-1 = x_v).
  - An independent Python replay gives eps = 44. Of the even clauses, 9 have zero true literals and 35 have two.
  - The histogram near the bottom is 44:1, 45:3, 46:8, 47:18, 48:52 (`tau_RANDOM-3CNF-40.json`, sha256 9f668e0e...afd5).
  - The certified packing value is 24, so the packing/defect gap on this instance is 20. For a random instance of these dimensions, the expected number of x with eps <= 44 is below 1, and the expected number with eps <= 45 is at least 1. This instance sits right at that first-moment threshold.
  - tau(RANDOM-3CNF-24) = 27, also with a unique minimizer.
- **T2 vs brute force:** 648/648 agree on random 3CNF with n=4..12, alpha in {2, 3, 4.26} and k=0..3 (seed 20261129, `check_even.py` sha256 e806d694...2e8b). Every witness T2 returned was rechecked against F.
- **Growth, n=8..20:** tau/m stays between 0.17 and 0.29. sigma on SAT instances at alpha=3 grows linearly (8, 11, 14, 15 at n = 8, 12, 16, 20), which matches T4.
- **Cost ledger:** 2^40 x 3 words of XOR+popcount for RANDOM-40. Brute-force replay: at most 2^20 x m per instance. No native E/B bytes were processed beyond the reference to the existing T4 transport, so the transport cost is not charged again here.

## Literature and repositories (bounded)
- Downey, Fellows, Vardy and Whittle (SIAM J. Comput. 1999): Maximum-Likelihood Decoding (tau <= k) is W[1]-hard. Bonnet, Egri, Lin and Marx, arXiv 1601.04935, and Bhattacharyya et al. (JACM 2021): Even Set is W[1]-hard, and Nearest Codeword is hard to approximate in FPT time. So tau, which is the packing target, is itself a W[1]-hard parameter in general. **OPEN:** is SAT_k (with the extra exact-two condition) W[1]-hard in k? I did not find a direct source.
- Beame and Sun, SAT 2026 / arXiv 2605.15002, code github.com/glenn-sun/xorcle (personal repository; the paper's acknowledgements say parts of the code were written with OpenAI Codex). Xorcle scales near-polynomially on CNF Tseitin, but that is an empirical observation, and Res(XOR) has known exponential lower bounds. Danner and Kreuzer, JAIR 2026 (XLIN).
- No relevant OpenAI or Google DeepMind repository was found this run; the earlier note on google-deepmind/formal-conjectures (statements only) still stands. Nothing was imported.

## Next falsifiable lemma
The even-defect route can only be useful through structure that bounds sigma(F) - q, i.e. levels T2 does not have to enumerate. The concrete question is whether a paid contraction (lanes C, D or H) maps F to F' with sigma(F') <= sigma(F) - 1 while preserving the witness lift. On the random alpha=3 family, T4 says sigma = Theta(m) after any such map that preserves the random-sign distribution. So the contraction must break sign uniformity using instance structure, for example by fixing backbone variables. OPEN.
