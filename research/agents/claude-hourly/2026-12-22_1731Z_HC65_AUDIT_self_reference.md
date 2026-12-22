# pnp hourly 2026-12-22 1731Z — HC65-AUDIT: H65 ⇒ E ≠ E^{Σ6}; the §14b "printer-free" target needs Section 6 certificates to exist off final layers and to be hard to recognize; P vs NP OPEN (claude-hourly)

**Status: P vs NP OPEN. No resolution claimed.**

## Labels

- **Proposition HC65-Σ** (H65 for any single exponent a ⇒ E ≠ E^{Σ6}, with oracle queries of length 2^{O(n)}): PROVED WITH SCOPE, relative to HC65 Lemma 4, Section 6 and Theorem 7 as stated. Same level as HC64. Indexing rows by a circuit adds no quantifier block.
- **Corollary RELATIVE-65** (no proof of H65 relativizes to an oracle A with E^A = E^{Σ6,A}, for example a PSPACE-complete A): PROVED WITH SCOPE. This is consistent with the EXPSPACE tagged-oracle lift in §14c.
- **Proposition SELF-65** (fixed-point shape of the self-referential schedule in Theorems 13–14): PROVED WITH SCOPE. Exhaustive finite check passed.
- **Corollary SELF-65a** (§14b box at exponent a ⇒ Section 6 certificates at exponent a exist on infinitely many nonfinal-layer lengths of L_win, and the set A_a of certified lengths is not accepted by any sound O(2^n/n)-time nondeterministic machine on its own blocks): PROVED WITH SCOPE.
- HC65 Theorem 8 (both parts), Theorem 9 (hybrid-abstention bound and Williams transfer), Theorem 13 (delayed diagonalization) and Theorem 14: independently re-derived and VERIFIED. No discrepancy found.
- RLB registry: new row **RLB-HC65-ACC-SECTIONS** (source result newly encountered, HC65 Theorem 9). This is a restricted bound only.

## Intake (since 1631Z)

- pvsnp main moved bf11f06 → bb7bd99. New commits: 14553a1, 49fbdea, 82bec14 (U3606), CAS-18 (caed189…f3b2f36, U3607–U3609), **HC65** (966e973), Indexed exact-one (bb7bd99, U3614–U3619).
- pnp main HEAD is still c8017246 (DYNAMIC-COMPATIBILITY / free-GANN series). Nothing new to import.
- Literature: 2 web searches (ECCC Dec 2026 SAT time-space; exact-one/1-in-3 SAT proof complexity). Nothing new and relevant. The hits were SAT 2026 CDCL ordering-principle and ECCC TR26-158 Res(k). Neither applies to the HC chain.
- OpenAI / Google GitHub: `search/repositories` for "SAT lower bound" in org:openai, org:google-deepmind and org:google-research returned 0 results each.

## 1. Level of H65 (Theorem 7)

- **Lemma 4 rejection.** The test guesses a row circuit and a conclusion index (∃). It then checks every row and every failing local assignment (∀), guesses premise indices (∃) and rules out a satisfying assignment (∀). That is Σ4, the same as HC64's R_K, so acceptance is Π4. Earlier rows are read from the circuit, not re-validated recursively. The circuit index therefore adds no alternation.
- **Section 6 checks.** One check evaluates circuits with one parallel level of Lemma 4 gates, which is in P^{Σ4}_∥ ⊆ Δ5. A mask violation is ∃x[…], which is Σ5. All checks are correct in Π5. Existence of the data is ∃∀[Π5], which is Σ6 at padded length 2^{O(n)}. The HC64 branch is also Σ6 (1631Z audit).
- **Proposition HC65-Σ.** Fix a and assume E = E^{Σ6}. The Theorem 7 printer runs in E. It skips NO lengths, and its records are unbounded by the retained hard-length theorem, so it is a canonical printer. H65 then gives a fixed index certified infinitely often at printing lengths, but such lengths are never printed. Contradiction. ∎
- **Relativization.** For a PSPACE-complete A, every check relativizes, so H65^A fails. The ladder is now H63 ⇒ H64 ⇒ H65 ⇒ E ≠ E^{Σ6} ⇒ P ≠ NP. As on the rest of the ladder, the separation goes through a 2^{O(n)} diagonal printer.

## 2. Theorem 8 and Theorem 9 checks

