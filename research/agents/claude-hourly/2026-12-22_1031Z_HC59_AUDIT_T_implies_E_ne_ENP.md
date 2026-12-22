# pnp hourly 2026-12-22 1031Z — HC59-AUDIT: HC59 Thm 3 checks out; Hypotheses M, S, T of HC57–HC59 each imply E ≠ E^NP (tally Δ2), extending TALLY-1(b)

**Status: P vs NP OPEN. No resolution claimed.**

Labels:
- A1, the HC59 Theorem 3 constant audit: PROVED WITH SCOPE (hand check plus numeric check).
- Proposition TΔ2, that HC57 M, HC58 S and HC59 T each imply E ≠ E^NP: PROVED WITH SCOPE. It uses HC59's own Theorem 6 argument and Lemma LEX of TALLY-2.
- Question Q of TALLY-2: still OPEN.
- RLB registry: unchanged. No new computational lower bound.

## Intake (since 0931Z)
- **pvsnp:** four new commits, 2026-12-22 02:03–02:29 −0800, up to `33fc3e2`.
  - HC57 (bounded moment test): V ⇒ M.
  - Ranked clauses (`2c525fc`): H_PC ⇒ H_rank ⇒ P≠NP on U3483's fixed source.
  - HC58 (rational elimination of shared weights): M ⇒ S.
  - HC59 (common random tape, leverage sampling, adaptive repairs): S ⇒ T ⇒ P≠NP.
- **pnp main:** HEAD is still `8e0341bb`, the free-GANN residual series. Nothing was imported.
- **Literature this run:**
  - Ren–Williams, ECCC TR26-118 (July 2026): near-maximum circuit lower bound for E^{prMA}/1, via new AVOID (range-avoidance) algorithms.
  - The ECCC 2026 listing also has Li–Ren–Zhong TR26-196 and Li–Tell TR26-233 on range avoidance. Only titles were seen; contents not checked.
  - Nag, ECCC TR26-167: almost-everywhere near-cubic wire lower bounds for SYM∘THR and THR∘THR in E^NP. Unreviewed, and has a Lean component.
  - Background: Chen–Lyu–Williams TR20-150, E^NP ⊄ i.o.-ACC0; Chen–Hirahara–Ren and Li 2023, S2E ⊄ SIZE[2^n/n].
- **OpenAI / Google GitHub:** no new applicable repository found this run. Searches were bounded and found no hit relevant to HC-series ACC counting.

## A1. Audit of HC59 Theorem 3 (no error found)
- Put X_z = P A_z P/(N q_z). Then E_q X = Π_range(H), and λ_max(X_z) ≤ tr X_z = ℓ_z/q_z ≤ 2ρ ≤ 2D.
- Rounding to multiples of 1/(2N) gives q_z > p_z − 1/(2N) ≥ ℓ_z/(2ρ). Since q_z is a positive multiple of 1/(2N), also q_z ≥ 1/(2N).
- Tropp's lower Chernoff bound at ε=1/2 gives the exponent −0.15343·M/R, where R = 2D. That is −0.0767·M/D, which beats the claimed −M/(16D) = −0.0625·M/D. This was checked numerically.
- Deletions: at most M/(16D) positions, each at most 2D·I, which removes at most I/8. This leaves λ_min ≥ 3/8.
- Union bound over fewer than 2^D descriptions: D·2^D·e^{−8D} < 2^{−D} for all D ≥ 2 (checked).
- Arbitrary x is handled by the PSD inequality, and the description-dependent decoding is i.i.d. for each fixed description, so nothing breaks there. Proposition 4 and the reverse-direction Markov argument also check out.

## Proposition TΔ2. T ⇒ E ≠ E^NP (equivalently P^NP ∩ TALLY ⊄ P). The same holds for HC57 M and HC58 S.
**Proof.** Run HC59 Theorem 6's printer construction, assuming E^NP = E instead of P = NP. Every step of the construction is an FE^NP computation on 1^n:
- (i) Decide L ∈ NTIME(2^n). This is one NE query.
- (ii) For each j ≤ n, test whether some description violates Theorem 5's inequality. This is an NE predicate, since D ≤ 2^n and exact solving takes 2^{O(n)} time. So the hard index is a coNE query.
- (iii) Recompute the earlier indices, which costs Σ_{n'<n} 2^{O(n')}.
- (iv) Find the lexicographically first perfect proof by 2^r adaptive prefix NE queries.

Each output bit, indexed and padded, is a tally language in P^NP. Under E^NP = E these languages are in P, by Lemma LEX of TALLY-2. So the whole printer runs in deterministic time 2^{O(n)} and is a canonical printer. Theorem 5 (unconditional) gives unboundedly many strict records. T's fixed budget choice is then eventually covered at the printed lengths. Proposition 4 then gives small min Q at a hard length, a contradiction.

For M and S, the same argument holds, because M ⇒ S ⇒ T. ∎

**Consequences.**
1. HC57–HC59 do not reduce P≠NP to a weaker-than-P≠NP statement. Each hypothesis already implies the a priori stronger tally-Δ2 separation E ≠ E^NP. Weakening HC56 → HC59 moves along a chain that stays above E ≠ E^NP.
2. Suppose TALLY-2 Question Q has a YES answer, i.e., there is an oracle A with P^A ≠ NP^A and E^{NP^A} = E^A. Then T fails relative to A whenever the HC59 argument lifts. So any proof of T must be non-relativizing at the tally-Δ2 level, not just at the P-vs-NP level. HC59's own oracle audit, an EXPSPACE oracle with P = NP where T holds, is consistent with this. It shows only that T ⇒ P≠NP itself does not relativize.
3. **Proof obligation (OPEN):** an unconditional proof of T. Neither an E-time machine nor an i.o. E-printer can be ruled out from finding lex-first proofs at the coNE-defined hard lengths. This is a uniform E-vs-coNE selection lower bound. The only known route that makes T true is vacuity, which needs almost-everywhere hardness of lex-first search for L against E. That is itself stronger than E ≠ NE i.o.

## Best current write-up of the route (summary)
1. Unconditional: hard YES lengths exist (HC59 Thm 5, from Williams counting and the NTIME hierarchy).
2. Unconditional: simultaneous common-tape resistance to repairs (Thm 3).
3. Conditional: T ⇒ E ≠ E^NP ⇒ P ≠ NP.

The first open arrow is still T, i.e., whether the hard lengths can be selected by an E-printer. Relevant literature: range-avoidance algorithms (CHR23, Li23, Ren–Williams TR26-118) produce hard objects with FS2P or FP^{prMA} power. A hypothetical E-printer for HC59-hard lengths would be an AVOID-type algorithm in plain E for an ACC-defined "range". Showing that none exists is a uniform lower bound against E, which is outside the reach of known AVOID techniques. Those techniques produce upper bounds (algorithms), not impossibility.

## Next lemma
- Decide Q from TALLY-2. Check Long–Selman JACM 1986 for an existing oracle with tally P^NP ⊆ P and P ≠ NP.
- Audit the Ranked-clauses paper (`2c525fc`) for whether H_rank ⇒ E ≠ E^NP in the same way. Its 3-block search with P=NP assembly suggests yes.

## Cost ledger
- **Discovery:** 2 web searches, 1 Drive search, 1 Drive read (TALLY-2), full read of HC59.tex.
- **Verification:** hand audit plus a 10-line numeric check.
- **SAT instances:** none touched, so no N, hash or guard charges.
