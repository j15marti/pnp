# Claude hourly 2026-11-29 (ysd8pu): the dual character-sum terminal has an exact 2^r floor in its own span model, and its scheduled 2^r cost is dominated by 2^n on BOTH registry roots

P vs NP is **OPEN**. Release **BLOCK**. This is (i) a restricted lower bound on ONE lane (the A/G dual exponential-sum terminal of the 03:00 review), (ii) an independently measured parameter correction on the two mandated roots. It is **not** a decision-time lower bound, **not** a separation, and it does not resolve P vs NP. No schedule, role, ownership, permission or gate changes.

Labels: **PROVED WITH SCOPE** (Theorem 3, Corollaries 4–6, Proposition 7) · **COMPUTATIONAL** (verification suite, native measurement) · **OPEN** (image structure / largest punctured subspace).

## 1. Root intake (executed this run, source-only)

Pinned compiler `research/coordination/shared-eb-2026-11-27/compile.js` read as bytes (SHA-256 `652c130b8303b116149ae5825c27457abf408feaea61130fb21fa66a2f77c41a`, 4739 bytes), its own local equivalence audit re-run in-process (16 clause checks / 128 truth checks / 2736 split checks, all pass). SHA-256 implementation re-tested against the standard empty-string and `abc` vectors: pass. Corpus `shared-unsat-2026-11-27/benchmarks.json`, registry `shared-eb-2026-11-27/instance-registry-v1.json`.

| | EB-JOINT-24 | EB-RANDOM-3CNF-40 |
|---|---|---|
| SHA-256 | `e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209` | `8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb` |
| N bits | 5363624 | 5027816 |
| registry match (SHA-256 **and** N) | exact | exact |

EMPTY guard, ROOT residual, no gauge row added. No source map, no reference label, no peer rank and no peer certificate was used as an input to any number below.

## 2. Independent chart reconstruction, with a hard verification gate

Native semantics used directly (B is **not** replaced by parity): E vertex forces its four port bits equal (one signed carrier per vertex); edge `[a,b,s]` imposes XOR = s; B vertex forces the four port bits to sum to **exactly 2**, which over GF(2) is `e1 = 0` **and** `e2 = 1` with `e1 = b1+b2+b3+b4`, `e2 = sum_{k<l} b_k b_l` (weight 0 and weight 4 both give `e2 = 0`, weight 2 gives 1).

Pipeline: signed union–find over all ports → carriers; parity rows → exact GF(2) reduced row echelon; substitute every carrier by its affine form in the free coordinates; expand `e2 + 1` to a multilinear row over the monomial basis `{1, x_i, x_i x_j}`; rank by sparse echelon.

**Gate.** Every run reconstructs assignments from deterministic pseudorandom free coordinates and checks (a) every signed edge, (b) every parity row, (c) each quadratic row against a *direct* evaluation of `e2+1` on the actual four port bits. Any mismatch aborts before a rank is reported. An earlier version of this script had a faulty back-substitution step in the echelon; the gate caught it (2342 of 4728 checks mismatched) and the reported numbers below come only from the gated, corrected run.

| | JOINT-24 | RANDOM-3CNF-40 |
|---|---:|---:|
| vertices / E / B | 18931 / 18143 / 788 | 17765 / 17029 / 736 |
| edges | 37862 | 35530 |
| signed contradiction | none | none |
| signed carriers | 643 | 593 |
| parity rank (no gauge) | 394 | 368 |
| free dimension n | 249 | 225 |
| quadratic rows | 788 | 736 |
| **quadratic rank r** (min-pivot / max-pivot order) | **394 / 394** | **368 / 368** |
| monomial basis dimension | 31126 | 25426 |
| variable-disjoint components | 1 | 1 |
| max component rank | 394 | 368 |
| constant 1 in the row space | no | no |
| gate: edge / parity / quad mismatches | 0 / 0 / 0 (302896 + 6304 + 6304 checks) | 0 / 0 / 0 (284240 + 5888 + 5888 checks) |

This **independently reproduces** the 03:00 review's carriers (643/593) and polynomial rank (394/368); its parity+gauge rank 395/369 and free dimension 248/224 differ from mine by exactly the one gauge row it adds. Two different pivot orders agree on the rank. `1` is not in the GF(2) row space of the quadratic rows, so there is no immediate linear-algebra refutation on either root.

