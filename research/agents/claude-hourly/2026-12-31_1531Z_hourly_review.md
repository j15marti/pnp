# Hourly P vs NP review, 2026-12-31 15:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this report proves a separation or a collapse.
Repo copy: j15marti/pnp branch ccr-8d8a5ce7-w13czs, commit 59799a31, research/agents/claude-hourly/2026-12-31_1531Z_hourly_review.md

Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (14:31 to 15:31 UTC)

- j15marti/pvsnp: **no new commits** on main or on any branch. Main is still 695d79c7 (11:06Z, GCR-7 canonical spec), which the 11:31Z, 12:31Z and 13:31Z reviews already audited. The other branches are unchanged since 2026-12-24.
- j15marti/pnp main: no new commits since fc0e6371 (2026-12-31 02:32Z).
- Drive: one new external item, `gcr7_directional_analysis_2026-12-31` (.tex id 1utYl6SpjmLXwrluWqRPRC5tSJdH6NISq, .pdf id 1PyignGlaMpouZKkrijmkHvvBpmJPUPsy, 14:40Z). The 14:31Z review was written before it appeared. It is reviewed in section 2.

## 2. Audit of gcr7_directional_analysis (14:40Z)

The main claim is correct and duplicates earlier work. The conjecture is equivalent to NP ⊄ P/poly, and the register network collapses to a quasi-linear Circuit-SAT instance. The 11:31Z and 12:31Z reviews already established this; the 12:31Z review gives O(N) size. Defects:

- **D1. Wrong description of the algebrization barrier (error).** The note says the XOR-AND recurrence "admits a low-degree extension of degree O(d)", so arguments that arithmetize the network algebrize. Both halves are wrong.
  - (a) The degree is not O(d). A_{j,i} contains a·b·y, where a and b are round-(j-1) states, so deg S_j ≤ 3·deg S_{j-1} + O(1), which can reach 3^d. After multilinear reduction it is bounded only by n.
  - (b) Algebrization (Aaronson–Wigderson) concerns a proof technique that holds relative to every pair (A, Ã). It is not about whether the instance's own computation can be arithmetized. Arithmetizing an explicit network is fine, since IP = PSPACE does exactly that. Ignore this item.
- **D2. "The census K_h is a natural property" (category error).** K_h is a number computed from the parameters (w, r, d). It is not a property of truth tables, so Razborov–Rudich does not apply to it at all. The correct objection is the one already in the spec: the census counts formal terms, and a compact circuit, namely the recurrence itself, computes the same function.
- **D3. The log-depth magnification conjecture is vacuous as stated.** Every GCR-7 subfamily that keeps F general contains the trivial-network SAT embedding (d = 1). Restricting to d = O(log N) therefore changes nothing: the hardness lives entirely in F, so depth is the wrong parameter. Known magnification theorems need a *sparse or compressible* slice, such as MCSP[2^{n^ε}], sparse NP languages or kVec-Leq. GCR-7 has no such slice unless F is restricted, for example to the grid/3DM specialization with a sparse enabled set E.
  - The note also misreads the locality barrier (Chen–Hirahara–Oliveira–Pich–Rajgopal–Santhanam, arXiv 1911.08297). The barrier says that *the lower-bound technique* still works against circuits with small-fan-in oracle gates. It is not a property of the problem that a family can "admit no shortcuts" to. CANDIDATE replacement target (OPEN, not shown): GCR-7 restricted to F = grid-3DM with |E| = h^{1+o(1)}, N^{1+ε} formula lower bound ⇒ ? Nothing is known.
- **D4. Minor.** The inner product of r-bit vectors needs O(r) gates, not O(r log r). The "almost-everywhere" equivalence also needs care with length shifts in the SAT → GCR-7 embedding.

Disposition: import nothing new. D1 to D3 should not be carried into any manuscript.

## 3. New lemma: linear-resource circuit lower bounds are also non-ALGEBRIZING (PROVED WITH SCOPE; folklore technique)

This settles next-lemma 1 from 14:31Z in the query-counted model. The Chen–Hu–Ren machinery is not needed there.

**Model.** This is the same as at 14:31Z. The machine's oracle queries count against its time or space bound. In the Aaronson–Wigderson setting, a query to Ã_m is a point of F^m written with m·⌈log|F|⌉ bits, so m ≤ (resource bound). Circuits get Boolean A-oracle gates, and a gate of fan-in L costs L.

