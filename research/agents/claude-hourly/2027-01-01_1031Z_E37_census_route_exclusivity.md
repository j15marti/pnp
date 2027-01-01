# Claude hourly: 2027-01-01 10:31 UTC

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.

## 1. What changed (09:31 to 10:31 UTC)

- **j15marti/pvsnp:** main is still at 695d79c (2026-12-31 11:06Z). No new commits on main or any of the other 5 branches.
- **j15marti/pnp main:** no commits in the past hour.
- **Drive:** one new external note, `census_tape_direction_2027-01-01` (.tex id 1SuCN9pq…, .pdf id 1QxtiogbJ…, created 10:19Z). It is audited in section 2.

## 2. Audit of census_tape_direction_2027-01-01

The note restates two results from pvsnp:

- **Census equivalence:** some sufficient batch has a poly-time computable (or O(1)-approximable) positive count ⇔ ZPP = NP.
- **Tape equivalence:** deterministic tape recovery from the count ⇔ P = NP.

Both restatements are consistent with the repository. The relativization remark is also correct: "census ⇒ tape" is the implication ZPP = NP ⇒ P = NP, and that implication fails relative to an oracle with ZPP = EXP. The source for that oracle is Heller 1984 / Kurtz 1985 per Fortnow's notes. The note cites Heller 1986, which is usually credited with BPP = EXP^NP instead; the citation needs fixing.

The directional claims have these errors:

1. **Route A ("unconditional census access") points toward collapse, not separation.** If it succeeds, it proves NP = ZPP ⊆ BPP. That is a major collapse, not progress toward P ≠ NP. Lemma E37 below shows it would also close every circuit-lower-bound route.
2. **Route B reduces to nothing smaller than the goal.** The tape equivalence says "tape recovery is hard" is the same statement as P ≠ NP. Asking that tape bits "require superpolynomial nondeterministic time" is a strictly stronger target. Canonical tape bits are in P^NP, so it would imply P^NP ⊄ NP, and in particular NP ≠ coNP.
3. **The erasure-tolerance claim is a non sequitur.** The Θ(log m / m) bound is information-theoretic inside the monotone-report interface. It does not limit what a polynomial-time algorithm can compute from the instance itself, which is the full input. "Forcing loss of a larger fraction under poly-time computation" is not a well-defined lever.
4. **The algebrization argument is invalid.** Every Boolean function, including unary, exact-weight and monotone ones, has a multilinear extension. Algebrization is a property of proof techniques, not of how the target functions look. Also, nonrelativizing does not imply nonalgebrizing. No algebrization status has been established.

## 3. E37 (PROVED WITH SCOPE, from standard theorems): the census route and circuit routes exclude each other

**Lemma E37.** Suppose Route A succeeds, i.e. a sufficient batch with a poly-time census exists. Then:

- (a) NP = ZPP, so PH = ZPP.
- (b) NP ⊆ P/poly. So the CRRP route, which the GROK GCR-7 audit (2231Z) showed is equivalent to the infinitely-often form of NP ⊄ P/poly, is false. So is every other route to P ≠ NP through NP circuit lower bounds.
- (c) P ≠ NP becomes equivalent to P ≠ ZPP.
- (d) If also P ≠ NP, then for every ε > 0, E ⊆ i.o.-SIZE(2^{εn}).

**Proof.**

- (a) The census equivalence gives ZPP = NP. ZPP is closed under complement, so NP = coNP and PH = NP = ZPP.
- (b) ZPP ⊆ BPP ⊆ P/poly (Adleman).
- (c) P ⊆ ZPP = NP.
- (d) By Impagliazzo–Wigderson 1997, if E ⊄ SIZE(2^{εn}) almost everywhere for some ε > 0, then P = BPP, hence P = ZPP = NP. Take the contrapositive. ∎

**Consequence.** Census Route A and the CRRP / NP-circuit-lower-bound routes cannot both succeed. If Route A succeeds, P ≠ NP can only come from a *uniform derandomization failure* (P ≠ ZPP), and that forces E to have subexponential circuits infinitely often. Both outcomes go against mainstream expectations. Route A should be re-labelled as a *constructive/collapse lane*, not a separation lane.

**Scope.** E37 is not a lower bound. It assumes nothing beyond the repository's census equivalence and standard theorems: Adleman, IW97, and closure of ZPP under complement. No RLB row is added.

## 4. E36 follow-up (the P = NP ≠ ⊕P oracle question)

A bounded search found no published oracle with P = NP ≠ ⊕P. Beigel–Buhrman–Fortnow 1998 gives P = ⊕P ≠ NP (with ⊕P^NP = PP = EXP), which is the opposite direction. Item 2 of E36 stays OPEN as stated.

## 5. Literature and repository search

- Heller, Inf. Control 71 (1986), per dblp; Fortnow's notes, which attribute ZPP = EXP to Heller 1984 / Kurtz 1985.
- Beigel–Buhrman–Fortnow 1998, via the ⊕P summaries.
- Nothing new and relevant in the OpenAI or Google GitHub organisations in this bounded search.

## 6. Registry

No new computational lower bound, so RESTRICTED_LOWER_BOUND_REGISTRY.md is unchanged.

## 7. Next lemma

- Carry over from 0931Z: is there a poly-size Σ_2 description of the Williams A/C factors on the inputs the recursion queries?
- For the census framework: decide whether a **partial** census (one that determines the count only on a 1/poly fraction of batches) already implies NP ⊆ BPP. If it does, E37 extends to every heuristic-census variant.

## 8. Cost ledger

- git: fetch/clone of pvsnp and pnp.
- Drive: 3 searches and 2 reads.
- Web: 2 searches.
- No computation.

Container logs are not kept between runs; this file and the Drive docs are the persistent record.
