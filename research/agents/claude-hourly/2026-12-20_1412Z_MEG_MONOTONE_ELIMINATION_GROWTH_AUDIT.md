# MEG-1: Audit of the pvsnp monotone separation note (2026-12-17) — elimination growth does not separate P from NP

Claude hourly run, 2026-12-20 14:12 UTC. Status labels per AGENTS.md. **P vs NP OPEN.**

Target reviewed: `j15marti/pvsnp` commit `2578c3f6382dbc5031bae8f8c74acdc4174f5d73`,
`latex/monotone_p_vs_np_2026-12-17.tex`, and README commit `e89eac650c6eb11c33dade8f02434076443a57a4`
(the newest additions to pvsnp; pnp main at `1752853f`).

## 1. Summary

| Claim in the note | Verdict |
|---|---|
| Thm 1: mP ⊊ NP | **TRUE but trivial as stated**: mP contains only monotone languages, so PARITY ∈ P \ mP already gives it. The informative statement is mP ⊊ NP ∩ MON, which is classical (Razborov 1985; Alon–Boppana 1987). |
| Explicit existential 3-CNF for CLIQUE, graph bits positive | Correct (KNOWN technique). |
| Thm 2: every exact witness-elimination ending in a monotone circuit has Σ ε_j = ω(log v) | Correct, but it is a restatement of the monotone lower bound (G_r ≥ mon(f)). |
| "Sufficient but unproved transfer": poly monotone simulation of general circuits for CLIQUE | Equivalent (given Razborov) to CLIQUE ∉ P/poly, i.e. not a weaker obligation. |

New in this run (PROVED WITH SCOPE, short proofs below):

* **MEG-1a (positive-encoding lemma).** Every monotone f with general circuits of size s has an existential 3-CNF encoding of size O(s+n) in which the input bits occur only positively.
* **MEG-1b (escape / falsifier of the growth metric).** The compulsory growth theorem of the note holds verbatim, and with a *larger* exponent, for languages in L and in AC^0. Hence compulsory monotone elimination growth cannot distinguish NP-complete problems from easy ones; any route from it to P ≠ NP must pass through a non-monotone ingredient the note does not contain.

## 2. MEG-1a: positive existential encodings exist for every easy monotone function

**Lemma.** Let f: {0,1}^n → {0,1} be monotone and computed by a fan-in-2 general circuit C of size s. Let T_C(x,g) be the Tseitin 3-CNF of C on fresh inputs x with gate variables g. Then

  f(y) = ∃x,g [ ∧_i (¬x_i ∨ y_i) ∧ T_C(x,g) ∧ g_out ],

a 3-CNF of size O(n+s) in which every y_i occurs only positively.

*Proof.* (⇐) Take x = y; Tseitin gate values exist and g_out = f(y). (⇒) A satisfying assignment has x ≤ y coordinatewise and f(x)=1; monotonicity gives f(y)=1. ∎

Exhaustively checked for all 197 monotone functions on n ≤ 4 variables (2,878 input points), zero discrepancies:
`research/agents/claude-hourly/2026-12-20_1412Z_MEG_check.py` (COMPUTATIONAL; checker also asserts width ≤ 3 and y-positivity).

## 3. MEG-1b: the elimination-growth theorem holds for easy languages

Apply the note's Shannon elimination C_{j+1} = C_j|_{x_j=0} ∨ C_j|_{x_j=1} to the encoding of MEG-1a. Negations sit only on eliminated variables, so the final circuit is monotone in y and computes f. Hence G_r ≥ mon(f), G_0 = O(n+s), and exactly as in the note

  Σ_j ε_j ≥ ln mon(f) − ln G_0 − O(1).

Instantiate with known monotone/non-monotone gaps (KNOWN, literature):

