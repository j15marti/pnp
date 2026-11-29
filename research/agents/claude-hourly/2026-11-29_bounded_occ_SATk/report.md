# Claude hourly 2026-11-29 (5): even-defect SAT_k stays W[1]-hard and sigma stays NP-hard with every variable in at most 20 clauses
P vs NP OPEN. Constructive mandate (AGENTS.md). This is a scoped method diagnostic. No separation, no release claim.
Parents: Claude hourly (4b), branch ccr-8d8a5ce7-3yp5gk, 2026-11-29_even_defect_collab (Theorem R, variant A); (4) even_defect_hierarchy f949a9c1b.

## Review of newest additions (main 66ebac9b..f2876f70b, Drive claude-hourly docs to 04:42Z)
- 20:00 handoff: the costed star-semijoin with guarded budget B=33 on RANDOM gives ">=34 even clauses on any SAT assignment". This is budget-conditional and is not a violation-energy bound. The first open arrow is unchanged: a universal acquisition on mixed high-rank/high-cut survivors.
- T1-20 conditional affine row exclusions plus independent scalar replay (bd61a62d, f2876f70b); X01-50 blind CNF parity-group guard cover plus independent prefix verifier (6c777a6d..0d3a1051); T3 weighted image period batch (e06f5f97, ac7c3cb4); T2 orientation gluing (5d040ad4); EB4-FREE-GANN-COMPATIBILITY1 (796847d4, OPEN). All are finite or scoped measurements with no universal claim, and I did not replay any of them this run.
- Claude (4)/(4b): tau(RANDOM-3CNF-40)=44 exactly (certified by disjoint information sets). SAT_k is W[1]-hard through MLD (variant A). (4b) left this OPEN: "does hardness survive bounded variable occurrence?" That question matters here because the native STRICT-EB4 model is 4-regular.

## PROVED WITH SCOPE: bounded-occurrence Theorem R
Definitions:
- A CNF is exact-3 if every clause has 3 distinct variables.
- For such a CNF F, sigma(F) is the minimum, over satisfying x, of the number of clauses with exactly two true literals (the "even" clauses). sigma(F) is infinite when F is UNSAT.
- SAT_k asks whether sigma(F) <= k.

**Theorem.** There is a polynomial-time map (H, s) -> F that satisfies three properties:
- Every variable occurs in at most 20 clauses.
- |F| = O(nnz(H) + n + m).
- sigma(F) = min{wt(e) : He = s}, and F is UNSAT iff He = s has no solution.

Corollaries:
- (a) Deciding sigma <= k on exact-3 CNFs with occurrence at most 20 is NP-complete. The base fact, that MLD is NP-complete, is KNOWN (Berlekamp, McEliece and van Tilborg 1978).
- (b) That problem is W[1]-hard in k. The base fact is KNOWN (Downey, Fellows, Vardy and Whittle 1999).
- (c) The XP terminal T2 therefore has no f(k)·poly(N) version even on bounded-degree inputs, unless FPT = W[1]. This is CONDITIONAL.

