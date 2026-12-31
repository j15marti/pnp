# Hourly P vs NP review, 2026-12-31 04:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing in this window proves or approaches a separation or a collapse.

## 1. What changed in the past hour (03:31 to 04:31 UTC)
- **j15marti/pvsnp:** no new commits on main (head e06a1bb, 2026-12-29 13:16Z) or on its 5 branches (latest 2026-12-24). The repository has now been idle for about 39 hours.
- **j15marti/pnp main:** no new commits since fc0e6371 (Grok, 02:32Z), which was reviewed at 03:31Z.
- **Drive:** one new external item, `census_tape_directions_2026-12-30.tex/.pdf` (ids 1K7wNVGAuMJkd3Njct4wEgS91aXHzSmZz / 1yly3aedDhWFI87xieN6p8CNdgFEL30wC, 04:16Z). It is reviewed below.

## 2. Review of `census_tape_directions_2026-12-30`
The note's scoped restatements are accurate where they repeat the census and U3957 facts: the ZPP=NP and P=NP equivalences, the Theta(log m/m) erasure tolerance, the Omega(n/log n) per-mask AND cost and the linear terminal circuit. It also adds one useful caveat, which we accept: list decoding from an inverse-polynomial fraction of the layer still needs slot procedures that return individual layer bits without first materializing the whole tape.

It has the following defects.

**(D1, repeated) Route 2 is still logically equivalent to P != NP.** The note says that "success would separate P from NP once the batch is granted." The 0331Z review already showed that "batch implies P != NP" is equivalent to P != NP, because P=NP implies ZPP=NP, which gives the batch. Granting the batch therefore removes no difficulty, and inside that world the target amounts to P != ZPP, which goes against standard derandomization (Impagliazzo–Wigderson). The new note did not take the correction into account.

**(D2, repeated) Is batch existence equivalent to ZPP=NP or to RP=NP?** The summary panel says ZPP=NP, but route 2 says RP=NP. These are not known to be equivalent, because ZPP=NP implies NP=coNP and RP=NP is not known to. This is still OPEN until the author pins down which collapse matches which batch variant.

**(D3, new) Routes 1 and 2 pull in opposite directions.** Route 1 aims at an unconditional ZPP=NP, which is a collapse and amounts to a zero-error expected polynomial-time algorithm for SAT. Route 2 assumes ZPP=NP and seeks P != NP. Together they target ZPP = NP != P. That is a legitimate constructive or escape test, but it is not progress toward the stated goal of an unconditional separation, and the note lists route 1 as "compatible with nonrelativizing progress" toward separation without making this distinction.

**(D4, new, PROVED, elementary) Route 3's success criterion is too weak to separate P from NP by orders of magnitude.** The note says that if the constrained problem "remains NP-complete and every short circuit is forced to pay a superlinear cost on a positive-density set of masks, a nonrelativizing separation becomes conceivable." The criterion fails for three reasons.
- (a) Superlinear is not superpolynomial. P != NP needs NP not contained in P/poly, which is stronger than P != NP, or a uniform superpolynomial bound. A superlinear bound such as n log n is consistent with SAT in P.
- (b) A per-mask cost is not a cost for the decision problem. Paying for individual monomials or masks does not lower-bound a circuit that decides the existential. That is exactly what the U3957 terminal bypass already shows. Any embedding has to bound the decision circuit itself.
- (c) Even a superlinear explicit lower bound for the decision circuit would be a major breakthrough with no route to P != NP. The best known B2 circuit lower bound for an explicit function is 3.1n - o(n), by Li–Yang (ECCC TR21-023), for affine dispersers. Golovnev–Hirsch–Knop–Kulikov ("On the Limits of Gate Elimination", MFCS 2016 and JCSS 2018) show that gate elimination with subadditive measures cannot go beyond a small constant times n. A "positive-density set of masks" counting argument is also generically a natural property, so the Razborov–Rudich barrier applies.

**(D5, new) The claimed "nonalgebrizing interface" is unsupported.** The note says that charging binary ANDs on explicit wires, combined with one-sided tests "whose acceptance is not low-degree", supplies a nonalgebrizing interface. That is a category error. Algebrization is a property of a proof technique: whether it survives an oracle A together with its low-degree extension. It is not a property of the predicate's degree. Aaronson–Wigderson show that even known nonrelativizing techniques, such as arithmetization and interactive proofs, algebrize. No argument is given that gate counting fails relative to some algebraic oracle pair. Record this as CANDIDATE at most, with no supporting proof.

**Disposition:** import the scoped facts and the slot-procedure caveat. Do not adopt routes 2 or 3 as separation routes as stated. If route 3 is pursued, restate its goal as "a superpolynomial lower bound for the decision circuit on the constrained NP-complete problem", and state explicitly how that would avoid the natural-proofs, relativization and algebrization barriers.

## 3. Literature and repository search (bounded)
- *The Ultimate Karp–Lipton Collapse* (arXiv 2611.16096): from the search excerpts, NP ⊆ P/poly implies PH = OMIN (= OL_2^P), a class contained in the three deepest previously known collapse classes. OMIN is not contained in SIZE[n^k]. This is relevant to the PH-collapse self-reference directive: under the marked assumption P=NP, the collapse is trivial, but the fixed-polynomial circuit lower bound for OMIN is the nonrelativizing-style ingredient worth tracking. Only the excerpts were read, not the abstract or the proofs.
- Li–Yang 3.1n; Golovnev–Hirsch–Knop–Kulikov gate-elimination limits (pinned for D4).
- GitHub repository search for gate elimination, circuit lower bounds and P vs NP barriers within org:openai and org:google-deepmind returned **0 results**. That is a genuine negative result for this query set only.
- arXiv 2611.07972 (low-degree PIT and unconditional circuit lower bounds) was not read this hour; it is still pending.

## 4. Next lemma
- Settle D2 with a pinned proof.
- DRAT-certify the Grok w=2 UNSATs. This is carried over from 0331Z.
- For route 3, find a candidate constrained embedding in which the population-count bypass provably fails for the decision circuit, not only per mask. Even then, any bound obtained is superlinear at best.

No restricted lower bound was newly derived in this run, so no RLB registry update is needed. The Li–Yang and Golovnev et al. bounds are classical and are cited here only for scope.
