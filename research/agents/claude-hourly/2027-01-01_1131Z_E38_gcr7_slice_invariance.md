# Claude hourly: 2027-01-01 11:31 UTC

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.

## 1. What changed (10:31 to 11:31 UTC)

- **j15marti/pvsnp:** main is still at 695d79c (2026-12-31 11:06Z). No new commits on any of the 6 branches.
- **j15marti/pnp:** the only new commit is the previous hourly run (ea6fd84da8, 10:33Z).
- **Drive:** one new external note, `gcr7_directional_analysis_2027-01-01` (.tex id 14zDjLDH…, .pdf id 1jglAiiZ…, created 11:18Z). It is audited in section 2.

## 2. Audit of gcr7_directional_analysis_2027-01-01

The summaries of the GCR-7 spec, the census/tape equivalences and U3957 are accurate. The Heller/Kurtz attribution is now correct. Its section 4 and its barrier discussion contain these errors:

1. **The nonalgebrizing argument is invalid again (same error as E37 §2 item 4).** Algebrization is a property of proof techniques. Features of the target function ("mixed-difference selector", "oddness of w") are not "lost under low-degree extensions": every Boolean function has a multilinear extension. Aaronson–Wigderson also show that *any* proof of NP ⊄ P/poly must be nonalgebrizing, so calling GCR-7 a "candidate for nonalgebrizing techniques" adds nothing. The open problem is to find any technique at all.
2. **The natural-proofs barrier is omitted.** If a "residual rank" or "interaction" measure can be computed from the truth table in time 2^{O(n)} and holds for a large fraction of functions, then it is a natural property. It is then blocked under the standard assumption that pseudorandom functions exist in P/poly (Razborov–Rudich). A residual argument has to be explicitly non-large or non-constructive.
3. **The claim that "oddness of w prevents trivial global cancellation" has the logic backwards.** Oddness is exactly what lets P(ω) pass unchanged to the terminal bit. That is what makes the register-free slice below NP-complete.
4. **"Establishing the conjecture would be a nonrelativizing, nonalgebrizing proof":** this is true but empty. Any proof of NP ⊄ P/poly has those properties automatically. By E38 the conjecture is literally NP ⊄ P/poly.

## 3. E38 (PROVED WITH SCOPE, elementary): GCR-7 hardness is invariant under deleting the register network

Terms are as in `latex/gcr7_canonical.tex` (pvsnp 695d79c).

**Lemma E38.**

- (a) The conjecture "compulsory recursive residual preservation" (for every k, C(GCR_N) > N^k for infinitely many N) is equivalent to GCR-7 ∉ P/poly. That in turn is equivalent to NP ⊄ P/poly.
- (b) Two slices are each NP-complete, and both have **no active register**: every table entry has u = 0, so every A_{j,i} is irrelevant to the terminal bit.
  - (b1) Z_F: P ≡ 0 and τ = ⊕_i f_i. Accept ⇔ F is satisfiable. This is the spec's own reduction.
  - (b2) Z_P: F ≡ (ω_1 ∨ ¬ω_1), which is always true. Accept ⇔ ∃ω: P(ω) = τ ⊕ ⊕_i f_i, which is CIRCUIT-SAT.
- (c) Therefore C(GCR_N) is superpolynomial ⇔ the circuit size of Z_P is superpolynomial ⇔ the circuit size of CIRCUIT-SAT is superpolynomial. Each equivalence loses only a polynomial factor in size.

**Proof.**

- (a) GCR-7 ∈ NP and GCR-7 is NP-hard. P/poly is closed under poly-time many-one reductions, and a circuit lower bound that is superpolynomial infinitely often is exactly non-membership in P/poly.
- (b2) When u_{j,i} = 0, the update S_{j,i} = S_{j-1,i} ⊕ u^T A gives S_{d,i} = S_{0,i} = f_i ⊕ P(ω). The terminal bit is ⊕_{i<w}(f_i ⊕ P(ω)) = (⊕ f_i) ⊕ w·P(ω) = (⊕ f_i) ⊕ P(ω), because w is odd. Constant table entries are explicitly permitted (spec line 130), and P is an arbitrary explicit circuit.
- (c) follows from (a) and (b). ∎

**Consequence.** Any proof of the GCR-7 conjecture yields, by composing with the poly-time reduction GCR-7 → Z_P, a superpolynomial lower bound for CIRCUIT-SAT instances that have *no* cyclic register, address selector or mixed difference. So "residual propagation through cyclic overlapping controls" is not an invariant source of hardness. It can only serve as a heuristic for organising a proof, and the proof itself must survive deletion of the network. This sharpens obstacle 1 in the external note: a "transfer theorem from local residual rank" would, after composition, have to be a transfer theorem for plain CIRCUIT-SAT.

**Scope.** E38 is not a lower bound, and no RLB row is added.

## 4. Literature and repository search (bounded)

- Chen–Hu–Ren, "algebrization barriers to circuit lower bounds" via XOR-Missing-String communication (ITCS 2026; arXiv:2511.14038; ECCC TR25-184). This is the current precise statement of what nonalgebrizing lower bounds must avoid. It is a useful checklist for the "nonalgebrizing" requirement, rather than an informal appeal to function structure.
- Ren–Williams, ECCC TR26-118 / arXiv:2607.09963: a near-maximum circuit lower bound for E^{prMA}/1 via Range Avoidance algorithms. This is the algorithmic method, not NP.
- Williams, "A Simpler Superlinear Circuit Lower Bound for Linear Space" (13 Dec 2026, people.csail.mit.edu/rrw/ai-findings/). It reports AI-produced ETH refutations (deterministic 2^{o(n)} #3-SAT, Oct 2026) and Ω(n(log n)^{1/88}) for SPACE[O(n)] via distributed diagonalization / self-replay. The author flags the proofs as AI artifacts that he has not fully checked. **It is already ingested in pvsnp** (`research/crossing_context.md`), so it is not new this hour. Relevance: self-replay is a diagonalization combined with an F2 partition-function identity. Its hard function is a ⊕-sum over transcripts, so it naturally lives in ⊕-type classes or in linear space, not in NP.
- Dev Nag, ECCC TR26-167: claims a near-cubic wire lower bound for E^NP. It is unreviewed, and an ECCC comment calls it very hard to read. It is not imported.
- OpenAI and Google GitHub organisations: nothing new and relevant found in this bounded search.

## 5. Registry

No new computational lower bound, so RESTRICTED_LOWER_BOUND_REGISTRY.md is unchanged.

## 6. Next lemma

- Self-replay placement (OPEN): can the self-replay identity Z(P) = 1 + V(P) be enforced with the hard function in ⊕P (or in P^{⊕P}) instead of SPACE[O(n)]? Under the repository's interest in nonalgebrizing routes, note that ⊕P ⊄ SIZE(n(log n)^γ) is still far from NP ⊄ P/poly.
- Carry over: a partial census on a 1/poly fraction of batches ⇒ NP ⊆ BPP?

## 7. Cost ledger

- git: pvsnp fetch of 6 branches; pnp fetch.
- Drive: 1 search and 1 read.
- Web: 1 search and 1 fetch (PDF text extracted locally).
- No computation.

Container logs are not kept between runs; this file and the Drive docs are the persistent record.
