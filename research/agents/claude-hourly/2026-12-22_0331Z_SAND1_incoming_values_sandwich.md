# pnp hourly 2026-12-22 0331Z — SAND-1: H_in is sandwiched between a tableau-circuit upper bound and an E ⊄ P/poly-type lower bound

**Status:** PROVED WITH SCOPE (proof sketch, independent review pending). This is a diagnostic about a hypothesis. It is not a new SAT lower bound. **P vs NP OPEN.**
**Input reviewed:** pvsnp `379c91a` (2026-12-21 18:09 PST), `latex/incoming_values_2026-12-21/Incoming.tex`, the H_in definition on p. 4 and Theorem 3. There were no newer commits in pvsnp or pnp main at 03:31 UTC. The last pnp main commit was `db3b11dc` (Flood-complex residual collapse), another instance of the GANN residual-collapse template. It contains nothing new mathematically.
**Follows up:** the 0231Z hourly report, whose open item was "try to refute H_in unconditionally".

## Setting (from Incoming.tex)
F is the fixed learner. z_n is its diagonal self-input, with q=⌊log n⌋, r=1 and a=⌈n^{9/10}⌉. The parameters are S = s_1 = 2^{wq} with w ≤ a+1, R = 2^{⌈4Kq(a+1)/J⌉} and T = R^J. So T ≈ S^{4K}, where K = ⌊√k⌋ → ∞ (a tower-inverse of q). Let d = Θ(log T) be the width of the time and position fields, so S = 2^{Θ(d/K)}.

H_in asks for the following. A tree partitions [0,A). Each node I gets a circuit of size h_I that predicts its boundary controls and heads, the membership bits for P_i, and the symbols on Q_i. The constraints are V_i ⊆ P_i ⊆ V and P_i ∩ ∪_{k<i} P_k ⊆ Q_i ⊆ P_i. Terminal circuits predict per-step control, heads and writes. The requirement is max_I (h_I + d·e_I) = o(S) infinitely often.

Let Tab_n(τ, tape, v, field) be the row-model tableau of F's run on z_n. Each input is O(d) bits, and the output is a cell symbol, head bit or control bit at time τ < A.

## SAND-1(a): small tableau circuits imply H_in
**Claim.** Suppose Tab_n has a circuit of size s_n with s_n + poly(d) = o(S) on an infinite set of n. Then H_in holds on that set with e_I = 0.

**Proof sketch.** Take any legal tree, for example the leftmost-subtree tree from Proposition 4. At a node I, V and V_0 are intervals, because heads move at unit speed. Hardwire their endpoints in O(d) bits. Set P_0 = V_0 and P_i = Q_i = V for i > 0. All constraints hold: V_i ⊆ V, and Q_i = P_i. The membership bits are interval comparisons costing O(d) gates. Boundary controls and heads, and symbols at (t_i, v), come from one copy of the tableau circuit plus affine index arithmetic in poly(d): t_i = l + i·|C|. Terminal records come from constantly many copies of the tableau circuit plus the transition function. So h_I = O(s_n) + poly(d), with no corrections. ∎

**Remark.** The freedom to omit cells (the new feature in Incoming.tex) is unnecessary in this regime: the trivial choice Q_i = V already works. Omission only saves cost when a decoder stores values explicitly (dictionary-dominated cost).

## SAND-1(b): refuting H_in requires a superpolynomial circuit lower bound for E
By (a), ¬H_in implies: for all sufficiently large n, every tableau circuit has size ≥ S/poly(d) = 2^{Ω(d/K)}.

Let L_tab be the language of pairs (n in binary, an index into Tab_n) whose tableau bit is 1. On inputs of length ℓ = Θ(d), L_tab is computed by building z_n and running F for A < T = 2^{O(ℓ)} steps. That is polynomial in T, so **L_tab ∈ E = DTIME(2^{O(ℓ)})**. Then ¬H_in gives L_tab ∉ SIZE(2^{ℓ/(c·K(ℓ))}) for infinitely many ℓ. Since K(ℓ) grows like a tower-inverse, 2^{ℓ/(cK)} is superpolynomial. In particular:

  **¬H_in ⇒ E ⊄ P/poly** (and hence, by Babai–Fortnow–Nisan–Wigderson, BPP ⊆ io-SUBEXP).

The best known unconditional circuit lower bound for a function in E is about 3.1·ℓ (Li–Yang, STOC 2022). An unconditional refutation of H_in would therefore be a major new circuit lower bound, far beyond current techniques.

## Consequence for the lane
  tableau circuits of size o(S)/poly(d) i.o.  ⇒  H_in  ⇒  P ≠ NP (Theorem 3);
  ¬H_in  ⇒  E ⊄ P/poly.

- **Both directions are open.** H_in can be neither proved nor refuted without a result at least as hard as a major open problem: P≠NP in one direction, E ⊄ P/poly in the other. That makes H_in a genuine sandwiched hypothesis, not a disguised tautology or a falsehood. The 0231Z suspicion that H_in is "easily refutable via survivors with maximal circuit complexity" does not lead to an unconditional refutation. Such a refutation would itself prove E ⊄ P/poly.
- **Consistency check.** Under P=NP, Theorem 3 forces ¬H_in, and hence E ⊄ P/poly. This agrees with Kannan: P=NP ⇒ Σ2E = E ⇒ E needs circuits of size 2^ℓ/ℓ. No contradiction, and no new information.
- **Relativization.** Every step of (a) and (b) relativizes. By Kannan, the chain "small circuits for a fixed EXP run ⇒ P≠NP" is the contrapositive of a relativizing collapse. A proof of H_in must therefore use non-relativizing properties of F's specific run, which matches the paper's own disclaimer (p. 9).
- **H_in is strictly local.** H_in allows independent non-uniform circuits per node, roughly R^{J-2} of them, and does not assemble them into one tableau circuit. So H_in may hold even if Tab_n has no o(S) circuit. Any proof attempt should exploit this locality. A global tableau bound would amount to EXP-in-P/poly behaviour of one run.

## Literature and repositories (this hour)
- A web search for December 2026 SAT time-space results found nothing new. The best known bound is still Williams' 2cos(π/7) DTISP bound, which is optimal for alternation-trading proofs (Buss–Williams, arXiv 1001.0746).
- No relevant OpenAI or Google DeepMind GitHub repositories turned up. Community Lean libraries (SamuelSchlesinger/complexitylib; arXiv 2601.15571) formalize known AC0 and gate-elimination bounds and do not bear on this question.

## Best rigorous proof (unchanged, KNOWN)
SAT ∉ DTISP(n^c, n^{o(1)}) for every c < 2cos(π/7) ≈ 1.801 (Williams 2007/2010; Fortnow–Lipton–van Melkebeek–Viglas alternation trading). No unconditional superlinear deterministic time lower bound for SAT in general models is known.

## Registry
Diagnostic row RLB-SAND1-INCOMING-SANDWICH added to research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md (conditional/diagnostic, no new unconditional bound).

## Next lemma
Find a property of the specific learner run, such as the survivor's simulation structure or the halting slack of Lemma 6, that yields node-local o(S) records without a global tableau circuit. Alternatively, show that node-local records for every node can be assembled with poly(d) overhead. That would make H_in equivalent to a global tableau bound, collapsing the sandwich to "E-run in SIZE(o(S)) ⇒ P≠NP", which is Kannan-type and relativizing.
