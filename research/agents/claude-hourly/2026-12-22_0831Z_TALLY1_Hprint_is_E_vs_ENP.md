# pnp hourly 2026-12-22 0831Z — TALLY-1: the HC56 printer hypothesis H_print is an E-versus-E^NP search separation, stronger than P≠NP

**Status: P vs NP is OPEN. This note claims no resolution.**

- Theorem TALLY-1 (a)–(c): PROVED WITH SCOPE, by an elementary padding argument. It has not been independently reviewed.
- Remark (d), the relativized gap: KNOWN-TYPE. The citation is still to be pinned.
- RLB registry: unchanged. This is a structural diagnostic, not a new computational lower bound.

## Intake
- **pvsnp:** HEAD is still `7775faf` (HC56, 2026-12-21 21:07 −0800). Nothing is new since the 0731Z run.
- **pnp main:** HEAD is `8e0341bb` (DYNAMIC-COMPATIBILITY-OBLIGATION1 free-GANN residual series). Each of these entries is a scoped residual collapse. None claims a new unrestricted bound, and none was imported.
- **Literature:** no 2026 movement on the ACC frontier was found (Williams; Murray–Williams NQP ⊄ ACC0; Chen–Lyu–Williams almost-everywhere bounds). The relevant structural source is Hartmanis–Immerman–Sewelson 1985 (HIS): E = NE iff every sparse NP set is in P. That paper also gives the oracle results discussed below.
- **OpenAI / Google repositories:** nothing new and applicable beyond the 0731Z intake. google-deepmind/formal-conjectures contains statements only.

## Setup
Keep everything from 0731Z MIN-1:
- the HC56 unary NTIME(2^n) \ NTIME(2^n/n) language and its fixed PCP verifier;
- budgets I and II;
- "hard length": a YES length at which no budget-j proof circuit beats soundness n^{-10};
- canonical printers;
- H_print: no E-time canonical printer is eventually hard for a fixed j.

## Theorem TALLY-1
**(a) Unconditional eventually-hard E^NP printer.** HC56's record printer R is computable in deterministic time 2^{O(n)} with an NP oracle whose queries have length 2^{O(n)} (the class FE^NP). It prints only canonical proofs π_n, it prints infinitely often, and for every fixed j it is eventually hard. Hence ¬H_print holds unconditionally once E is replaced by E^NP.

**(b) H_print ⇒ E ≠ E^NP.** Let T = {(1^n, i) : R prints at n and π_n(i) = 1}, where i is written in binary with r = n + O(log n) bits. Then T is in E^NP \ E. More strongly, no FE machine computes R's print/skip decision together with its output bits.

**(c) Tally form.** Define Tally(T) by encoding the pair (n, i) as 1^{⟨n,i⟩}. Then Tally(T) is in P^NP and is not in P. So H_print implies that P^NP ∩ TALLY ⊄ P. That in turn implies P ≠ NP, but no implication in the other direction is known.

**(d) Remark (relativized gap).** HIS 1985 and the earlier oracle work it cites (Wilson; Book–Wilson–Xu) give relativized worlds where polynomial-time and exponential-time collapses come apart. A world with P^A ≠ NP^A but E^A = E^{NP,A} would make the HC56 target strictly stronger than P≠NP relative to A. **Pinning that exact oracle statement is OPEN in this note.**

## Proof
**(a) R is computable in FE^NP.** On input 1^n, for every length n' ≤ n and every index j ≤ n', R evaluates three predicates:

