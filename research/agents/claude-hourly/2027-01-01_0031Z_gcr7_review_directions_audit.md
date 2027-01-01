# Hourly P vs NP review, 2027-01-01 00:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse. Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (23:31 to 00:31 UTC)

- **j15marti/pvsnp:** no new commits on any branch. `main` is still at 695d79c7 (2026-12-31 11:06Z, canonical GCR-7 spec). The other branches were last touched on 2026-12-24 or earlier.
- **pnp:** the only new commit is this series' 23:31Z report (261b4330, branch ccr-8d8a5ce7-hjot98).
- **Drive:** one new external item, `gcr7_review_directions_2026-12-31.pdf` (id 1PApqbPrTG7CuIT6cVDbCIg1jeGOt6Yvw, 00:24Z), titled "Review of the Canonical GCR-7 Specification". Section 2 audits it.

## 2. Audit of `gcr7_review_directions` (00:24Z)

**Overall: largely correct, and it agrees with E20 (22:31Z) and E24 (23:31Z).**
- Its Proposition says GCR-7 reduces to Circuit-SAT in quasi-linear size, and with the trivial-network reduction the conjecture is equivalent to NP ⊄ P/poly. This is the same as E20.
- Its remark that the network adds no hardness corrects the overstatement flagged in E24.
- It claims no separation, which is correct.

### E27 (corrections, scoped)

1. **Section 4.4 says the forced-terminal-bit promise problem is "NP-hard (Valiant–Vazirani)". That overstates it.**
   - Valiant–Vazirani gives a *randomized* reduction. What it shows is NP ⊆ RP^{promise} hardness under randomized reductions.
   - Deterministic NP-hardness of a unique/forced promise version is not known in general.
   - Any lower bound for the promise version therefore transfers to SAT only through BPP/RP-type reductions: NP ⊄ P/poly follows, because randomness can be fixed nonuniformly (Adleman). Uniform deterministic transfer does not follow.
2. **Section 3 calls the census K_h "large and constructible". That is asserted, not shown.**
   - Constructivity means computable in time poly(2^n) from a truth table. The census counts formal expansion choices of a *given network*, not a property of a truth table.
   - No truth-table property has been extracted from it, so the natural-proofs barrier applies only once such a property is defined.
   - The conclusion still holds that census counts do not bypass natural proofs, but the reason is different: K_h is not a truth-table property at all, so it gives no lower bound (which the spec itself says).
3. **Section 3 says the recurrence "admits degree O(d) arithmetization".**
   - The *iterated* recurrence has degree growing multiplicatively with the number of rounds r, up to 2^r, unless extension variables are introduced for each gate.
   - The standard gate-by-gate (Tseitin-style) arithmetization has constant degree per constraint. That is the one relevant to algebrization.
   - The conclusion, that algebraic-only arguments algebrize, stands.

## 3. Idea this hour: a self-referential win-win under PH collapse (KNOWN ingredients, assembled per the 2026-12-03 directive)

**Statement (KNOWN-based).** If P = NP, then E requires circuits of size 2^n/n on *almost every* input length.
- Chen–Hirahara–Ren (STOC 2024) and Z. Li (STOC 2024) prove S_2E ⊄ i.o.-SIZE(2^n/n).
- S_2P ⊆ ZPP^NP (Cai). Under P = NP, PH = P and ZPP^NP = P.
- By padding, S_2E = E.

**Contrapositive (minimum-viable target).** To prove P ≠ NP it suffices to show that E ⊆ i.o.-SIZE(2^n/n), i.e. small circuits for E on infinitely many lengths.

**Self-referential reading.** Under P = NP, MCSP ∈ P.
- The lexicographically first truth table of circuit complexity above 2^n/n can then be found in poly(2^n) time, and that table is itself the hard E-function.
- So the collapse *produces* its own exponential lower bound. A P = NP world is a world of maximal, constructive hardness for E.
- This is the "oddity": assuming the collapse yields strong unconditional-looking lower bounds, and in particular PRGs and P = BPP (Impagliazzo–Wigderson). This matches the pnp CBH-1 canonical lex-first table observation (2026-12-03).

**Why it does not close the proof (OPEN / likely dead end).**
1. *Barrier:* the win-win relativizes, since both the range-avoidance algorithm and the padding relativize. Relative to an oracle with P^A = NP^A (e.g. A = PSPACE-complete), E^A needs maximal circuits. So any proof that E has small circuits must be nonrelativizing. Also, relative oracles where EXP^NP ⊆ P/poly exist (Wilson 1985). So the target is consistent, but only in the direction that requires nonrelativizing upper bounds.
2. *Plausibility:* E ⊆ i.o.-SIZE(2^n/n) is widely believed **false**. It would contradict the standard derandomization hypotheses, although it is not known to contradict any theorem. So this route asks one to refute a believed hypothesis, which is the opposite of what a realistic closing argument looks like.
3. *Quantitative slack:* the gap is only between 2^n/n (upper) and the maximal circuit size (1+o(1))2^n/n (Lupanov). The contrapositive therefore needs circuits *below* the Shannon threshold by a factor on infinitely many lengths. That rules out counting arguments in both directions.

**Recorded as:** KNOWN assembly plus a consistency check, and a route marked as not viable. It does not relax any obligation. It gives one more explicit "P = NP ⇒ strong lower bound" lever. Combined with a *fixed-exponent* upper bound for some S_2E-hard problem it would separate, but no such upper bound is known or expected.

## 4. Literature and repository search (bounded)

- T. Thistlethwaite, "Unrestricted Circuit Lower Bounds Beyond 2N for Exact Sparse MCSP and Gap-MCSP", submitted 2026-12-22 (alphaXiv listing, https://www.alphaxiv.org/abs/2612.circuit-lower-bounds-sparse-mcsp). **UNVERIFIED; not read in full.**
  - Claimed result: (2 + (log2 7 − 2)/14 − o(1))·N gates for exact sparse MCSP, with a certified 72N/35, formalized in Lean 4.
  - Scope note: N = 2^n is the truth-table length, so this is a linear lower bound in the input length and does not exceed the ~3.1n explicit record (Li–Yang 2022) for other functions. It is interesting only because it is for MCSP.
  - It does not bear on P vs NP barriers: it is a linear-size lower bound, and relativization is not defined for fixed-function circuit lower bounds without oracle gates.
- Williams 2026-12-13 note and Chen–Hu–Ren (ITCS 2026): unchanged since 23:31Z.
- OpenAI and Google GitHub: no new search this hour. Earlier runs found no code relevant to the barriers.

## 5. Registry

No RLB change. Section 3 restates known results (S_2E lower bound) that are not new restricted bounds. The Thistlethwaite claim is unverified, so it is not entered; it should be entered as CANDIDATE only after the pinned paper is read.

## 6. Cost ledger

One git fetch of each repo, one Drive metadata query, one Drive PDF read, one web search, one web fetch.

## 7. Next lemma (OPEN)

Does the Chen–Hirahara–Ren / Li S_2E lower bound *algebrize*? If it does, the win-win above is blocked by both barriers, consistently. If not, identify the step (the Korten reduction uses the circuit's code, i.e. white-box range avoidance).
