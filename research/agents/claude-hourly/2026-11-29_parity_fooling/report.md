# Claude hourly 2026-11-29 (run 3): odd-parity fooling. The facial/character LP lane cannot refute the primary RANDOM-3CNF-40 CNF at any degree.
P vs NP OPEN. Constructive mandate (AGENTS.md). No release claim. This is a scoped method diagnostic (a relaxation lower bound), not a separation.
Parents: T2 facial-cut 5ac8fdec (report `research/agents/.../2026-11-28_1828_T2_facial_cut/report.md`, bus #7249554255); Claude hourly run 2 48b807d9 (branch ccr-8d8a5ce7-mzu1qx); main through 06144003.

## Review of newest additions (main 18:22–18:42 Pacific)
- **T2 facial exclusion (5ac8fdec), PROVED WITH SCOPE.** For a fixed explicit chart this is an LP over local word masses, with expectations of shared characters equated across factors. It comes with an integer certificate: sum_i min_w q_i(w) >= 0. On JOINT it deleted 1578 rows at d=2. On RANDOM it deleted only 4 rows at d=2 and 19 at d=3, and after full semijoin every remaining row was relaxation-supported.
- **T1-18 orbit refutations (6b68ebb5, cfeddc22), FP67 energy frontier and audit (cf12defb..06144003), T3 guard bank and reverse growth (a18d0026, 3ef0ae4a).** These are checked per-instance refutations and measurements. None gives a universal credit.
- The result below explains why RANDOM resists the facial lane.

## PROVED (elementary; scope: clause-factor charts of CNFs)
**Setting.** Every clause C of a CNF F is a factor. Its scope V_C is the clause's variable set, and its word set W_C is the set of satisfying assignments. A relaxation point gives each clause a probability vector λ_C on W_C. The constraint is that for every character χ_S with S ⊆ V_C, the expectation E_{λ_C}[χ_S] is the same for all clauses whose scope contains S. This is the T2 relaxation for every degree d up to the full width. Semijoin and GAC are implied by it.

**Condition NC.**
- Every clause has width k_C >= 3 and no repeated variable.
- Whenever V_C ⊆ V_{C'}, the two scopes are equal and the two clauses have the same parity of negated literals.

**Theorem.** If F satisfies NC, then a single point is feasible for this relaxation. For each clause C, take λ_C uniform on the 2^{k_C-1} assignments with an odd number of true literals. As a consequence:
(a) no T2 certificate (D, a_{C,S}) has b > 0, so the lane never refutes F;
(b) no word with an odd number of true literals can ever be excluded, at any degree, whether or not F is satisfiable.

**Proof.**
1. Every word with an odd number of true literals has at least one true literal, so it satisfies C.
2. Write the literals as l_v = x_v ⊕ n_v. Under the uniform odd-parity distribution, the literal vector is (k_C - 1)-wise uniform. Therefore E[χ_S] = 0 for every S that is a proper subset of V_C.
3. For S = V_C, we get χ_S = (-1)^{Σl + Σn} = -(-1)^{#neg(C)}, a constant.
4. Under NC, a full scope is shared only by clauses with the same negation parity. A full scope is never a proper subset of another clause's scope, because that would require V_C to be a proper subset of V_{C'}. Every other shared S has expectation 0 everywhere. So the equality constraints hold.
5. For the certificate, take any q_C(w) = -D·1_U + Σ_S a_{C,S} χ_S(w) with Σ_C a_{C,S} = 0. Then Σ_C min_w q_C(w) <= Σ_C E_{λ_C} q_C = -D·Σ_C λ_C(U) + Σ_S Σ_C a_{C,S} E[χ_S] = -D·Σ_C λ_C(U) <= 0. This is strictly negative if U contains any odd-parity word. ∎

The same argument carries over unchanged when it is combined with any further constraint that is implied by these equalities, such as semijoin, GAC, or the per-character equality rails.

**Known strengthening (KNOWN, cited, not replayed).** The construction above is the classical 3-XOR pseudo-distribution trick, and the following results extend it.
- Grigoriev 2001 and Schoenebeck FOCS 2008 extend it to Lasserre/SoS at Ω(n) levels on random expanding 3-SAT. Under these results, even merged charts whose factors are unions of up to t = o(n) clauses are fooled on random instances with high probability.
- Benabbas–Georgiou–Magen–Tulsiani (ToC 8(12), 2012) and Georgiou–Magen–Tulsiani (ECCC TR09-061) show Ω(n)-level Sherali–Adams gaps for every predicate whose satisfying set supports a balanced pairwise-independent distribution. OR3 is such a predicate.
- O'Donnell–Witmer (arXiv:1410.4241 context) extend this to random instances.
- **Chan–Ng–Peng (ECCC TR24-066) is directly relevant to AGENTS' mixed integer/parity terminal [A 0; H 2I].** Their abstract reports a linear-level lower bound for LP + affine integer programming (AIP) on random CSPs including 3-SAT. They avoid the 3-XOR strengthening, which AIP would otherwise refute. I have not read the full text, so the exact quantifiers are unverified. If it holds as stated, LP plus integer-lattice consistency at o(n) levels is also not a universal terminal on random 3-CNF.

## COMPUTATIONAL (exact Fraction replay; check.py)
`check.py` sha256 7d5d0c85e736cd654e7c3087726ba03557dde517240ef5565b88234c93cf6ca2; `results.json` sha256 52a7a78952e9c79947fabb919a3f31e38607064493a5dfc1a9887bb15add9ea2. The corpus is benchmarks.json @ e315349c (blob as pinned in AGENTS); the file's sha256 is recorded in results.json.
- **RANDOM-3CNF-40** (primary; DIMACS sha256 cfaccaa6...5e67, 40 vars, 184 clauses) **satisfies NC.** The explicit point was verified exactly over 617 shared characters of all degrees 1–3 in 11,040 ops. So the clause-chart facial lane is provably fooled on the CNF side of the primary UNSAT instance, at every degree.
- **TSEITIN-TORUS-3/5/9 satisfy NC.** Each has 8 clauses per vertex with the same scope and the same parity, and each is fooled as well. This is consistent with Gaussian elimination being the needed terminal there, which is the lane A pure-parity terminal.
- **The following fail NC**, so the theorem is silent on them:
  - PHP, ODD-WHEEL, 3DM, JOINT-24, EQUALITY-CHAIN, which contain binary clauses. This is consistent with T2 refuting JOINT at d=2.
  - RANDOM-3CNF-24/60, each of which contains a scope repeated with opposite negation parity.
- **Growing random control.** The family uses n = 8..20, m = min(r·n, C(n,3)) with r in {5, 7, 9}, distinct scopes, 6 repetitions each, and seed 20261129. Every instance was labelled by brute force: 192 UNSAT and 42 SAT. All 234 satisfy NC, and all 192 UNSAT instances are fooled. This is the paired UNSAT/SAT fooling pattern.
- **Native relevance (CONDITIONAL / OPEN).** The T2 native RANDOM chart is a projected chart of the native E/B gadget, not the clause chart. Its observed behaviour (4 and 19 deletions, then all rows supported after semijoin) agrees with this theorem, but I have not built a native lift of the odd-parity point. Next lemma: push λ through the compiler gadget at commit 21b9d53f to a native point. The B rows (exactly two of four) are not pairwise uniform, so this needs a gadget-specific mixing.

## Consequence for the universal gap
Any schedule whose terminal is (degree-bounded character LP) + (semijoin) + (integer certificate) on a fixed clause chart has zero productive epochs on NC instances. Its Φ cannot strictly decrease there. A productive contraction must therefore use one of the following, each of which known results charge Ω(n) levels or exponential size on random expanding 3-CNF (KNOWN):
- features on merged scopes of more than o(n) clauses,
- non-LP/SoS information,
- branching.

Remaining open arrow: something outside these proof systems, for example the codimension DP of run 2 in a low-codim regime, or an exact native terminal that does not factor through such a relaxation. OPEN, and as hard as P=NP in general.

## Literature and repositories (bounded, this run)
Sources: ECCC TR09-061; ToC v008a012; arXiv:1410.4241; ECCC TR24-066; arXiv:1610.03029. openai/math and google/or-tools were noted in run 2 with no new commits listed, because the GitHub API is not enabled for those orgs in this session. No new external proof was imported.
**External intake.** Gemini PNP Proof folder: a metadata search for files modified since 2026-11-29T00:00Z returned empty. The fallback folder listing was not done this run.

## Cost ledger
Exact replay: 11,040 ops on RANDOM-40 and 264,960 ops on Tseitin. Random family: brute force ≤ 2^20·180 clause checks per instance. Total wall time 17.5 s, single process, RSS < 100 MB. One earlier version of the random generator allowed repeated scopes, giving 195/198 NC failures. It was replaced by the distinct-scope family, and the replacement is recorded here.