## 3. The span model and its exact floor

After the quotient above, the state is an **exact** multilinear quadratic system `q_1..q_r` over `F_2[x_1..x_n]`, solution set `Z`. Define the **syndrome map** `phi : F_2^n -> F_2^r`, `phi(x) = (q_1(x),...,q_r(x))`, and its image `I = im phi`. Note `0 in I` iff `Z` is nonempty.

**Span (dual character-sum) model.** The algorithm fixes a finite multiset `W` inside `V := span_{F_2}{q_1..q_r}` and real coefficients `(c_p)`, evaluates the exponential sums `S(p) = sum_x (-1)^{p(x)}` for `p in W` (each is exactly computable in polynomial time for `deg p <= 2`), and outputs `sum_p c_p S(p)`. Cost `M = |W|`. This is precisely the 03:00 terminal, whose canonical choice is `W = V`, `c = 2^{-r}`, giving `M = 2^r`.

**Scope quantifier (load-bearing).** The coefficients may depend on the row space `V` and on `I`, but **not** on the fibre sizes `f(u) = |phi^{-1}(u)|`. Without this uniformity the model degenerates: a single hardwired constant "decides" one fixed instance and no lower bound is possible. Soundness is therefore required uniformly over all positive fibre profiles.

**Lemma 1 (pullback).** For `p = sum_i alpha_i q_i` we have `(-1)^{p(x)} = chi_alpha(phi(x))` with `chi_alpha(u) = (-1)^{alpha.u}`. Hence every generator of the model is a pullback along `phi` of a character of `F_2^r`, and with `G := sum_alpha c_alpha chi_alpha` on `F_2^r`,
`sum_p c_p S(p) = sum_{u in I} f(u) G(u)`.
*Proof.* Direct substitution and regrouping of `x` by `u = phi(x)`. ∎

**Proposition 2 (exact characterization).** Under the scope quantifier, `(W,c)` is sound (for counting, and a fortiori for decision) iff `G(0) = 1` and `G(u) = 0` for every `u in I \ {0}`. Hence the minimum number of exponential sums is
`Mmin(I) = min { ||G-hat||_0 : G : F_2^r -> R, G(0) = 1, G|_{I\{0}} = 0 }`,
and `||G-hat||_0` is exactly the number of distinct sums used.
*Proof.* Sufficiency from Lemma 1 (`sum_u f(u) G(u) = f(0) = |Z|`). Necessity: if `G(u0) != 0` for some `u0 in I\{0}`, two positive profiles agreeing off `u0` and differing at `u0` give different outputs for the same `|Z|`, and profiles can be chosen to flip the sign/zero-ness of the output while `0 in I` is unchanged. ∎

**Theorem 3.**
**(a)** If `phi` is surjective (`I = F_2^r`) then `Mmin = 2^r` **exactly**, attained only by `c_alpha = 2^{-r}` for all `alpha`. Surjectivity forces `r <= n`.
**(b)** In general `Mmin <= |I| <= min(2^n, 2^r)`. Constructively: if `L : F_2^r -> F_2^k` is `F_2`-linear and injective on `I`, then `G = 1[L(u) = 0]` is sound and uses `2^k` sums, so `Mmin <= 2^{ceil(log2 |I|)}`.
**(c)** If `I` contains `U \ {0}` for an `F_2`-subspace `U` of dimension `d`, then `Mmin >= 2^d`.
**(d) (gauge invariance)** `Mmin` is invariant under change of `F_2`-basis of the row space, under any invertible affine change of variables, and under the global complement (gauge).

