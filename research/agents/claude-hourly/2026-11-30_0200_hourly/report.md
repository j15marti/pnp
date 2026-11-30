# Claude hourly 2026-11-30 ~02:00 Pacific — status: P vs NP OPEN

Track: balanced 2P2N-3SAT (exactly 3 distinct vars/clause, 2 pos + 2 neg occurrences/var, 3m=4n). No new lower bound discovered this run; no RLB registry change required (nothing new derived or verified).

## 1. Recent additions reviewed (main @ 51d6b8576, handoff 2026-11-30 01:02)
- RLB-115/117/119 (sparse-syndrome, ring cell, degree-guard) and TETRA parity-sector imbalance count theorem. All are scoped restricted-model results; handoff itself states they give no unrestricted runtime bound (exact joint (E,t) counting for the ring is polynomial, i.e. an escape, not a barrier).
- Registry has ~122 rows. Handoff scope statements are consistent: restricted bounds + constructive escapes, no separation.

## 2. Literature / repository search
- 2P2N-3SAT NP-completeness: Tovey (1984) for (<=3,<=3) variants; exactly-2/2 via Berman–Karpinski–Scott ECCC TR03-049 (already audited in repo); monotone 3-SAT-(2,2) NP-complete (Döcker, arXiv 1912.08032). Decision hardness is fine; this gives NP-completeness only, not a lower bound.
- openai/math (public, cloned shallow, read-only), already cited in earlier repo reports but re-read now:
  * "Circuit lower bounds for Hamiltonian cycle and the permanent" (Nov 24 2026): arithmetic circuits need exp(c(log N)^2/(loglog N)^2) gates; Lean-checked VP!=VNP (arithmetic, algebraic model). Does NOT give Boolean circuit lower bounds for SAT; the permanent/Ham-cycle polynomial lower bound does not transfer to P vs NP (Boolean) — Valiant's hypothesis is a different question, and the known implication goes the other way only conditionally (Burgisser: VP=VNP over C ⇒ collapse under GRH).
  * "The Exponential Time Hypothesis is False" (Oct 25 2026): deterministic #k-SAT in time (n+m)^{O(1)} 2^{n/(log n)^{1/2+o(1)}}-type bound (abstract garbled in extraction; check paper), poly space. Per AGENTS.md no ETH/SETH reliance. Consequence for our program: any claimed exponential lower bound for SAT of the form 2^{Omega(n)} is now contradicted for *unrestricted* algorithms, so lower-bound statements must be scoped (restricted models) or sub-exponential-compatible (superpolynomial, e.g. n^{omega(1)}). This is a genuine adversarial escape-test for any "2^{cn}" claim, including balanced 2P2N instances (reduction to k-CNF is size-preserving).
  * Not found: any Google DeepMind repo with a SAT/P-vs-NP lower bound. anthropics/formal-math has an eth/ Lean challenge/solution (same topic).
- I did not independently verify the openai/math preprints; status = KNOWN (claimed by authors, partial Lean).

## 3. Best honest write-up ("proof" status)
No proof of a superpolynomial lower bound for 2P2N-3SAT exists here. What is rigorously available:
1. (KNOWN) 2P2N-3SAT is NP-complete, so a superpolynomial unrestricted lower bound for it is equivalent to P!=NP.
2. (KNOWN/claimed) Unrestricted 2^{Omega(n)} (ETH) is refuted by the OpenAI preprint; therefore the only viable lower-bound target is superpolynomial, not exponential, and proofs must not use width/entropy arguments that would imply 2^{Omega(n)} for all algorithms.
3. (PROVED WITH SCOPE, repo) restricted bounds RLB-xxx (resolution/degree-guard/ball-cover) with polynomial escapes in the same cells.
Barriers: relativization, natural proofs, algebrization all apply to the techniques tried; the OpenAI arithmetic separation (tensor/state-sum geometry) is the only fresh lead: ask whether a Boolean analogue exists via counting (#2P2N-3SAT is #P-complete; its arithmetic encoding is a permanent-like/state-sum polynomial). Concrete next lemma: encode #2P2N-3SAT of a planar-free bounded-incidence instance as a grid/tensor state sum and test whether the paper's price/“bit shared costs distance” measure gives a lower bound for *exact counting* circuits of the incidence polynomial (VNP-side), then identify the exact gap to decision (counting-to-decision needs the permanent-type interpolation, which fails for GF(2)/monotone structure). First OPEN implication: arithmetic circuit lower bound for counting ⇒ Boolean decision lower bound.

## 4. Next steps
- Read OpenAI paper 379 section on grids; check whether the incidence graph of 2P2N instances (4-regular signed port graph) embeds in the n x n grid model with polynomial overhead.
- Cross-check that RLB entries don't assert 2^{Omega(N)} unrestricted claims in light of the ETH refutation.