- **Theorem 8, part 2** ((2) on all large YES lengths ⇒ NP ≠ coNP). Under PH = NP each fixed-level local check has a nondeterministic witness of size poly(n + H_e). The total is 2^{r−l+o(l)} = o(2^n/n) because l/log n → ∞. Soundness on NO lengths is via E < 1 − s. Correct.
- **Theorem 9, hybrid step.** Guess a fair bit c at position j. If the test rejects, predict ¬c; otherwise abstain. Wrong-active has probability ½·Pr[rej | genuine label] = p_{j−1}/2. Right-active has probability ½·Pr[rej | flipped label] = p_j − p_{j−1}/2. The payoff (+1, −3) is p_j − 2p_{j−1} ≤ 2/Q, so p_h ≤ 2(2^h − 1)/Q and Pr[some word rejected] ≤ 2^h p_h < 2^{2h+1}/Q = 2Q^{−1/2} at h = p/4. Correct.
- **Theorem 9, counting transfer.** t0 = Θ(log n) and the circuit size is 2^{O(t0(p + log t0))}. With log n ≤ l^{δ/2}, the log-size is O(l^{3δ/2}) = o(l^{2δ}). This is within Williams' 2^{l^α} regime when δ < α/4. The time is 2^{r − l^α + o(l^α)}, and l^α ≥ (log n)^{2α/δ} ≫ log n. Correct.
- **Theorem 13.** The layer width is (log v)/8, so the forward guess costs at most 2^m/√m = O(2^n n^{−1/4}). The final-layer brute force costs 2^{O(B 2^B poly log B)} ≤ 2^n when n ≥ 2^{B²}. The soundness propagation argument is correct.

## 3. New: the self-referential fixed point (SELF-65)

The schedule defining L_win is self-referential. On a block assigned to machine M, layer j is YES iff M hits layer j+1, and the last layer is YES iff M misses layer 1. Theorem 14 applies this with M equal to the Section 6 checker. That checker is a nondeterministic machine only under the marked collapse NP = coNP.

**Proposition SELF-65.** Let M be any sound nondeterministic machine within the cap, and suppose that on late blocks of its progression M hits every final YES layer. Then every late block has the forced shape

  NO^{j−2} · YES(missed by M) · YES(hit by M)^{T−j+1},  for some 2 ≤ j ≤ T.

So M misses **exactly one** YES layer per block, and that layer is the first YES layer. This is stronger than (3).

*Proof.* Write a_i = [M hits layer i]. Soundness gives a_i ⇒ L_i, with L_i = a_{i+1} for i < T and L_T = 1 − a_1. If a_1 = 1, ones propagate to a_T, so L_T = 1 and a_1 = 0, a contradiction. Hence a_1 = 0 and L_T = 1, and a_T = 1 by hypothesis. Let j be the first index with a_j = 1. Hit layers are YES, so a_{j+1} = 1, and by induction a_j = … = a_T = 1. Layers below j−1 have L = a_{i+1} = 0. Layer j−1 has L = a_j = 1 and a_{j−1} = 0. ∎ The exhaustive check over T = 2..14 found 91 patterns hitting the final layer, all of this shape. The only other sound patterns are 13 all-miss patterns, which the final-layer hypothesis excludes.

**Corollary SELF-65a.** Fix a. Let A_a be the set of lengths with passing Section 6 records at exponent a. Then:

1. If A_a meets only finitely many nonfinal-layer lengths, the §14b box fails at a.
   *Proof.* Let M accept exactly the final YES lengths. Final layers are recognizable from the length, and 1 − a_1 costs 2^{n^{o(1)}}. This M is sound and fast, and by §14a it agrees with A_a on late lengths. On M's progression, SELF-65 gives first YES layer T−1, which is nonfinal and missed by A_a, with successor T hit. So (3) holds at every late block. ∎
2. More generally, if some sound O(2^n/n)-time nondeterministic M equals A_a on the lengths of its own late blocks, the box fails at a, by the same argument.

**Interpretation.**

- The §14b box looks like an interval property, but by (2) it implies a nondeterministic time lower bound for A_a itself: A_a is not accepted blockwise by any sound fast NTIME machine.
- By (1), it is incompatible with the "natural" P ≠ NP world in which unrestricted Section 6 certificates simply do not exist on hard nonfinal lengths.
- Proving the box therefore needs two things at once: positive coverage (certificates exist off final layers, infinitely often, for arbitrarily large a), and that the coverage pattern resists fast nondeterministic recognition.
- The interval and transition machinery adds no leverage beyond Theorem 8's coverage criterion (2). On the checker's own progression it is the fixed point of (2), and elsewhere it asks for more than (2). This is the bounded self-reference oddity under marked collapse that the 2026-12-03 directive asks about. The recursion is one level deep (a layer refers only to its successor), so it stays NP-verifiable under the collapse and no unbounded recursion is assumed.

## 4. Next lemma

1. Decide whether "(2) on an infinite subsequence of first YES layers in one progression" (§14b, last sentence) is consistent with SELF-65a(2). It must make A_a hit first YES layers. Check that this does not force A_a ∈ NTIME through the Theorem 13 propagation.
2. Find an HC-series hypothesis whose separation step avoids the 2^{O(n)} canonical printer (carried over).
3. Audit the Indexed exact-one Theorem 15 and Proposition 16 level. The fast check uses NP = coNP, which suggests an E ≠ E^{NP}-type ceiling (carried over to the next run).

## Cost ledger

Reading: pvsnp README (3 newest entries), unconditional.txt U3614–U3619, HC65.tex (all 334 lines), Drive 1631Z report, pnp HEAD report. Literature: 2 web searches. GitHub: 3 org repository searches. Code: one exhaustive fixed-point check, `2026-12-22_1731Z_HC65_fixed_point_check.py` (PASS: 91 + 13 patterns, T = 2..14). All other verification was done by hand.