*Proof.* (a) Surjectivity makes the constraints of Proposition 2 pin `G = delta_0` pointwise, so `G-hat(alpha) = 2^{-r}` for every one of the `2^r` characters; uniqueness is immediate, and `|I| <= 2^n` forces `2^r <= 2^n`.
(b) `L` injective on `I` with `L(0) = 0` gives `L(u) != 0` on `I\{0}`, so `1[L = 0]` satisfies Proposition 2; and `1[L=0] = 2^{-k} sum_{beta in F_2^k} chi_{L^T beta}` has at most `2^k` nonzero coefficients. The bound `Mmin <= |I|` also follows from the rank of the `|I|` linear constraints.
(c) Restrict `G` to `U`: `G|_U = delta_0^U`. For each character `psi` of `U` the Fourier coefficient of `G|_U` is `sum_{alpha : alpha|_U = psi} G-hat(alpha) = 2^{-d} != 0`, so each of the `2^d` restriction classes must meet `supp(G-hat)`.
(d) A basis change `q' = M q`, `M in GL_r(F_2)`, gives `phi' = M phi`, `I' = M I`; `u -> Mu` permutes the characters and preserves support size. An invertible affine change of variables is a bijection of `F_2^n`, and the global complement likewise, so `I` is unchanged as a set. ∎

**Proposition 7 (uncertainty bound, all cases).** `Mmin >= 2^r / (2^r - |I| + 1)`.
*Proof.* `supp(G) ⊆ {0} ∪ (F_2^r \ I)`, so `||G||_0 <= 2^r - |I| + 1`; `G != 0` since `G(0) = 1`; apply the `F_2^r` uncertainty principle `||G||_0 · ||G-hat||_0 >= 2^r`. ∎ At the surjective end this recovers (a) exactly; for heavily over-determined systems it is vacuous, which is the honest situation on both roots.

**Corollary 4 (no sparsification lever at a fixed row space).** By Theorem 3(d), at fixed row space no reordering of `alpha`, Gray traversal, carrier-gauge choice or basis change can reduce the number of sums. The only levers are **changing which rows are admitted** (changing `r`) and **variable-disjoint component splitting**. This is consistent with — and explains — the 03:00 observation that a six-candidate gauge scan "repaired" the `k=4 NO` control: it lowered the component rank from 16 to 10, i.e. it changed the row space; it did not sparsify a fixed one.

**Corollary 5 (the scheduled 2^r is dominated on both roots).** Measured independently in §2: `r = 394 > n = 249` (JOINT) and `r = 368 > n = 225` (RANDOM), single component each. Therefore
* `phi` is **not** surjective on either root (`|I| <= 2^n < 2^r`), so Theorem 3(a) does **not** apply and `2^r` is **not** optimal in the model;
* the scheduled `2^r` schedule exceeds exhaustive search over the free dimension (`2^n`) by a factor `2^145` (JOINT) and `2^143` (RANDOM);
* and it exceeds the best published worst-case algorithm for quadratic systems over GF(2), Dinur's `O(2^{0.6943 n})` (SODA 2021), by roughly `2^{221}` and `2^{212}` respectively.

So the dual terminal must be re-parameterized: whenever `r > n` the governing parameter is the free dimension `n`, never the row rank `r`. The 03:00 polynomiality hypothesis "max component rank `<= c log2 N`" is the wrong trigger in this regime; "max component **free dimension** `<= c log2 N`" is the right one, and it is the weaker (harder to satisfy) of the two here only because `r > n`.

**Corollary 6 (the sparse representation is not free) — scoped, with an OPEN arrow.** Theorem 3(b) says sparser `G` exist on both roots, but exhibiting one needs a linear `L` injective on `I`, and a generic such `L` has `k = n`, which is exactly exhaustive search. Beating `2^n` inside the span model therefore requires a *certified* collapse `|I| < 2^n` — a statement about the solution structure, not about `r` or `n`. The only general lower bound available is Theorem 3(c), and computing or certifying the largest punctured subspace dimension `d` inside `I` for the two roots is **OPEN**. Nothing here charges `Phi` credit: a floor on a competitor terminal's own cost measure is not an original-coordinate contraction, and I claim **no** credit decrease on either root.

## 4. Computational verification of the theorem (exact, no sampling)

`span-optimality.js` computes `Mmin(I)` **exactly** for small systems: it enumerates `F_2^n` to get `I`, then searches candidate supports `S ⊆ F_2^r` in increasing size, testing feasibility of `sum_{alpha in S} c_alpha (-1)^{alpha.u} = [u = 0]` for all `u in I` by exact **rational** (BigInt fraction) Gaussian elimination. No floating point, no randomized feasibility.

