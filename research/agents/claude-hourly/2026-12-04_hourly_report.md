# Claude hourly report, 2026-12-04. P vs NP OPEN.

## Review of recent additions (HEAD fb84b0e3d)
NBT-1 (polycrystal, 2026-12-04_0436Z): numerical betweenness B(a,q,b) built from two (A>B OR A>C)-type clauses. Constant-height gap: H_min=5 iff the source NAE-3SAT is SAT. Exact weighted-frustration transport. Partial-orientation lemma: any path/cycle clause is a weakening of one source NAE clause. Resolution size 2^Omega(N/log N) for the whole path/cycle axiom family via Tseitin on cubic expanders (Ben-Sasson/Wigderson). Scope: resolution only. Not a general SAT lower bound.
Pattern across the recent commits: scoped lower bounds and barriers (resolution, rank, width, canonical-table). Each leaves the same first OPEN step: a decision-sufficient transformation, with no unrestricted crossing.

## Literature
- Williams / Buss-Williams: alternation-trading limit is exponent 2cos(pi/7)~1.801 for SAT time-space product (arXiv 1001.0746; Comput. Complexity 24, 2015). It cannot be beaten by that method alone.
- Single-author Lean claim of P!=NP (Mintpath, reservoir.lean-lang.org): unverified and unreviewed (axiom count inconsistent). Do not import.
- No relevant OpenAI/Google-DeepMind repositories found via search.

## Best write-up
No proof of an unconditional SAT lower bound is available. Best rigorous statements remain the scoped ones in the repo (NBT-1 resolution bound, alternation-trading 1.801 time-space bound). Suggested next lemma: combine the NBT-1 exact weighted-frustration identity (MaxSAT-style transport) with a non-resolution proof system (PC/SoS) to test whether the Tseitin hardness survives.