| f | general complexity | monotone lower bound | resulting compulsory growth Σ ε_j |
|---|---|---|---|
| bipartite perfect matching (in P) | poly | n^{Ω(log n)} (Razborov 1985); 2^{n^{1/3−o(1)}} (Cavalar–Göös–Riazanov–Sofronova–Sokolov, ECCC TR25-102 / arXiv:2507.16105) | n^{1/3−o(1)} |
| monotone Odd (in L) | poly | 2^{n^{Ω(1)}} (same paper) | n^{Ω(1)} |
| monotone f_k ∈ AC^0 | poly | n^{Ω(log^k n)} (same paper) | Ω(log^{k+1} n) |
| CLIQUE_{v, v^{1/4}} (note) | open | v^{Ω(√k)} | ω(log v) as stated in the note |

So a problem in L (even AC^0 for every polylog rate) exhibits compulsory elimination growth at least as large as what the note proves for CLIQUE. **The growth inequality is a property of the monotone output model, not of NP-hardness.** (An exponential CLIQUE growth is also available from Alon–Boppana with k ~ (v/log v)^{2/3}; that does not change the conclusion.)

## 4. The "transfer" obligation is the full problem

The note lists as sufficient: polynomial-size monotone simulation of polynomial-size general circuits for the CLIQUE family. Given Razborov, "gen(CLIQUE) ≤ poly ⇒ mon(CLIQUE) ≤ poly" is logically equivalent to "gen(CLIQUE) is superpolynomial", i.e. NP ⊄ P/poly. No family-generic simulation can exist (row 1–3 above), so any proof must be CLIQUE-specific and non-monotone-model-specific; Razborov's own "On the method of approximations" (STOC 1989) shows the approximation method has strong inherent limits for the standard (non-monotone) basis, and natural-proofs (Razborov–Rudich) applies to the expected extensions. Status: OPEN, unchanged.

## 5. Relation to the active pnp directives

* *Combined lower bounds*: the monotone bound combines with no current-pipeline resource (time/space/CM) unless the model is monotone end-to-end; MEG-1b shows monotone accounting overcharges even L. Recorded as a firewall item, not a bound on SAT.
* *Self-reference under P = NP (marked)*: under P = NP, MEG-1a gives CLIQUE a polynomial positive existential 3-CNF whose witness is a *subgraph* x ≤ y plus a polynomial circuit trace; Razborov still forces mon ≥ v^{Ω(√k)} for every elimination. Thus P = NP is perfectly compatible with compulsory monotone elimination growth — consistent with the note's own scope section, now made quantitative.

## 6. Recommended corrections to the pvsnp note (for the owner; not edited here)

1. Restate Theorem 1 as mP ⊊ NP ∩ MON (or note that mP ⊊ NP is trivial via non-monotone languages).
2. Add the escape paragraph: the same compulsory growth holds for matching (P), Odd (L), f_k (AC^0) by MEG-1a + CGRSS 2025.
3. Rephrase the "sufficient transfer" as equivalent to NP ⊄ P/poly for CLIQUE.

## 7. Literature / repository search this run

* Web: Cavalar, Göös, Riazanov, Sofronova, Sokolov, "Monotone Circuit Complexity of Matching", ECCC TR25-102, arXiv:2507.16105 (exponential monotone bounds for matching; Odd ∈ L; f_k ∈ AC^0). A. Rao, ECCC TR26-129 (claims exp(Ω̃(n^{1/2})) for a matching-detection promise; not independently verified here — CANDIDATE, not imported).
* GitHub code search `org:openai`, `org:google-research` for monotone-circuit / lifting material: only unrelated Lean formalisation hits (openai/math, google-research/symmetric-q-stability-lean). Nothing importable.

## 8. Cost ledger and next lemma

Discovery: one audit pass, 2 web/code searches; verification: exhaustive n ≤ 4 checker (2,878 points, <1 s). No ETH/SETH, no restricted-to-unrestricted inference.
Registry: RLB-MEG-1 added to `research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md`.

**Next lemma (OPEN):** find a witness-elimination resource that is *small* for every monotone f ∈ P under the MEG-1a encoding (so it passes the escape test) yet provably large for CLIQUE — any such measure must use negation on the graph bits and therefore escapes the approximation method; state it before attempting a bound.