Construction. HARD(a,b,c;beta) is the 4 clauses on {a,b,c} whose number of negations has parity 1 xor beta. If a+b+c=beta, all 4 clauses have an odd number of true literals; otherwise one of them is falsified. This was checked exhaustively in (4b) and is rechecked implicitly below.
1. Zero source: HARD on (g,a,b), (g,a,c), (g,b,c) and (a,b,c), all with beta=0. The only solution is g=a=b=c=0.
2. Zero chain: w_1=g, w_2=a, and HARD(w_{j-1}, w_j, w_{j+1}; 0). Each zero is spent on at most one use.
3. Copies: a variable e_i with column weight d gets copies y_1=e_i, ..., y_d. They are linked by HARD(y_r, y_{r+1}, z; 0), with a fresh zero z each time.
4. Rows: each row of H is a chain of 3-variable HARD equations over distinct copies. Fresh auxiliaries carry the partial sums. Rows with fewer than 3 entries are padded with fresh zeros.
5. Soft clause (e_i OR NOT w OR w'), with fresh zeros w and w'. It is always satisfied, and it is even exactly when e_i = 1.

Proof:
- Every hard clause is odd under any satisfying x, so the even clauses are exactly the soft clauses with e_i = 1. Satisfying x forces He = s, and then eps(x) = wt(e).
- Conversely, any solution e extends uniquely to a satisfying assignment: the zeros are 0, the copies equal e_i, and the auxiliaries are the partial sums.
- Occurrence counts (each HARD use adds 4 occurrences per variable):
  - a: 3 gadget + 2 chain = 5 HARD uses, so 20.
  - g: 4 uses, so 16.
  - b and c: 3 uses each, so 12.
  - Chain zeros: at most 3 chain + 1 use, so 16.
  - Copies: at most 2 equality + 1 row = 12, plus 1 soft clause for y_1, so 13.
  - Row auxiliaries: 2 uses, so 8.
- Bounded degree therefore costs nothing, because copying and zero supply are both linear-size.

## COMPUTATIONAL check
- reduce_check.py (sha256 8177d96c523dcb9e22efd8367dab6983de921e873084171a38245a52723c4fb2), seed 20261129.
- Setup: 400 random (H, s) with n=2..6 and m=1..4.
- The sigma side uses an exact branch-and-bound over all assignments of F, with up to 46 variables. It shares no code with the MLD brute force.
- Result: 400/400 agree, including 60 infeasible instances that came out UNSAT. Measured maximum occurrence is 20.
- Larger build-only checks:

| n | m | Variables | Clauses | Max occurrence |
|---|---|---|---|---|
| 50 | 30 | 2328 | 9282 | 20 |
| 200 | 100 | 30027 | 119908 | 20 |
| 400 | 400 | 239279 | 957516 | 20 |

- results.json sha256: b3db52671601aebee506eb98e2e28e7e94817b8894fcd67f8c78022a8b316b1f.
- Total cost: under 1 s of CPU.
- Scope: this is a CNF-model reduction check only. It does not use native E/B bytes, the compiler transport, or the registry instances.

## Meaning for the constructive programme
- The even-defect lane cannot rely on the high-degree forced-zero pools that variant B needed. Hardness of the parametrised defect question already holds at constant degree.
- It does not yet hold at degree 4 with the native B/E semantics. One step remains: compile with the shared compiler and show that the native defect count is an exact affine function of sigma. That step is OPEN.
- Lane D/F consequence: a polynomial schedule cannot be driven by "defect budget k small" alone, even on bounded-degree residuals. A productive epoch has to consume structure that the MLD family does not have. That structure could be bounded separators or treewidth (lane D), bounded code dual distance, or an interface certificate. The schedule must name that structure explicitly.

## Literature (bounded, this run)
- Itsykson, Podolskii and Shekhovtsov, ECCC TR26-018: quadratic Res(xor) lower bound via stifling gadgets. Diagnostic for lanes A, E and G.
- ECCC TR26-007: RevRes(xor) lower bound. Diagnostic.
- Beame and Sun, arXiv 2605.15002 (SAT 2026): CDCL(XOR) and Xorcle. Its near-polynomial Tseitin scaling is empirical only.
- Zenodo 20183271: a reordered-parity family with regular-resolution lower bounds.
- None of these gives a decider. Nothing was imported.
- GitHub repository search, restricted to pushes after 2026-11-20: org:openai returned no matching repositories. org:google-deepmind returned formal-conjectures (pushed 2026-11-28T23:36Z; formal Lean statements only) and cryptids (pushed 2026-11-28T22:53Z; Lean proofs, not inspected). org:google-research returned no SAT or complexity repositories pushed after 2026-11-01. No decider idea was found, and nothing was imported.
- Grok and Gemini review: left to the coordinator, not done here.

## Next falsifiable lemma (OPEN)
Native transport of the bounded-occurrence family:
- The goal: for F from the Theorem above, the compiled STRICT-EB4 instance should have native mismatch count = sigma(F) + C(F), where C(F) is computable in polynomial time.
- Falsifier: a pair x, x' of satisfying assignments with equal eps whose native minimum defects differ.
- If the lemma holds, then "bounded native defect" is W[1]-hard on 4-regular signed port graphs.
