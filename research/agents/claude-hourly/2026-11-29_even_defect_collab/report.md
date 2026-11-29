# Collaborator report 2026-11-29: tau(RANDOM-3CNF-40)=44 certified in 5 s; SAT_k is W[1]-hard
P vs NP is OPEN. This is a scoped method diagnostic, not a release claim.
- Parent: ../2026-11-29_even_defect_hierarchy (commit f949a9c1b).
- Authors: written by a collaborator subagent; the parent session verified the parts listed under "Verification by parent session".
- Input: RANDOM-3CNF-40, CNF form only, sha256 cfaccaa692ef736e2b5eaadde2eda83ca7351e30cf066237fbe5c63eedb55e67, n=40, m=184. No native E/B transport.

## 1. Independent replay
**1a (COMPUTATIONAL).** `replay_eps.py` evaluates x = 1087955037667 (bit v-1 = x_v) and gets eps = 44.
- Clauses with 0/1/2/3 true literals: 9 / 104 / 35 / 36.
- The value was computed directly and also as wt(Ax+c).
- This x does not satisfy F.

**1b. Lemma C, disjoint information-set covering (PROVED WITH SCOPE).**
Hypothesis: I_1..I_T are pairwise disjoint row sets, each of size n, and each submatrix A_{I_t} is invertible over GF(2).
Claim: every x with eps(x) <= R satisfies x = A_{I_t}^{-1}(y + c_{I_t}) for some t and some y with wt(y) <= floor(R/T).
Proof:
1. Let e = Ax + c. Then wt(e) <= R.
2. The weights of e on the T disjoint blocks sum to at most R, so some block I_t carries weight at most floor(R/T).
3. Since A_{I_t} is invertible, y = e_{I_t} determines x.

**Computation (COMPUTATIONAL).**
- A greedy search found T = 4 disjoint full-rank sets.
- Run R=43, W=10: 4,884,984,528 nodes, no hit. So tau >= 44, and with 1a, **tau = 44**. Time: 4.9 s wall.
- Run R=47, W=11: lists every x with eps <= 47.
  - The low histogram is 44:1, 45:3, 46:8, 47:18, matching the 2^40 run.
  - The eps=45 points are 1087955029475, 833023103431 and 833023103943.
- Small-case check: 34/34 agree with brute force.
- Scope: this is an exact instance-specific computation, not a short certificate. The method is exponential in general, because R/T = Theta(n) on random families.

**1c. First moment (exact rationals).** E#{x : eps <= r} for r = 43, 44, 45, 46 is 0.124, 0.4035, 1.272 and 3.90. So E(44) < 1 <= E(45).

## 2. SAT_k is W[1]-hard (PROVED WITH SCOPE; the base fact is KNOWN)
**Base problem (KNOWN).** MLD (syndrome decoding): is there e with He = s and wt(e) <= k? It is W[1]-hard (Downey, Fellows, Vardy and Whittle, SIAM J. Comput. 1999).

**Theorem R (variant A).** Any (H, s) maps in polynomial time to an exact-3 CNF F_A with sigma(F_A) = min{wt(e) : He = s}. F_A is UNSAT exactly when He = s is infeasible.
Construction:
1. **Hard equation** x_a + x_b + x_c = beta: the 4 clauses on that triple whose negation parity is 1 xor beta.
   - If the equation holds, all 4 clauses have an odd number of true literals.
   - If it fails, one of the 4 clauses has no true literal, so F is falsified.
2. **Forced zeros:** the hard equations g+a+b = g+a+c = g+b+c = a+b+c = 0. Their only solution is g = a = b = c = 0.
3. **Rows of H:** each row becomes a chain of hard 3-variable equations using fresh auxiliary variables. Short rows are padded with g and a.
4. **Soft unit** for each e_i: the clause (e_i OR NOT g OR a). Since g = a = 0 it has e_i + 1 true literals. So it is always satisfied, and it is even exactly when e_i = 1.

Proof: a satisfying x satisfies every hard equation, so He = s and eps(x) = wt(e). Conversely, any e with He = s extends to a satisfying x with the same eps.
Corollary (CONDITIONAL on FPT != W[1]): the XP terminal T2 has no f(k)·poly(N) version.

**Variant B (distinct variable triples; depends on k).**
- A forced-zero pool z_1..z_M carries an all-negated clause on every triple of pool variables.
- Hard constraints are replicated k+1 times, so any violation makes at least k+1 clauses even.
- Result: SAT_k(F_B(k)) holds iff MLD(H, s, k) holds.
- Checked by brute force for k in {1, 2} only. The parent session did not verify this variant.

**Brute-force checks (COMPUTATIONAL; `sigma_bf.c`, `reduce_mld.py`).**
- Variant A: sigma equals the MLD minimum on 300/300 instances, up to 22 variables. All 62 infeasible instances came out UNSAT.
- Variant B: 282/282 agree.

**Interpretation.** SAT_k is Min-3-Lin(GF(2)) with the all-false point forbidden at each soft equation. This matches the known dichotomy: Min-3-Lin(F2) is W[1]-hard and Min-2-Lin is FPT (Crowston et al., arXiv 1110.5915; Dabrowski, Jonsson, Ordyniak, Osipov and Wahlström, arXiv 2208.02732). Novelty is unverified; the result is likely folklore-level.

## Verification by parent session
- Rank and disjointness of the 4 sets: rechecked with independent Python (40, 40, 40, 40; disjoint).
- Recompiled `isd_lb.c` from source:
  - R=43: 0 hits in 4.9 s.
  - R=44: exactly one hit, the minimizer 1087955037667. This matches the parent's 2^40 result.
- Hard-equation gadget: verified exhaustively for beta in {0, 1}.
- Forced-zero step and soft-unit step: checked by hand.

## Cost ledger
| Item | Cost |
|---|---|
| Lower bound R=43 | 4.88e9 nodes |
| Full list R=47 | 1.41e10 nodes |
| Reduction checks | 582 exact sigma computations, about 5.5 min |
| Parent replay | about 15 s |

## OPEN
- Is SAT_k in W[1]?
- Does the hardness survive bounded variable occurrence? Variant B uses high-degree z variables.
- Can per-block minimum weights from the packing shrink W enough to give polynomially many nodes on an unbounded family?
