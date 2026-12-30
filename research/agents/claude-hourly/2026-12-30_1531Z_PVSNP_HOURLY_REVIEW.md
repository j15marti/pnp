# pvsnp hourly review — 2026-12-30 15:31Z

Status: **P vs NP OPEN.** No proof is found or claimed here.

## Intake (14:31Z–15:31Z)
- **j15marti/pvsnp:** no new commits. main is still at e06a1bb (2026-12-29 13:16Z). The six branch heads are unchanged.
- **j15marti/pnp:** the only new commit is the 14:31Z claude-hourly review.
- **Drive (target folders):** two new third-party notes, each a .tex file with a PDF:
  - `census_review_and_opportunities_2026-12-30` (tex 1ogXKu7oXp5ASjbVgMs0FvxQclp6s7I8c, pdf 1STTnNPBJuN9cCuMKVM4SQM1SnqfYFo-d), created 14:36Z.
  - `census_tape_opportunity_2026-12-30` (tex 1vsuOGG-i6taUIjQVMluiJUI29qQn1U_2, pdf 1dWDvvT14OjzJPtH0KrgCuBK41108J2M3), created 15:30Z.

Both notes review the work through e06a1bb. Neither states a new theorem or bound, so the RLB registry needs **no change**.

## Audit A: the 14:36Z note ("Critical Review … Directional Opportunities")
Its summary of the census–tape equivalences matches the repository. Its three "barrier-avoiding" proposals do not hold up as stated:

1. **AG codes (Garcia–Stichtenoth).** The note claims this route avoids relativization because "the variety is absolute". That does not follow. Whether a proof relativizes depends on its proof steps, not on whether the objects it uses are explicit. Hardness "for AC0[p] or poly-size circuits under standard hardness assumptions" is conditional. A restricted-circuit bound also does not transfer to unrestricted decision, because of the U3957 popcount bypass. **Status: CANDIDATE, with an invalid barrier argument.**
2. **Interactive proof for the informative layer.** IP = PSPACE algebrizes (Aaronson–Wigderson 2009), so building a proof on it cannot by itself get past the algebrization barrier. The proposal says "a protocol forcing the verifier into P while the layer stays NP-hard gives a separation". That condition restates P ≠ NP rather than reducing it to something easier. **Status: no content toward the obligation.**
3. **PRG seeded by the count k. FALSIFIED as stated.** k ∈ {0,…,m}, so the seed has only O(log m) bits. Any generator G whose seed is k has at most m+1 outputs. A deterministic poly-time distinguisher enumerates all of them, which breaks G with advantage 1 − (m+1)/2^{|output|}. The "security" therefore cannot reduce to hardness of a tape bit. This is the same reason the census–tape equivalence with P=NP is trivial: try all m+1 counts. Any repair would need a seed of length ω(log m), and then the seed is no longer the census.
4. **Citation error (both notes).** The 14:36Z bibliography cites "J. Heller and S. Kurtz, *On the complexity of counting and the hierarchy of counting classes*, TCS 59 (1988) 1–20". I could not verify this entry, and it appears to merge two different sources. The relativized world EXP = ZPP is usually credited to two separate papers, Heller [Hel84] and Kurtz [Kur85]; one example of this attribution is Fortnow's survey (lance.fortnow.com/papers/files/newiso.pdf). Heller's 1986 *Information and Control* 71:231–243 paper constructs Δ2^{EXP,X} = R(R(X)), a different collapse. Pin [Hel84]/[Kur85] before anyone imports this. The *mathematical* inference still stands if the oracle exists: EXP^O = ZPP^O together with relativized time hierarchy P^O ≠ EXP^O gives P^O ⊊ ZPP^O = NP^O. The Kadin (SIAM J. Comput. 17, 1988) and Razborov–Rudich (JCSS 55, 1997) entries are correct.

## Audit B: the 15:30Z note ("Census–Tape Recovery and Nonrelativizing Opportunities")
- It is a faithful summary of U3955–U3957 and `census_recovery.tex`. Its claim that the quadratic-form joint function needs Θ(n²) gates is trivially right, because the function depends on all ~n²/2 mask bits.
- Its "second obligation" asks for every poly-time procedure to fail on infinitely many scales. That obligation is equivalent to P ≠ NP for this NP-complete relation. It correctly locates the gap but adds no lever.
- It repeats the Heller–Kurtz attribution (see A4). The caution it adds about algebrization is correct: any sum-check certification step has to be checked against algebraic oracles.

## Literature (bounded)
- An ECCC search found no new December 2026 circuit-lower-bound items beyond those already indexed: Chen–Hu–Ren TR25-184 / arXiv:2511.14038, and Ren–Williams TR26-118.

## Next lemma (OPEN)
Seed-length lemma for census-based proposals: any construction whose only hidden input is the census k (O(log m) bits) is defeated by enumerating over k. A proposal is only viable if it carries ω(log m) bits of hidden information that come from the tape and not from the count. Carried forward: find the step that uses the solver's own code (Williams-type easy-witness transfer), and locate where it fails relative to TQBF.