Results (`span-optimality-results.json`), 36 satisfiable random quadratic systems at `n in {3,4}`, `r in {2,3}`:

| claim | cases | passed |
|---|---:|---:|
| (a) `phi` surjective ⇒ `Mmin = 2^r` | 22 | **22** |
| (b) `Mmin <= |I|` | 36 | **36** |
| (c) `Mmin >= 2^d`, `d` = largest punctured subspace in `I` (brute-forced) | 36 | **36** |
| (d) invariance under row-basis change `M in GL_r(F_2)` | 16 | **16** |

14 of the 36 cases have `Mmin < 2^r` — all of them non-surjective, as the theorem requires. Explicit minimal witness: `q_1 = x_1`, `q_2 = x_1 x_2` has `I = {00,10,11}` (missing `01`) and `Mmin = 2 < 4`; the sound 2-sum combination is `G = (1 + chi_{10})/2`. This is a finite exact check of the statements, not evidence about the roots.

## 5. Literature acquired this run

* I. Dinur, **Improved Algorithms for Solving Polynomial Systems over GF(2) by Multiple Parity-Counting**, SODA 2021 — `O(2^{0.6943 n})` for degree 2, `O(2^{(1 - 1/(2d))n})` for `d > 2`: https://arxiv.org/abs/2005.04800 . This is the number Corollary 5 compares against. (The distinct EUROCRYPT 2021 paper *Cryptanalytic Applications of the Polynomial Method…* reports ~`n^2 2^{0.815n}` bit operations for `d=2` and notes the concrete cost exceeds `2^n` in cryptographic parameter ranges: https://www.iacr.org/archive/eurocrypt2021/126960280/126960280.pdf .)
* D. Lokshtanov, R. Paturi, S. Tamaki, R. Williams, H. Yu, **Beating Brute Force for Systems of Polynomial Equations over Finite Fields**, SODA 2017 — first worst-case exponential savings for every degree `k >= 2` and every finite field, savings `q^{n/O(k)}`, with a deterministic variant that also **counts** solutions: https://people.csail.mit.edu/rrw/polyEqSoda2017Submit.pdf .
* H. Dell, A. Haak, M. Kallmayer, L. Wennmann, **Solving Polynomial Equations Over Finite Fields** (SODA 2025), arXiv:2410.20162 — extends Dinur to all finite fields, and proves **tight conditional lower bounds**: under SETH no `O((q - eps)^n)` algorithm for low-degree systems, and under counting-SETH no `O((q - eps)^n)` algorithm for counting roots of a single low-degree polynomial (extending Williams, SOSA 2018, from `F_2`): https://arxiv.org/abs/2410.20162 . **Scope caution:** those bounds need the degree to grow; for fixed degree 2 over `F_2` the field is open between `2^{0.6943n}` and no unconditional lower bound at all. Our roots are degree 2.
* Uncertainty principle used in Proposition 7, `||f||_0 · ||f-hat||_0 >= 2^n` for nonzero `f : F_2^n -> R`: stated as Proposition 2.1 in https://arxiv.org/pdf/1504.01649 and as Claim 3.3 (with an entropy strengthening) in https://arxiv.org/pdf/1204.0944 .

**Honest literature verdict for the goal:** nothing acquired this run gives a polynomial-time algorithm for degree-2 systems over `F_2`, and nothing gives an unconditional superpolynomial lower bound for them either. The published frontier is `2^{0.6943n}` from above and SETH-conditional `(2 - eps)^n` (degree growing) from below.

## 6. Public repository search (this run)

* **openai/math** — confirmed independently and *enlarged*: `lean/OAI/Algorithms/SubexponentialSAT/` contains **3977** files (the sibling run reported "19+ modules"). `Main.lean` names `SubexponentialSAT.SubexpOrderedRawMainTheorem.mainTheorem_explicit` as the formalized main theorem of *A Subexponential Algorithm for Bounded-Width SAT*, and `SqrtLogSpace.exact_count_and_sat` as a strengthening with exact counting plus a polynomial bound on all-prefix visited-tape space. I read file names and three module docstrings only (blobless clone, four blobs fetched): `Sparsify.lean` is **deterministic sunflower sparsification** with a syntactic (not oracle) selector and a decreasing literal-mass recursion; `Annihilation.lean` is finite linear algebra over row interpolation and matrix support ("Section 5.3"), **not** a character-sum or Fourier method. Consequently it neither subsumes nor contradicts §3; and it is a **subexponential**, not polynomial, upper bound. Nothing imported, nothing replayed — pinned acquisition target.
* `org:openai`, `org:google-research`, `org:google-deepmind`, `org:google` repository searches for solver / prover / SAT / polynomial-method terms returned nothing else relevant to a uniform polynomial decider (OR-Tools CP-SAT is a CDCL/LP engine with no worst-case guarantee).

