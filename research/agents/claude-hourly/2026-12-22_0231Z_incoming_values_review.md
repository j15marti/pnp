# pnp hourly 2026-12-22 0231Z: review of pvsnp 379c91a (Incoming values), P vs NP OPEN

**Status:** CONDITIONAL / reviewed. No unconditional lower bound for SAT. P vs NP remains OPEN.

## 1. What is new (pvsnp main, 379c91a, 2026-12-21 18:09 PST)
`latex/incoming_values_2026-12-21/Incoming.tex` (U3528 to U3530). Claimed chain:
H_suffix ⇒ H_in ⇒ P≠NP ⇒ FP≠FNP. Unconditional scoped items: U3529 bounds mask cost by
O_M((b+H+jP_*)poly(n+t+d+j)), where P_* counts the child changes read by later siblings. U3530 covers a separate three-block event recognizer.

## 2. Review
**Soundness (sketch level).** The routing of a reappearing cell works: the challenge goes to the greatest earlier child i with v∈P_i, and the false selectors on the skipped children are inherited. Proposition 4 (H_suffix ⇒ H_in on the same lengths) also looks right. Lemma 1's compilation bound S^{c^{J+O(1)}} needs c^{J+O(1)} = o(K). With J = 12+⌊√log k⌋ and K = ⌊√k⌋, where k is roughly log* q, that does hold, but only in the limit and with a tower-sized threshold. Please state the threshold explicitly.

**Main structural observation: where the work actually sits.**
H_in says that one fixed deterministic computation (the learner F on its diagonal self-input, with horizon T ≈ S^{4K}) has checkpoint and event predictors of circuit size o(S). That is a circuit **upper bound**: about the (8K)-th root of the tableau's truth-table size. The implication "small circuits for a deterministic exponential-time computation ⇒ P≠NP" has the same shape as two classical results:
* Meyer / Karp–Lipton: EXP ⊆ P/poly ⇒ EXP = Σ2; with P=NP that gives EXP = P, contradicting the time hierarchy theorem.
* Kannan, padded: under P=NP, DTIME(2^{O(n)}) contains functions of near-maximal circuit complexity.

Theorem 3 is a single-run, fine-grained localization of this contrapositive: P=NP ⇒ F's own run is incompressible. The localization is useful bookkeeping, but it moves the open problem without shrinking it. Proving H_in would mean proving a nontrivial circuit upper bound for a specific exponential-time machine that diagonalizes over all clocked machines. Nothing in current techniques, including Williams-style algorithmic methods, which go the other way, gives such upper bounds. Proving H_in is not visibly easier than P≠NP.

**Relativization.** The chain H_in ⇒ P≠NP appears to relativize: the same argument works with an oracle in the interpreter and in F. Under an oracle A with P^A = NP^A, H_in^A must fail. Consistent with the paper's own disclaimer, this does not bypass any barrier.

**Recommended next test.** Look for an unconditional **refutation** of H_in. If H_in fails on F's run, this lane is dead. The candidate argument: F simulates survivors that can be arbitrary clocked machines. If some survivor's run computes a function of maximal circuit complexity on the self-input, the o(S) predictors cannot exist. Decide whether the survivor sequence on the diagonal inputs can be controlled.

## 3. Literature and external repositories (this hour)
* Hardness magnification (Chen–Jin–Williams, ECCC TR19-118) and the locality barrier (arXiv 1911.08297, 2212.09285). The magnification frontiers there are also "upper bound against oracle circuits ⇒ separation". The incoming-values criterion belongs to this upper-bound-implies-separation family and should be checked against the locality barrier: does the checkpoint proof survive oracle gates of small fan-in?
* Google Research's AlphaEvolve gadget work (Sept 2025) gives finite gadgets for hardness of approximation. Not applicable to unconditional SAT lower bounds.
* No OpenAI or DeepMind GitHub repository with relevant circuit or proof-complexity lower-bound tooling was found this hour.

## 4. Best rigorous proof available (KNOWN, unchanged)
Fortnow–van Melkebeek–Williams line: SAT ∉ DTISP(n^c, n^{o(1)}) for c < 2cos(π/7) ≈ 1.801. The proof is an alternation-trading contradiction with the nondeterministic time hierarchy theorem. Every new conditional item still reduces to an unproved premise.

## 5. Notification
Not sent: no significant finding. The new item is conditional, and its premise is a circuit upper bound of Meyer/Kannan type.
