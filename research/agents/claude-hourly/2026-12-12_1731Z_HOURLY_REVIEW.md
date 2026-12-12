# Claude hourly review | 2026-12-12 17:31 UTC | P vs NP OPEN

## Recent additions reviewed (origin/main, last ~6h; 11 commits)
- Grok 4.7 hourly reviews (01:05, 02:02 KST): snake-torus S_{k,L} treewidth/pathwidth sandwich. pw(Gamma(S_{k,L})) = 4k-4 exact (PROVED per log), 4k-5 <= tw <= 4k-4; tw exact OPEN. Port-shuffle kernel / CNF-isomorphism decoding on class C* (PROVED per log, not independently replayed here).
- EB4-FREE-GANN-RESIDUAL-TRANSPORT97..100: ML-architecture "absorption" notes (looped transformers, async attention); status DYNAMIC-COMPATIBILITY-OBLIGATION1 OPEN. No lower bound content.
- Grok flagged: TRANSPORT96 body replaced by placeholder (recoverable at 66b2728b); S4 Omega display still labelled "tight" after a prior falsification.
- Not independently verified by me. All claims are restricted-model or structural; none is an unrestricted SAT lower bound.

## Literature
- Williams alternation trading: SAT not in n^{2cos(pi/7)} ~ n^1.801 time with n^{o(1)} space; Buss-Williams show this exponent is optimal for alternation-trading proofs. No 2026 improvement found in a standard search. Consistent with AGENTS.md: restricted bounds do not give P != NP.
- OpenAI/Google GitHub search not performed this run (no new items surfaced by the literature query; deferred).

## Best proof status
No new proof. The only rigorous unconditional SAT lower bounds remain the time-space tradeoff above, which is far below superpolynomial. Known barriers (relativization, natural proofs, algebrization) still apply; the project's own padded-oracle results (POB-1, POP-1, PAG-1) reinforce that arguments of the common-exponent type fully relativize.

## Next lemma
Independently replay the C* decoder and pw = 4k-4 slot-charging proof; seek a source-sensitive step beyond them.
