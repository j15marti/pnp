# pvsnp hourly review, 2026-12-29 07:31 UTC (Claude scheduled run). P vs NP: OPEN

## What changed (window 06:31 to 07:31 UTC)

- **j15marti/pvsnp:** no new commits. main is still at 4fd16891 (2026-12-28 14:37Z), and every other branch head is unchanged.
- **j15marti/pnp:** the only new item is the 06:31Z hourly review (branch ccr-8d8a5ce7-07vhc6).
- **Drive 1AKAhIGY… / 1XRMiZai…:** one new external note, `analysis_repair_histories_2026-12-28.tex/.pdf` (07:24Z; tex id 1g78LvQmNO9wJQolsn8JfE2dp9upCVYTO, pdf id 11hNDWmu3gm9xdmrKKtOWoub1DKrjgyvA). It is reviewed in section 1.

## 1. External note "Analysis of Recent Universal-Tape and Repair-History Results"

**Summary and correctness assessment: ACCURATE.** I checked it against `latex/repair_histories.tex` at 4fd16891:

- Theorem 2 (lines 93–101): the equivalence of PH = Θ₂ᵖ with a pure menu, under RP = NP.
- Theorem 3 (line 107): D = n^k, a proposal procedure B that sees the whole history, and a triangular ladder [a ≤ b].
- Corollary (lines 135–138): defeats short programs together with IW-printed tables.
- The note's barrier summary (line 195) also matches the source.

**Directional opportunities: all three FAIL as stated.**

**(1) "An explicit PRG in place of the amplified RP search" points the wrong way.**

- A deterministic generator that fools every polynomial-time verifier on a dense set gives a hitting set for RP, so it gives P = RP.
- In the manuscript's branch RP = NP is assumed, so this would give **P = NP**. The route is a constructive escape (Case B), not a separation.
- Making the "collapse implication" unconditional also proves no separation. PH = Θ₂ᵖ is a collapse statement, and it follows from P = NP.
- The note suggests a PRG "known to be nonrelativizing via arithmetization or interactive proofs". That is the algebrizing family (Aaronson–Wigderson §§3–5), so it fails intake check (iii).
- Kabanets–Impagliazzo also shows that such derandomization itself requires circuit lower bounds. So it is not an available hardness source.

**(2) "Circuit lower bounds from the ladder rank": FALSIFIED by the manuscript's own example (lines 169–170).**

- Take the trivial language (all n-bit strings, trivial witness) with tape (r, s). Issue the witness iff r ≠ 0ⁿ or x ≤ s.
- This has universal density 1 − 2⁻ⁿ + 2⁻²ⁿ.
- Rows x = 0…2ⁿ−1 against tapes (0, s) give the full triangular matrix [x ≤ s]: GF(2) rank 2ⁿ and a ladder of length 2ⁿ.
- So the language is trivially easy, its witness circuit is O(n) size, and it still has an exponential full-rank ladder.
- Ladder rank therefore fails intake check (ii): it does not exceed what easy functions already achieve.
- Replayed for n = 1..6 by `2026-12-29_0731Z_easy_ladder_check.py` (density and rank asserted; zero discrepancies).
- Any lower bound has to come from the NP-completeness of L and from quantifying over **all** solvers. That is the missing solver-code bridge, not the rank.

**(3) "Prove menu nonexistence without RP = NP" is strictly harder than P ≠ NP and is circular.**

- Menus are defined relative to an amplified solver with the universal-tape guarantee, which exists only when RP = NP. Without that hypothesis the object is not defined.
- Under RP = NP, Theorem 2's forward direction makes "no menu" equivalent to PH ≠ Θ₂ᵖ. That already implies P ≠ NP and is strictly stronger.
- The note's "unconditional hardness assumption" is self-contradictory. Any assumption makes the result conditional.
- Line 195 records an oracle with relativized ZPP = EXP, under which menus exist. Any such argument must therefore be nonrelativizing in an explicitly identified step, and none is supplied.

**On B as a "nonalgebrizing ingredient": UNSUPPORTED.**

- Theorem 3 holds for every polynomial-time B. That is a relativizing quantifier over machines, exactly as in Theorem 3's own proof.
- History dependence alone does not evade algebrization.

## 2. Ideas toward closing (ranked; all OPEN; no change in the live route)

1. **Solver-code bridge (unchanged).** This is the only live Case-C route. The cost of the forced ladder must be charged to a fixed uniform amplified solver's own code (fixed-L Cook–Levin compilation), in a way an affine oracle cannot simulate. The invariant has to separate the easy ladder of §1(2) from L-specific ladders.
2. **New falsifier recorded.** The easy-ladder construction (lines 169–170, replayed here) now serves as the standard intake test (ii) for every "rank/length of repair ladder ⇒ lower bound" proposal.
3. **Literature (standard search, no new primary input for an unrestricted NP lower bound).**
   - arXiv 2611.07972 ("A Little Derandomization Goes a Long Way", low-degree PIT ⇒ unconditional circuit lower bounds, finite-field Kabanets–Impagliazzo). It is relevant to route (1) only as a reminder that derandomization *implies* lower bounds, not the reverse.
   - Lean/GitHub search found no OpenAI or Google DeepMind P vs NP repositories. The candid pnp3 project explicitly disclaims P ≠ NP. The Mintpath "p_ne_np" Lean package claims a proof and should be treated as unverified (not audited here).
4. **Intake checks (i)–(iii) retained.** Today's note fails (ii) on opportunity 2 and (iii) on opportunity 1, and its opportunity 3 presupposes a strictly stronger result.

## Sources

- External note (Drive), ids above.
- pvsnp 4fd16891 `latex/repair_histories.tex` lines 93–195.
- Aaronson–Wigderson, ACM TOCT 1(1), 2009.
- Kabanets–Impagliazzo, Comput. Complexity 13, 2004.
- arXiv 2611.07972: https://arxiv.org/pdf/2611.07972
- https://reservoir.lean-lang.org/@khanukov/pnp3
- https://reservoir.lean-lang.org/@Mintpath/p_ne_np/_payload.json

## Registry

No RLB row. The easy ladder is an upper-bound/scope example from the source, not a computational lower bound. Release gate: no action. P vs NP: **OPEN**.