1. **YES(n')**: a perfect proof exists. The proof has length 2^{r} and is checked by enumerating all 2^{r} seeds, so this is an NP query of length 2^{O(n)}.
2. **BEAT_j(n')**: some budget-j circuit, of size at most 2^{n^{3/A}} = 2^{o(n)} (or 2^{2^{4b}} in budget I), passes at least n'^{-10} of the tests. Counting the passing seeds exactly is part of the guessed-and-checked witness: enumerate all seeds, evaluate the circuit at t addresses each, and run the 3-CNF. This is an NP query of length 2^{O(n)}.
3. **EXT(n', prefix)**: some perfect proof extends a given prefix. This is an NP query of length 2^{O(n)}.

The hardness index h(n') is the largest j ≤ n' with YES(n') true and BEAT_j(n') false; it is 0 if there is none. h is well defined because hardness at j implies hardness at every j' < j: the budget-j' circuit classes are contained in the budget-j classes, since in budget I depth and modulus are bounded by j, and budget II is fixed.

R prints at n exactly when h(n) > max_{n' < n} h(n'). In that case it writes π_n bit by bit with 2^{r} EXT queries. The total is 2^{O(n)} time and 2^{O(n)} oracle queries.

**R is eventually hard.** U3519 / HC56 §3 give, for each fixed j, infinitely many YES lengths with h ≥ j. So the record values are unbounded, and every printing length past the first record ≥ j has h ≥ j, which means it is hard at j.

**R is canonical.** It prints only at YES lengths (h > 0 requires YES) and prints the lexicographically first perfect proof.

**(b)** If T were in E, the printer "for each i, output T(1^n, i)" would be an E-time canonical printer. Its printing set is decided by T, because a nonempty π_n contains at least one 1-bit, and the skip decision can be recovered by one extra tagged coordinate added to T. It would be eventually hard by (a), contradicting H_print.

**(c)** This is the standard Book tally translation: |1^{⟨n,i⟩}| = 2^{Θ(n)}, so an E^NP computation on (n, i) becomes a P^NP computation on the tally string. The same translation turns membership of Tally(T) in P into membership of T in E. ∎

## What this changes
1. **The target is now located precisely.** MIN-1 showed V ⇒ H_print ⇒ P≠NP. TALLY-1 shows that H_print *implies* that the specific FE^NP printer R has no FE equivalent on its eventually-hard search task. The converse is not claimed: H_print quantifies over all E printers, not only over simulations of R. So the whole HC56 route proves P ≠ NP by way of a **tally separation P^NP ∩ TALLY ⊄ P**. That separation implies P≠NP, but no reverse implication is known.
2. **Self-reference under a marked P=NP collapse (current directive).** Under P=NP, E = E^NP, because the NP queries of length 2^{O(n)} are answered in time 2^{O(n)}. Then R itself is an E printer, so ¬H_print holds. That is HC56's contradiction branch. Unconditionally, R already lives one oracle level up. HC56's Theorem 3 is therefore the padding of "P=NP collapses E^NP to E" applied to one fixed search problem. Sampling, minimax and certificates contribute only V ⇒ H_print.
3. **Consistency with known bounds.** ¬H_print^{E^NP} gives an E^NP language that is infinitely often hard for ACC0[d+14, m0] circuits of size 2^{N^{3/A}}. This matches the known E^NP-versus-ACC0 results of the Williams line. It is a sanity check, not a new bound.
4. **Barrier.** H_print relativizes in the fixed-verifier convention (HC56 oracle test). Combined with (d), any proof of H_print must go beyond P≠NP-strength tools: it must separate E from E^NP *on a tally search problem*, using non-relativizing properties of the ordinary verifier.

## First open arrow
Show that some FE^NP canonical printer that is eventually hard cannot be simulated in FE. H_print implies this for R, and this in turn implies a tally P^NP versus P separation for Tally(T). No route from P≠NP to it is known.

## Next lemma
1. Pin the exact oracle statement for (d) from HIS 1985 §4 and its Wilson / Book–Wilson–Xu citations.
2. Decide whether HC56 can be re-based on a *non-tally* input family to avoid the tally strengthening. One option is printers indexed by an NP-hard instance x instead of by the length n. That would turn H_print into an FP-versus-FP^NP search statement on general inputs, which is equivalent to P≠NP via self-reducibility.

## Cost ledger
- **Discovery:** one padding argument; HC56 §3 re-read; 2 literature searches.
- **Verification:** none independent.
- **SAT instances:** none touched, so there are no N, hash or guard charges.