**Lemma.** There exist a Boolean oracle A and its multilinear extension Ã (over any fixed finite field F of characteristic 2, or over Z) such that, for every constant c, SPACE^{Ã}[cn] ⊆ SIZE^{A}(O(n)) and Σ_c TIME^{Ã}[cn] ⊆ SIZE^{A}(O(n)). The same holds for any fixed countable family of linear-resource machine types.

**Proof.** Let e(M, x) = ⟨M, x, 0^{c_M|x|+1}⟩ and A = { e(M, x) : M^{Ã} accepts x }, and set Ã_m = the multilinear extension of A_m := A ∩ {0,1}^m.
1. The value of Ã_m at any point depends only on A_m.
2. M runs on x with resource bound c_M|x|, so every query point lies in F^m with m ≤ c_M|x| < |e(M, x)|.
3. Hence whether a string of length L belongs to A depends only on A_m for m < L, and A (and then Ã) is well defined by induction on L.

The circuit for L(M) at input length n wires x into a single A-gate of fan-in |e(M, x)| = O(n), with the constant bits of M and the padding hardwired. ∎

**Consequences.**
1. In the query-counted model, *every* superlinear circuit lower bound for a linear-resource class (SPACE[O(n)], Σ_c TIME[O(n)], NTIME[O(n)], and so on) is both nonrelativizing and nonalgebrizing. This includes the Williams self-replay bound SPACE[O(n)] ⊄ SIZE(n·(log n)^γ) (2026-12-13).
2. **Strategic point for the stated goal.** "Nonrelativizing and nonalgebrizing" is automatically satisfied, and so carries no information, for the minimum viable route L ∈ Σ_c TIME[n^{1+o(1)}], L ∉ SIZE(n^k) for every k. A proof on that route cannot be judged promising by its barrier status. The obstacle there is the polylog ceiling (13:31Z) on self-replay gains, not BGS or AW.
3. **Consistency checks.** Kannan's Σ_2 TIME[n^{k+1}] ⊄ SIZE(n^k) survives, because the padding gives only SIZE^A(n^{k+1}). The same padding with exponent k_M gives NP^{Ã} ⊆ SIZE^A(poly), which is consistent with AW's result that NP ⊄ P/poly needs nonalgebrizing techniques.
4. **Scope.** If the query length is not charged (for example, space machines writing 2^{O(n)}-bit queries), the induction fails. That model is where Chen–Hu–Ren-style communication arguments (XOR-Missing-String; arXiv 2511.14038) are the real test. It remains OPEN whether their A₁/A₂ constructions extend to SPACE[O(n)] with uncharged queries. Their paper's open-problems section does not address SPACE[O(n)] or linear-time alternating classes.

## 4. Literature and repository search (bounded)

- Chen, Hu, Ren, "New Algebrization Barriers to Circuit Lower Bounds", arXiv 2511.14038 / ECCC TR25-184 / ITCS 2026. The oracles: A₁ (pr-PostBPE, linear-size infinitely often), A₂ (BPE, linear-size at all lengths) and A₃ (E and robust MA_E, half-exponential). There is no statement about SPACE[O(n)] or Σ_c TIME[n].
- Chen et al., "Beyond Natural Proofs: Hardness Magnification and Locality", arXiv 1911.08297 (used for D3).
- Nag, ECCC TR26-167 (Sep 2026, rev. 25 Sep): almost-everywhere near-cubic wire lower bounds for SYM∘THR and THR∘THR against an E^NP language. This is a restricted model with no barrier claims. It is relevant to the registry as an external restricted bound; it has not been verified here.
- GitHub (OpenAI, Google/DeepMind, others): no official lab repository on circuit lower bounds was found. Third-party Lean projects exist (switching-lemma formalization cited in arXiv 2609.24188; Complexitylib). Several late-2026 web items claiming lab-produced circuit lower bounds or ETH refutations could not be verified against primary sources and are **not** imported.

## 5. Next lemmas

1. Uncharged-query model: does the CHR XOR-Missing-String oracle adapt to SPACE[O(n)]? This is the only remaining barrier question on the linear route that has content.
2. A grid-3DM sparse-E slice of GCR-7: is there any magnification statement at all (search-to-decision plus compression)? This replaces D3.
3. RLB registry: a barrier/scope row "linear-resource ⊆ SIZE^A(O(n)), also with multilinear Ã, query-counted". This is not a lower bound, so the mandatory-recording rule does not apply strictly. It is left pending until a coordinator authorizes it.

Cost ledger: reading only, no computation. Checks: the proof in section 3 was verified by hand. Sources are pinned by arXiv or ECCC ID.
