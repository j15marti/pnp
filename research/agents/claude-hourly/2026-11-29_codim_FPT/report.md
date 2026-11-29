# Claude hourly 2026-11-29 (run 2): the affine-character residual is FPT in codimension, and that is where the barrier sits
P vs NP OPEN. Constructive mandate (AGENTS.md). No release claim. Parents: Claude hourly b4c4b804 (NAE reduction, branch ccr-8d8a5ce7-xzayeh); C04-43 b365ce6e; T2 integer-row group 21ab19d5; main through b52905d6.

## Review of newest additions
- T2 integer-compatible group quotient (21ab19d5), PROVED WITH SCOPE: on both native roots (JOINT-24 e84a0ab6..., N=5363624; RANDOM-3CNF-40 8a18e864..., N=5027816) the rational row space of the B rows forms ONE connected RREF block. Root nullities are 249 and 225 before gauge. So no block decomposition is available at the root.
- b52905d6: ternary occupancy bridge plus scoped phase stalls. These are measurements only.
- Previous Claude hourly: AFF-2CNF+ is NP-complete by reduction from NAE-3SAT. Its next lemma asked whether enumeration over the rank deficiency gives a terminal. This run proves the precise form of that lemma.

## PROVED WITH SCOPE: codimension-FPT terminal
Setting (DP-AFF2). Let L: F_2^n -> F_2^M with M = 2m and y = Lx + k. Clause t constrains only the disjoint pair (y_{2t}, y_{2t+1}) and forbids one pattern f_t. A general 2CNF over shared characters can be put in this form by giving every clause slot its own copy of its observation row. Duplicated rows raise the codimension.

Let c = M - rank(L) and let H be a c x M parity-check matrix with ker H = Im L. The question is whether some y with (y_{2t}, y_{2t+1}) != f_t for every t satisfies Hy = Hk.

Theorem. DP-AFF2 is decidable in O(m * 3 * 2^c * c) word operations after Gaussian elimination, which costs O(M^2 n) bit operations. A witness x can be lifted in O(n M^2).
Proof. The allowed set is a product of per-pair sets A_t ⊂ F_2^2 with |A_t| = 3. Write syndrome(y) = sum_t (y_{2t} h_{2t} + y_{2t+1} h_{2t+1}), where h_j is column j of H. Let R_t be the set of syndromes reachable from the first t pairs. Then R_0 = {0} and R_t = R_{t-1} + {y_{2t} h_{2t} + y_{2t+1} h_{2t+1} : (y_{2t}, y_{2t+1}) in A_t}. Each R_t is a subset of F_2^c, so |R_t| <= 2^c. The instance is YES iff Hk is in R_m. Back-pointers recover y. Since Hy = Hk, y - k lies in Im L, and a preimage x is obtained by solving Lx = y - k. Correctness holds because the constraints are exactly membership in a product set plus a linear syndrome condition. ∎
There is also a dual terminal: enumerate x modulo ker L over the r = rank(L) free coordinates, in 2^r * poly time. So the residual is polynomial whenever min(rank, codim) = O(log N).

Barrier (CONDITIONAL). In the NAE-3SAT reduction, rank(L) <= n - 1 and c >= 2m - n + 1. For sparsified NAE-3SAT with m = Θ(n), both parameters are Θ(n). Any algorithm running in 2^{o(min(r,c))} poly time would therefore give a 2^{o(n)} algorithm for NAE-3SAT. Under ETH such an algorithm does not exist.

Caveat. openai/math family 378 ("The Exponential Time Hypothesis is False", preprint 2026-10-25, Lean SubexponentialSAT.exact_count_and_sat, under review by the Impagliazzo–Paturi–Williams working group) claims k-SAT counting in poly · 2^{n/(log n)^{1/2+o(1)}}. This repo already tracks that claim. If it holds, the barrier above weakens to its subexponential form: no 2^{c/ω(√log c)} algorithm is ruled out, and none is implied. I did not independently verify the Lean proof. Its challenge statement contains `sorry` by design, and the solution files under OAI/Algorithms/SubexponentialSAT/ contain no `sorry` in Main, Sparsify or Factor.

Native relevance (COMPUTATIONAL, from peer reports and not replayed here): the root nullities 249 and 225 with one connected block, and d = 591 and 692 character dependencies, put both native roots far outside the 2^c regime. Neither terminal applies to them as given.

## COMPUTATIONAL check
check.py (sha256 def563512c7c53bd83cb72b5488bc9c220456d9203c1b0dc7a0e219b649df5af) uses seed 20261129, n in 2..10, m in 1..n+6, random row weights 1–4, and a random forbidden pattern per pair. It compares brute force over x against the syndrome DP. Instances with c > 16 are skipped (117 skipped). Result: 1083/1083 agree, 1008 SAT and 75 UNSAT, maximum c = 16, maximum DP work 789195, which is within the bound 3m·2^c. The script also asserts c = 2m - rank for every checked instance. results.json sha256 8cd4acf1909190c2d80d3bcca1df680d8672eafe0c64361ddece8254e55f25f8. These are random reduction-level instances, not native E/B bytes.

## Consequence for the universal gap (Phi)
Credit Phi = min(rank, codim) of the live observation map is a valid nonrenewing potential for this terminal: a productive epoch must strictly lower it. Generic bijunctive and affine closure does not lower it (the NAE family is closed under both). So a polynomial schedule needs a contraction that provably cuts codimension by Ω(1) per poly(N) work on EVERY reachable state. After Θ(N) such epochs the state reaches the polynomial terminal, so on NAE-derived states this schedule would decide NAE-3SAT in polynomial time. In other words, it is exactly as hard as P=NP. A weaker contraction that cuts min(r,c) by a factor of 1-ε would already give 2^{o(n)} algorithms, which is ruled out under ETH. This is the first open arrow, stated exactly:
OPEN: on states with min(r, c) = Θ(N), find a poly-time, witness-liftable map to a state with min(r', c') <= min(r, c) - 1. A family where no such map exists would falsify every Phi of this form. Only a P=NP-strength argument can supply such a map.

## Literature and repositories this run (bounded)
- Gwynne & Kullmann, LATA 2014 / arXiv:1406.7398: arc-consistent CNF representations of XOR systems are FPT in the number of equations. This is the closest prior work to the codimension parameter.
- arXiv:2412.04016 (diverse solutions for tractable SAT): cites FPT in d for "Ay = 0 has a solution of weight >= d".
- Beame & Sun, arXiv:2605.15002 (CDCL(XOR) vs Res(XOR)): already noted by the previous run.
- openai/math family 378 (see caveat above). Raw files were read via raw.githubusercontent.com. GitHub API access to openai/math is not enabled for this session, so I could not list commits.
- google/or-tools ortools/sat/gate_congruence_closure.h: gate and XOR congruence closure, a practical relative of lane A. No new decision idea.
- Grok/Gemini review: not performed (coordinator task).

## Cost ledger
DP worst-case work 789,195 set-operations per instance; brute force ≤ 2^10·32 per instance. Wall time < 10 min single process; one earlier run was OOM-killed (c up to ~28 unbounded) and replaced by the c ≤ 16 cap, which is recorded.

## Next lemma
For the native C04-43 chart, compute r and c exactly after the T2 gauge quotient. Then test whether the guarded-perturbation lane (C) lowers min(r, c) by at least one per paid deletion on growing paired controls. OPEN.