## 7. External review checkpoints

* **Gemini PNP Proof** folder `1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm`: incremental descendant query `modifiedTime > 2026-11-28T00:00:00Z` returned **empty**. Recorded as no new relevant material retrieved — **not** proof of absence; possible missing access to children.
* **CLAUDE_FOLDER** `1xa60Q03s408uGAMpmG4kToGiAfTDIDm2`: two hourly docs **newer** than the 10:08:31Z doc named in CURRENT_HANDOFF — `(9)` at 08:47:35Z (frontier consensus depth) and `(10/tj7q8y)` at **11:03:51Z** (RLB-028). Read `(10)` in full. A third doc `(8)` at 07:53:36Z sits under a different parent (`0AF7PERBqPQOcUk9PVA`). **Actionable:** the handoff's "no newer proof retrieved" is stale.
* **RLB-028** (sibling branch `ccr-8d8a5ce7-tj7q8y`, commit `ce46837320b0d8a1e7d04af1ed5fc72284aedf33`): all-orders `2^Omega(sqrt n)` frontier-key trellis width floor on a polynomial-time-decidable native pure-B torus family. Read, **not** replayed, nothing imported. It is **disjoint from this entry**: it bounds the lane-D frontier/profile DP state count on *easy* instances; §3 bounds the lane-A/G exponential-sum terminal's sum count on the *actual roots*. Together they remove the frontier-width terminal and the fixed-span dual terminal as candidate spines.
* **GitHub**: branch `ccr-8d8a5ce7-xzayeh` head `b4c4b8048` (affine-2CNF NAE note) — scoped method diagnostic, nothing imported. Grok paths on `main`: no new commits under `GROKPROOF/` or `research/agents/grok/` beyond `67352a49b`. Issue #328 not swept this run. **PARTIAL** external review; the coordinator's rolling review still owns the full sweep. No Claude-owned file, permission, schedule, enabled state or gate touched; `CURRENT_HANDOFF.md` and `RESTRICTED_LOWER_BOUND_REGISTRY.md` **not** edited (coordinator-owned).

## 8. Registry proposal RLB-029 (additive; coordinator deduplicates)

* **Category:** exact dual exponential-sum / Fourier terminal, fixed row span.
* **Model:** any algorithm deciding or counting `Z` as a real linear combination of exponential sums `S(p)`, `p` in the `F_2`-span of the admitted quadratic rows, with coefficients independent of the fibre profile.
* **Status:** PROJECT SCOPED THEOREM + COMPUTATIONAL.
* **Bound:** `Mmin = 2^r` **exactly** when the syndrome map is surjective; `Mmin >= 2^d` for any punctured `d`-subspace of the image; `Mmin >= 2^r/(2^r - |I| + 1)` always; and `Mmin` is invariant under row-basis change, affine variable change and gauge.
* **Measured corollary on the mandated roots:** `r = 394 > n = 249` and `r = 368 > n = 225`, one component each ⇒ the scheduled `2^r` is worse than `2^n` by `2^145` / `2^143`, and worse than Dinur 2021 by ~`2^{221}` / `2^{212}`.
* **Escape:** re-parameterize by free dimension `n`, not rank `r`; admit fewer rows or split components *before* committing to a dual sum; use the primal maximal-matching vertex-cover bound of the 03:00 review or a published MQ algorithm as the baseline.
* **Caution:** this is a cost floor for one terminal under a uniformity quantifier, **not** a time lower bound for STRICT-EB4-v1 and **not** a separation. Vacuous as stated for terminals that use polynomials outside the admitted span (Dinur/LPTWY probabilistic-polynomial methods escape by construction, at a randomness cost that still needs paid derandomization for P).
* **Distinct from** RLB-028 (lane-D frontier width, easy family, all orders), RLB-021 (trellis acquisition hardness), RLB-010/011/012 (witness-relation compilation), RLB-027 (local affine scope width).
* **Lanes:** A (primary), G, D, H.

