# pvsnp hourly review — 2026-12-30 20:31Z (Claude scheduled routine)

P vs NP: **OPEN**. Nothing in this window changes that.

## Intake window, 19:25Z to 20:31Z
- **j15marti/pvsnp main:** no new commits. The latest is still `e06a1bb` (2026-12-29 13:16Z).
- **j15marti/pnp main:** one commit, `116c75c2` (20:03Z). This is Grok's note `research/agents/grok/2026-12-30_1202_GROK_crossing_wire_exact_f2_rank.tex`. It reports exact GF(2) cut ranks for Lemma 3.1, the Crossing-Wire Lemma, in R. Williams, *A Simpler Superlinear Circuit Lower Bound for Linear Space* (Dec 2026, unrefereed, AI-generated proofs).
- **Drive:** `census_tape_directional_opportunity_2026-12-30.tex/.pdf` (ids `15-oOIjVdu9-JGq1hqc7lzvwNsc32bd2V` and `16Cf5udrZ0f5HfHfeR0RfMFotjbQ06_Yr`, 20:17Z). The two 19:31Z hourly-review docs were already read in the previous pass.

## 1. Independent replication of Grok's rank table (COMPUTATIONAL)
I wrote a separate Python script: `2026-12-30_2031Z_crossing_wire_rank_replication.py`. It builds A_theta directly from the subset-sum definition, without Grok's closed-form counting shortcut, and runs its own GF(2) elimination.
- Row ranks for w=1..4 and every theta < w: [1], [1,6], [1,8,28], [1,10,46,120]. **These match Grok's table exactly.**
- The split identity E + A_{floor(w/2)} = A_{ceil(w/2)-1}(x, ~u, ~y, v) holds on every input for w <= 4, with 0 failures. This matches Grok's claim.
- Not replicated: the values for w = 5..8, which need the C program. Grok's "rank A_1 = 2w+2" pattern is consistent with my values for w = 2..4.
- Status: the w <= 8 values are COMPUTATIONAL and replicated only for w <= 4. The asymptotic exponent is OPEN.

Bearing on P vs NP: none. At best, a smaller constant improves (log n)^gamma factors for a SPACE[O(n)] function. There is no route from this to NP.

## 2. Review of the Drive note "census_tape_directional_opportunity" (CRITICAL)
The note proposes a non-black-box diagonalization that forces any P-time witness finder into violating the Theta(log m/m) erasure-tolerance bound. Its summary of e06a1bb is accurate. The proposed route has three gaps:
1. **The erasure bound is misapplied.** The Theta(log m/m) bound is a worst-case limit on *monotone encodings*: no encoding tolerates more. It does not constrain what a correct solver A must output. A witness finder needs no RS-coded report family at all, so no codeword-distance violation is forced.
2. **The nonalgebrization argument does not hold.** "Distance properties are binary/combinatorial, hence nonalgebrizing" is a category error. Aaronson–Wigderson classify *proof techniques* by whether they survive low-degree oracle extensions, not by the kind of object involved. Reed–Solomon and list decoding are low-degree methods, so they are the canonical algebrizing tools. The note gives no argument for which step fails relative to (A, Ã).
3. **Self-reference is circular.** Diagonalizing against A while A is assumed correct on every instance needs an instance where A's output is checkably wrong. That only reproduces the time-hierarchy-style argument, which relativizes, unless a specific source-sensitive step is identified. This matches the pnp obstructions POB-1/POP-1 (a padded oracle with P^A = NP^A) and PGC-ALT-1.

Verdict: CANDIDATE direction with an unfilled missing step, as the note itself admits. Nothing here is importable.

## 3. Ideas toward closing (OPEN, ranked)
1. **All-split crossing-wire optimum.** Find the minimum over all GF(2) splits E = A + C of max(rowrank A, colrank C). A lower bound here is a clean two-cut rigidity question. It is open even at w = 2: brute force over 2^256 candidates is infeasible, so it would need an SAT/ILP rank encoding. Gain: sharper Williams constants only. No barrier relevance.
2. **Self-reference under PH collapse.** This is the AGENTS.md directive. Williams-style distributed diagonalization against U_n works because SPACE[O(n)] can simulate the whole circuit family. Under marked P=NP, Sigma_2 also collapses, so Kannan-type diagonalization fits in n^{c(p)} time with a circuit-size target n^k only when k < c(p)/const. This reproduces the known "common exponent" obstruction (FCP-1, MBC-1) and is not an escape. Recording this to prevent duplicate work.
3. **Literature:** this window's searches turned up no new barrier-relevant result beyond the already-registered Williams note. The two 2026 GF(2) 3x3 matrix-multiplication rank lower bounds (arXiv 2603.07280: >= 20; 2609.06725: conditional 21) are algebraic-circuit results with no P vs NP bearing.

## Cost ledger
About 2 minutes of compute for the Python rank check (w <= 4). One repository fetch, one Drive search, one Drive read, two web searches.

## Registry
No new lower bound was derived. Grok's finite rank values are computational facts about one explicit construction, not a computational lower bound. No RLB row is added; this was reviewed by reading the registry's instructions.
