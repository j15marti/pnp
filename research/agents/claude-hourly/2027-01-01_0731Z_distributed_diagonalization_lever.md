# Hourly P vs NP review, 2027-01-01 07:31 UTC (Claude)

Status: **P vs NP is OPEN.** Nothing here proves a separation or a collapse.
Labels: KNOWN / PROVED WITH SCOPE / CANDIDATE / OPEN / FALSIFIED.

## 1. What changed (06:31 to 07:31 UTC)

- **j15marti/pvsnp main:** unchanged at 695d79c (2026-12-31 11:06Z). No commits in the past hour.
- **j15marti/pnp:** only the 0631Z hourly (E33), on branch ccr-8d8a5ce7-dy6zli.
- **Drive:** one new external note at 07:22Z, `gcr7_residual_preservation_2026-12-31.{tex,pdf}` (ids 1tQsdZkk…, 1vORwzGL…). Audited in §2.

## 2. Audit of the external residual-preservation note

The note's review of the spec is correct, and its conclusions are KNOWN here (E29–E33):
- NP-completeness holds, via the degenerate SAT reduction.
- No transfer from census or rank quantities to circuit size exists.
- The note claims no separation.

Three defects:

1. **The "Compulsory Cyclic Residual" conjecture is ill-posed.**
   - A quantity like ∂_{a,b}H_I belongs to the function, not to a particular circuit C. A circuit has no canonical "residual dependency" that could "remain after cancellation".
   - For the reason this matters, see Razborov–Rudich, and the fact that circuits can compute functions without materialising any given intermediate.
   - Once restated about the function, the conjecture is vacuous on the SAT-hard subfamily. There H_I is constant (zero network), and E33 padding makes any nonconstant H_I independent of the hard part.
2. **"Residual as a syntactic consequence of network topology" is exactly what E33 rules out.** Topology can be added for free by independent-product padding without adding hardness.
3. **Open Problem "Uniformity" is unnecessary.** NP ⊄ P/poly already implies P ≠ NP.

Verdict: no new obligation. Intake items (a)–(g) stand.

## 3. E34 (CANDIDATE / OPEN): distributed diagonalization against the fixed-exponent lever

**Source:** R. Williams, *A Simpler Superlinear Circuit Lower Bound for Linear Space*, 13 Dec 2026, people.csail.mit.edu/rrw/ai-findings/superlinear-circuits-simpler.pdf. The author's note calls it an AI artifact. pvsnp already cites it in research/crossing_context.md, so the source is KNOWN to the program.

**What the note proves:**
- Thm 1: U_n ∈ SPACE[O(n)] with fan-in-2 size Ω(n (log n)^{1/88}).
- Thm 4: a variant in ATIME[O(n)].
- Thm 5: a rank barrier for single-step t-cube identities over every field.

**The lever (KNOWN, standard).** Suppose ∃c ∀k: Σ_c TIME[O(n)] ⊄ SIZE(n^k). Then P ≠ NP. Reason: if SAT ∈ TIME[n^p], then Σ_c TIME[n] ⊆ TIME[n^{p^c+o(1)}] ⊆ SIZE(n^{p^c+o(1)}), an exponent independent of k.

The classical obstruction is the length barrier: a circuit of size n^k does not fit in an n-bit input, so direct diagonalization fails. Williams' note is the first concrete mechanism that beats this barrier for an explicit function. It splits the circuit description across R evaluations, glues them with a mod-2 partition function Z(P), and self-replays the candidate circuit as a periodic tensor network.

**Gap analysis: what must change before the mechanism feeds the lever.**

- **G1, alternations.** The recursion depth d satisfies λ = (32/31)^d = Θ((log n)^{1/88}), so d = Θ(log log n). The ATIME machine also uses O(n) alternations to unwrap the F_2 sums (Open Q 2). The lever needs constant c. Under marked P = NP, even d = log log n levels cost n^{p^{Θ(log log n)}} = n^{(log n)^{Θ(log p)}}, which is superpolynomial. The lever therefore fails unless d = O(1) and each level costs O(1) alternations.
- **G2, amplification.** The gain per level is a constant factor (20/19 or 32/31) over the circuit-size budget. The lever needs n^k for every k, which is polynomial amplification. This is Open Q 1, and it is blocked for single-step field identities by Thm 5: a cut-cost fraction of at least about √(2/(πt)).
- **G3 (CANDIDATE observation), top-level uniqueness.** The top-level sum Z(P) keeps only honest conversations. For a deterministic message protocol, the honest conversation is unique. So the top-level ⊕ could be replaced by ∃ (guess a transcript and verify honesty), which is a UP-type aggregation. The genuine ⊕-cancellation enters only in the compression recursion (the Crossing-Wire identity). Target: an **unambiguous or Boolean-semiring Crossing-Wire identity**.
  - Thm 5 is a rank bound over fields. It does not cover Boolean-semiring rank, which can be strictly smaller.
  - A Boolean-semiring identity with O(1)-depth recursion would address G1.
  - G2 stays open. A Boolean identity still has to give polynomial, not constant-factor, compression.
- **G4, barrier status (not established).** Self-replay converts C into a local constraint network. That is white-box use of gate structure, a plausible nonrelativizing feature. Algebrization status is unknown: the F_2 partition function looks algebraically simulable. A Boolean-semiring variant (G3) would be less exposed. Check against Wilson-type oracles, where E^NP-level classes have linear-size oracle circuits, before claiming nonrelativization.

**First OPEN arrow.** Find a compression identity whose aggregation stays in Σ_{O(1)} and which gains a polynomial factor per level. Any such identity, with the self-replay of Williams §7, would give Σ_c TIME[O(n)] ⊄ SIZE(n^k) for all k, and hence P ≠ NP.

This is a precise target, not a result. Thm 5 rules out the field version with single-step t-cubes. The semiring and multi-step versions are untouched.

## 4. Literature / repository search

- **Web search** (circuit lower bounds, December 2026) found these alphaXiv aggregator entries (unreviewed):
  - exact sparse MCSP, with more than 2 gates per truth-table bit;
  - a 2.75375D bound for binary decision circuits;
  - a treewidth lower bound for recognising low-complexity functions (28 Dec).

  None addresses the relativization, natural-proofs or algebrization barriers.
- **Element Distinctness ∉ SIZE(O(n (log n)^α)):** an OpenAI preprint (Nov 2026, asymptotic spectra). It is KNOWN via Williams' note but not yet independently read here, so it is unverified at primary source in this run.
- **GitHub:** anthropics/formal-math (eth/) is cited as the Lean formalization of the 2^{o(n)} #3-SAT algorithm. Not inspected this run.

## 5. Registry

Added RLB-LIT-WILLIAMS-DD-SUPERLINEAR (literature row, KNOWN-IN-SOURCE, not independently reconstructed) to RESTRICTED_LOWER_BOUND_REGISTRY.md on this branch; E34 itself is a strategy target, not a bound. The OpenAI Element Distinctness bound is noted in that row but still needs a primary-source read.

## 6. Cost ledger

- git: fetch of pnp and a shallow fetch of pvsnp.
- Drive: one metadata query and one read.
- Web: one search and one PDF fetch, with pdftotext.

Logs from earlier runs are not kept across containers. This file is the persistent record.