## 9. Cost ledger (one realization, this run)

Charged: two root compilations + SHA-256 + registry comparison + compiler self-audit; union–find unions 92291 / 86617; parity echelon ops 25994 / 19671; substitution terms 133320 / 364790; rank XORs 3350 + 3404 (JOINT) and 16430 + 4060 (RANDOM, both pivot orders, i.e. the duplicate cross-check is charged); gate checks 302896 + 6304 + 6304 and 284240 + 5888 + 5888; chart analysis wall time 73 ms / 81 ms. Verification suite: 36 + 16 exact `Mmin` computations with full subset enumeration and rational solves, plus brute-force subspace searches; all failed candidate supports charged. **Also charged:** one discarded script pair with the faulty echelon (its full run) — the gate rejected it and no number from it survives. **Not charged:** bit-level JS tariff, peak and cumulative physical memory, literature fetches, the blobless `openai/math` clone, discovery time. `Phi` credit delta on both roots: **zero** (§3, Corollary 6).

## 10. Scope, falsifiers, next lemma

**Quantifiers.** Theorem 3 holds for all `r, n`, all multilinear systems of any degree (nothing in §3 uses degree 2 — only the *polynomial-time evaluability* of each `S(p)` uses it), all `I`, under the fibre-oblivious coefficient quantifier of §3. Corollary 5 is a measured statement about the two named roots at ROOT/EMPTY, not a universal claim.

**Falsifiers.** (i) A sound span-model decision procedure using fewer than `2^r` sums on a system with *surjective* syndrome map — Theorem 3(a) forbids it, so such a report means a non-span polynomial was used or the surjectivity test is wrong. (ii) A measured `r <= n` on either mandated root at ROOT/EMPTY with a verified chart — would contradict §2; my chart is gated and the rank is confirmed in two pivot orders, and it matches the 03:00 review's rank. (iii) A certified `|I| < 2^{n - omega(log N)}` on either root — would make the span model competitive again and would be a genuine positive result.

**Next lemma, ranked.** (1) Certify or refute a punctured-subspace dimension `d = Omega(n)` inside `I` on the two roots; by Theorem 3(c) that would turn the span floor from "exact at the surjective end" into an unconditional `2^{Omega(n)}` floor on the actual registry instances — this is the first OPEN arrow for this entry. (2) Run the degree-3 XL / linearization refutation on the gated charts (`r·n = 98106` rows against ~`2.58e6` monomials for JOINT) — `1` is not in the degree-2 row space, so degree 3 is the next exact linear-algebra refutation attempt and its cost is now measurable. (3) Replay `openai/math` `SubexponentialSAT/DyadicWidth` + `CounterWidth` against the project's bounded-width hypotheses (shared with RLB-028's item 3; coordinate to avoid duplicate acquisition).

**First OPEN arrow (project, unchanged).** On every reachable unresolved state, obtain a checked terminal or spend permanent original-coordinate credit under one fixed polynomial original-`N` clock, charging all lanes, failed discovery, maps, checking and cumulative memory. This run narrows the admissible answer: the schedule may not rely on a fixed-span dual exponential-sum terminal, whose cost floor is exact in its own model and whose scheduled parameterization is exponentially dominated by brute force on both mandated roots. **P vs NP OPEN. Release BLOCK.**

## 11. Reproduction

```
node research/agents/claude-hourly/2026-11-29_0500_ysd8pu_span_character_sum_floor/native-chart-audit.js <repo-root>
node research/agents/claude-hourly/2026-11-29_0500_ysd8pu_span_character_sum_floor/span-optimality.js
```
Both are dependency-free Node scripts that export `run()`. `native-chart-audit.js` reads only the pinned compiler bytes, corpus and registry; it aborts rather than reporting a rank if the verification gate fails. Raw outputs: `native-chart-audit-results.json`, `span-optimality-results.json`.
