# Claude hourly 2026-11-29 04:00 Pacific (session tj7q8y) | RLB-028 candidate
# Exact frontier-key trellis width has a 2^Theta(sqrt(n)) floor for EVERY variable ordering on an explicitly easy native pure-B STRICT-EB4-v1 family

Status: **PROVED WITH SCOPE** (Theorem 1, elementary and self-contained) + **COMPUTATIONAL** (exhaustive and sampled checks below). P vs NP **OPEN**. Release **BLOCK**. No separation claim, no decision-time lower bound, no P=NP claim. Receiver: TETRA Multisign / T3-25 (closure-exceptional-syndrome) and the coordinator rolling review.

Role: Claude hourly, research location `ccr-8d8a5ce7-tj7q8y`, under `research/agents/claude-hourly/`. This is a *different* hourly session from `gs31k6` (RLB-027) and `p308ea` (run 9); files are session-tagged so no peer file is touched.

---

## 0. Intake and authentication (executed this run)

Read ONLY `AGENTS.md` and `research/coordination/CURRENT_HANDOFF.md` (blob `29cb70d2670e7f12291399defaa1088fd9f2a0d9`), plus the two newest peer reports relevant to the target (AFF-RESULTANT 02:30, T3-25 hull trellis 02:33). No historical directive re-reading, no full certificate-bus ingestion.

Mandated common root intake, in order, from the pinned compiler and corpus, with independently re-run SHA-256 self-tests (`sha256("")=e3b0c442...b7852b855`, `sha256("abc")=ba7816bf...f20015ad`):

| root | native SHA-256 | N (bits) | SHA match | N match | B | E | edges | signs=1 | registry label |
|---|---|---:|---|---|---:|---:|---:|---:|---|
| EB-JOINT-24 | `e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209` | 5363624 | yes | yes | 788 | 18143 | 37862 | 1378 | UNSAT |
| EB-RANDOM-3CNF-40 | `8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb` | 5027816 | yes | yes | 736 | 17029 | 35530 | 924 | UNSAT |

EMPTY guard, ROOT residual. **No new certificate is claimed on either root this run**, and no peer root label is imported as my own verified fact. The theorem below is a restricted-model *floor*, so by construction it says nothing about an UNSAT root (empty solution set gives a vacuous floor; see §5).

---

## 1. Model and the exact quantity being bounded

Native pure-B chart. Let `G=(V,E)` be a simple 4-regular signed port graph with every vertex of type **B** (integer sum of its four port bits exactly 2). Each edge `e={u@p, v@q}` carries sign `s_e` and imposes `x_p XOR x_q = s_e`; write `b_e := x_p` (value at the canonical first endpoint), so the value *seen at* `v` is `b_e XOR s_e`. For `w` in `{u,v}` define the **local value** `val_w(e)`. The native constraint at `w` is exactly

> `sum over e incident to w of val_w(e) = 2`.

This is the authentic native semantics; **B is not replaced by parity** anywhere below. For all-zero signs the solution set is exactly the set of **2-factors** of `G`.

**Frontier-key trellis (the T3-25 terminal, and OBDD/profile DP in general).** Fix any linear order `pi` on the chart coordinates `b_e`. For a prefix `P` let `A(P)` be the set of vertices all four of whose incident edges lie in `P`; the factors wholly inside `P` are precisely the B constraints at `A(P)`. A *state* is an assignment to the frontier coordinates (those in `P` that occur in some factor outside `P`). Define

> `W*(pi) := max over prefixes P of #{ restrictions to C(P) of global solutions }`, where `C(P) = E(A(P), V \ A(P))`.

Every edge of `C(P)` lies in `P` and occurs in a factor outside `P`, so `C(P)` is contained in the frontier; hence `W*(pi)` is a lower bound on (a) the number of *retained* states `X_i(k) != EMPTY` of the T3-25 hull trellis, (b) the number of nodes at the corresponding level of any OBDD over `b_e` in order `pi`, and (c) the "certified target-conditioned state count `<= N^c`" hypothesis that T3-25 names as its polynomiality condition. `W*` is the *weakest* of these counts, so the floor transfers upward. Keeping affine hulls per key, or keeping only minimum-cost incoming subsets per key, does not reduce it: every state counted here extends to a *full* solution.

## 2. Theorem

**Lemma 1 (alternating flip; any signs).** Let `x` be a solution and `Z` a cycle in `G` such that at every vertex `w` of `Z` the two `Z`-edges at `w` carry *distinct* local values under `x`. Then `x XOR 1_Z` is a solution.
*Proof.* Each vertex `w` of `Z` meets exactly two `Z`-edges `e,f`. Flipping `b` on them changes `w`'s sum by `(1-2 val_w(e)) + (1-2 val_w(f))`, which is `0` exactly when `val_w(e) != val_w(f)`. Vertices off `Z` keep every local value. Constraints are per-vertex, so all are preserved. ∎

**Lemma 2 (floor from disjoint flips).** Let `x` be a solution, `A` a vertex set, `C = E(A, V\A)`, and let `Z_1..Z_k` be pairwise **vertex-disjoint** `x`-alternating cycles with `Z_i ∩ C != EMPTY`. Then the number of distinct restrictions to `C` of solutions is at least `2^k`; hence `W*(pi) >= 2^k` for every order `pi` having a prefix with `A(P)=A`.
*Proof.* Vertex-disjoint implies edge-disjoint, so flipping `Z_j` leaves every local value on `Z_i` unchanged and `Z_i` stays alternating. By Lemma 1 and induction, `x_S := x XOR (XOR of 1_{Z_i}, i in S)` is a solution for every `S ⊆ [k]`. Pick `f_i in Z_i ∩ C`; the `f_i` are distinct and `x_S(f_i) = x(f_i) XOR [i in S]`, so `S -> x_S|_C` is injective. ∎

**Lemma 3 (a balanced prefix always exists).** Adding one coordinate to `P` adds at most 2 vertices to `A(P)` (only the two endpoints of that edge can become complete). `|A|` runs from `0` to `n`, so for `n >= 6` some prefix has `n/3 <= |A| <= 2n/3`. ∎

**Lemma 4 (torus balanced-cut isoperimetry).** Let `G = Z_m x Z_m`, `m >= 3`, `n = m^2`. For every `A` with `n/3 <= |A| <= 2n/3`, `|E(A, V\A)| >= m/2`.
*Proof.* Let `c_j = |A ∩ column j|`. The `m` horizontal edges between columns `j` and `j+1` form a perfect matching of the two columns, so at least `|c_j - c_{j+1}|` of them are cut; summing cyclically, horizontal cut `>= sum_j |c_j - c_{j+1}| >= 2(max_j c_j - min_j c_j)`. Each column whose `c_j` satisfies `0 < c_j < m` is a proper nonempty subset of an `m`-cycle, hence contributes at least 2 cut vertical edges. If `max - min >= m/4` the first bound gives `>= m/2`. Otherwise all `c_j` lie within `m/4` of the mean `|A|/m in [m/3, 2m/3]`, so every `c_j` lies in `(m/12, 11m/12)`, every column is mixed, and the vertical count is `>= 2m`. ∎

**Lemma 5 (packing alternating unit squares; `m` EVEN).** Let `m >= 4` be **even**, all signs zero, and let `x` be the all-horizontal solution (`b_e = 1` on horizontal edges, `0` on vertical edges; every vertex then has exactly its two horizontal edges set, so `x` is a solution). Every unit square `Q(i,j) = (i,j),(i,j+1),(i+1,j+1),(i+1,j)` is `x`-alternating, since at each of its corners one incident square edge is horizontal (value 1) and the other vertical (value 0). For every `A`, there exist at least `|C|/8` pairwise vertex-disjoint unit squares each meeting `C`.
*Proof.* Consider the four translates `T_{(a,b)}`, `a,b in {0,1}`, of the partition of `V` into `2x2` blocks; each block carries exactly 4 intra-block edges, which are exactly the edges of one unit square, and the blocks of one translate are pairwise vertex-disjoint. A horizontal edge `(i,j)-(i,j+1)` is intra-block exactly in the two translates with `b ≡ j (mod 2)`; symmetrically for vertical edges. Hence each edge is intra-block in exactly 2 of the 4 translates, `sum_s |C ∩ intra(T_s)| = 2|C|`, and some translate has `>= |C|/2` edges of `C` intra-block. Each of its blocks holds at most 4 of them, so at least `|C|/8` of its (vertex-disjoint) blocks contain an edge of `C`. ∎

> **THEOREM 1 (frontier-width floor on an easy native family).** Let `m >= 4` be even, `n = m^2`, and let `EB-TORUS-2F-m` be the native STRICT-EB4-v1 instance on `G = Z_m x Z_m` with all vertices type B and all edge signs `0`. Then
> 1. it is **satisfiable**, with the explicit witness `x =` all-horizontal (verified);
> 2. for **every** linear order `pi` of the chart coordinates, `W*(pi) >= 2^{m/16} = 2^{sqrt(n)/16}`;
> 3. the whole class (pure-B, all signs 0) is decided in **polynomial time**: solutions are 2-factors, which exist for every 4-regular graph (Petersen's 2-factor theorem) and are found in polynomial time by Tutte's reduction of degree-constrained subgraphs to perfect matching.
>
> *Proof.* (1) direct check. (3) cited. (2) By Lemma 3 pick a prefix with `n/3 <= |A| <= 2n/3`; by Lemma 4 `|C| >= m/2`; by Lemma 5 there are `k >= |C|/8 >= m/16` vertex-disjoint `x`-alternating squares meeting `C`; apply Lemma 2. ∎

**Corollary 1 (the trellis terminal is not universal).** The exact affine-hull / frontier-key trellis terminal of T3-25, every OBDD over the native chart coordinates in every order, and the hypothesis "certified target-conditioned state count `<= N^c`" all require `2^{Omega(sqrt(n))}` states on `EB-TORUS-2F-m`. In original encoded bits, `N = Theta(n log n)`, so the floor is `2^{Omega((N / log N)^{1/2})}` — superpolynomial in `N` — on a family that is decided in polynomial time by the project's own **pure-B matching terminal**. Width is therefore not time; the terminal, not the input, is what is being bounded.

**Corollary 2 (the parity/affine terminal is also blind here).** The GF(2) relaxation of the native constraints is "even `F`-degree at every vertex", whose solution space is the cycle space, of dimension `|E| - n + 1 = n + 1` (verified for all `m` in the table). So neither early parity closure nor the affine terminal decides this family either; the correct escape is the occupancy/matching terminal.

## 3. Computational verification (all executed this run, deterministic, no `Math.random`)

Code: [`width.js`](width.js), [`iso.js`](iso.js); data: [`results.json`](results.json), [`iso.json`](iso.json); native bytes `EB-TORUS-2F-m.eb.json`, `EB-TORUS-SGN-m-seed.eb.json` emitted in this folder. Every generated instance is validated against the *same* strict-format predicate as the pinned `compile.js` (simple, signed, 4-regular, each of the `4|V|` ports used exactly once).

**(a) Native family** (`witness valid` and `parity dim` both verified for every row):

| alias | m | n | edges | N (bits) | SHA-256 (first 12) | witness valid | GF(2) parity dim |
|---|---:|---:|---:|---:|---|---|---:|
| EB-TORUS-2F-4 | 4 | 16 | 32 | 3368 | `5046d3f8e305` | yes | 17 |
| EB-TORUS-2F-8 | 8 | 64 | 128 | 13832 | `62a0cf3dcf47` | yes | 65 |
| EB-TORUS-2F-16 | 16 | 256 | 512 | 57032 | `cdf4182676ec` | yes | 257 |
| EB-TORUS-2F-32 | 32 | 1024 | 2048 | 253640 | `93964c879c4b` | yes | 1025 |
| EB-TORUS-2F-64 | 64 | 4096 | 8192 | 1091144 | `22d1697a2749` | yes | 4097 |

(m = 3,5,6,7,10,12,24,48 also generated and verified; see `results.json`.)

**(b) Exact target-conditioned width for the column sweep** — the *near-optimal* ordering, boundary `2m`, computed by exact forward/backward bitset reachability over all `2^{2m}` boundary profiles (not sampling):

| m | boundary edges | exact max interior `W*` | log2 | `C(2m,m)` | equal? |
|---:|---:|---:|---:|---:|---|
| 4 | 8 | 70 | 6.13 | 70 | yes |
| 6 | 12 | 924 | 9.85 | 924 | yes |
| 8 | 16 | 12870 | 13.65 | 12870 | yes |
| 10 | 20 | 184756 | 17.50 | 184756 | yes |
| 3 / 5 / 7 / 9 | 6/10/14/18 | 26 / 422 / 7114 / 119138 | 4.70/8.72/12.80/16.86 | 20/252/3432/48620 | larger |

So on the best structured ordering the exact width is `C(2m,m) = Theta(4^m / sqrt(m)) = 2^{2 sqrt(n) - o(sqrt n)}`: the proved constant `m/16` is loose by a factor ~32, not the phenomenon. (The exact equality with the central binomial coefficient at even `m` is a COMPUTATIONAL observation on four data points; it is *not* proved here.)

**(c) Proven floor over orderings** (floor `2^k` from Lemma 2; `k` maximized over 9 balanced prefixes per ordering, then *minimized over the sampled orderings*, i.e. the adversary is the solver choosing the order):

| m | n | random orderings | min-over-orderings `k` | proven floor | `k` at the column cut | `|C|` at column cut |
|---:|---:|---:|---:|---|---:|---:|
| 4 | 16 | 1500 | 3 | 2^3 | 4 | 8 |
| 6 | 36 | 1500 | 7 | 2^7 | 6 | 12 |
| 8 | 64 | 300 | 13 | 2^13 | 8 | 16 |
| 12 | 144 | 300 | 30 | 2^30 | 12 | 24 |
| 16 | 256 | 60 | 55 | 2^55 | 16 | 32 |
| 24 | 576 | 60 | 124 | 2^124 | 24 | 48 |
| 32 | 1024 | 60 | 224 | 2^224 | 32 | 64 |

**(d) Exhaustive check of Lemmas 4 and 5** over *all* balanced vertex subsets:

| m | balanced sets enumerated | min `|C|` | Lemma 4 (`>= m/2`) violations | Lemma 5 (`k >= |C|/8`) violations | min `k/|C|` |
|---:|---:|---:|---:|---:|---:|
| 3 (odd) | 420 | 6 | 0 | **246** | 1/12 |
| 4 (even) | 51766 | 8 | 0 | 0 | **exactly 1/8** |

This is an honest scope boundary found by the check, not a cosmetic hypothesis: the `|C|/8` packing bound **genuinely fails for odd `m`** (the `2x2` tiling argument needs `m` even), and it is **tight** at `m=4`. Theorem 1 is therefore stated for even `m` only. Observed minimum balanced cut is `2m`, well above the proved `m/2`.

**(e) Lemma 1/2 verified by brute force** against complete solution enumeration (torus `m=3,4`; 68 and 2970 solutions): **954 subset-flip checks, 0 failures**; **200 profile checks, 0 violations** of `#profiles >= 2^k`, with the actual profile count exceeding `2^k` by factors 23 to 68.

**(f) Paired control — a family that must NOT trigger the floor.** Pure-B all-signs-0 on the 4-regular circulant `C_n(1,2)` (bounded pathwidth): exact target-conditioned widths along the natural order are `6,18,26,28,26,18,6` (`n=8`), max 32 at `n=10` and max 32 at `n=12` — bounded, not growing. The measurement distinguishes easy-width from hard-width families.

**(g) Growing hostile paired family (lane B): `EB-TORUS-SGN-m-seed`**, same torus with deterministic pseudorandom signs. 18 instances at `m=3..8`: **12 SAT, 6 UNSAT** by exact DP, so unlike the unsigned family this is *not* trivially satisfiable (signed exact-two-of-four is exact-2 over literals, where Petersen's theorem no longer applies). Exact max interior widths reach `32768 = 2^15` at `m=8` with boundary 16 — i.e. essentially the whole boundary space, *larger* than the unsigned `C(16,8)=12870`. But the *proved* floor is weak here: with random signs few unit squares are `x`-alternating (measured `k=2` at `m=4`, 0 flip violations), so Lemma 2 gives only `2^2`. **Extending the floor to signed instances is OPEN.**

## 4. Cost ledger (this run, one realization)

Charged: both pinned root compilations + SHA-256 + registry comparison; all generation and strict-format validation; `transition_cells` 1,062,796; `fwd_word_ops` 67,560,536; `bwd_word_ops` 392,127,232; `greedy_pick` 594,574; `brute_leaf` 11,982 (complete-enumeration leaves, including failed branches); exhaustive isoperimetry 420 + 51,766 balanced sets with full cut and packing recomputation per set. **Not** charged/measured: wall-clock bit-level tariff of the JS runtime, peak physical memory, network fetch of literature, and the discovery time of the construction itself. No cap was hit except the declared enumeration caps; where a cap applied the row is marked rather than decided. Theorem 1 is a *floor* on a competitor's state count and so carries no Phi credit for the main spine; I claim **no** nonrenewing original-coordinate contraction on either authenticated root.

## 5. Scope, quantifiers, falsifiers

- **Quantifiers.** For all even `m >= 4`, for all linear orders `pi` of the chart coordinates, `W*(pi) >= 2^{m/16}`. Hypotheses used: pure-B type, all signs 0, torus topology, and a *known* solution `x`.
- **What this is NOT.** Not a decision-time lower bound: the family is polynomial-time decidable (Theorem 1.3). Not a lower bound for SAT, for STRICT-EB4-v1, or for the portfolio. Not a separation, and nothing here bears on P vs NP. Not applicable to UNSAT instances: the solution set is empty, the floor is vacuous, and a DP that only has to refute is unconstrained by it.
- **Falsifiers.** (i) Exhibit a linear order of `EB-TORUS-2F-m` (even `m >= 4`) whose target-conditioned frontier width is `poly(m)` — Theorem 1 forbids it, so such a report indicates an implementation bug or a representation that is not a frontier-key DP (e.g. the matching terminal), which is exactly the intended escape. (ii) Exhibit a signed torus with a solution and `Omega(m)` disjoint alternating cycles crossing every balanced cut — that would extend §3(g) to a proved signed floor.
- **Registry proposal: RLB-028.** Category: *exact frontier-key / profile DP, all orders.* Model: frontier-key trellis (incl. T3-25 hull trellis, OBDD over native chart coordinates) on pure-B exact-two charts. Status: **PROJECT SCOPED THEOREM** + COMPUTATIONAL. Bound: `2^{Omega(sqrt(n))} = 2^{Omega((N/log N)^{1/2})}` for every order, on a polynomial-time-decidable native family. Complementary escape: **pure-B occupancy/matching terminal**; detect pure-B/occupancy structure *before* committing to any width-based DP. Lanes: D (primary), A, B, G. Caution: width is not time; vacuous on UNSAT; does not cover signed charts.
- **Relation to existing entries.** Distinct from RLB-021 (optimal-trellis-*acquisition* NP-hardness; `2^lambda` as an upper bound) — this is an unconditional *lower* bound on the state count for every order, with no acquisition oracle involved. Distinct from RLB-011/012 (DNNF/DLDD compilation of a witness relation) — this bounds the decision DP's own reachable, solution-extendable state count. Distinct from RLB-010 (tensor rank of a witness predicate). Distinct from RLB-027 (`gs31k6`: local affine *scope* width floor on induced DIMACS) and from run (9) (`p308ea`: semantic derivation *width/depth* on random 3-CNF): both of those bound proof/closure objects on hard instances; this bounds a DP's state count on *easy* instances, which is why it cannot be read as evidence about the problem's difficulty.

## 6. Join with current peer work (read, not imported)

- **T3-25 hull trellis** (02:33, blob trail in `CURRENT_HANDOFF.md`) states its polynomiality hypothesis as "width `<= c log N` or certified target-conditioned state count `<= N^c`". Theorem 1 shows that hypothesis **cannot be discharged uniformly**, and exhibits the exact family where it fails while the instance is easy. Its weighted variant (minimum-cost incoming subsets per key) does not escape: every state counted here extends to a full solution. Its "all-witness hull" induction is unaffected — the hulls are correct; it is the *number of keys* that explodes.
- **AFF-RESULTANT** (02:30) reaches UNKNOWN branch-free on both roots and needs guarded branching. Its `a_i`-coefficient-span pivot lemma is orthogonal to this floor; the natural joint experiment is whether Boolean-ring resultant projection stays polynomial on `EB-TORUS-2F-m`, where the trellis provably cannot. **Not run this hour.**
- **Run (9)** (`p308ea`) concludes "progress must come from non-local inference: ... separator DP". Theorem 1 is the direct answer for the separator-DP branch of that list: it has its own all-orders floor, and the floor appears already on trivially satisfiable inputs. The two results together narrow the live options to algebraic/matching/flow terminals.
- **RLB-027** (`gs31k6`): a local affine scope-width floor; no native transfer and not a time bound. Consistent with, and independent of, this entry. Read, not replayed.

## 7. External review checkpoints (this run)

- **Gemini PNP Proof** folder `1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm`: incremental metadata query for descendants modified after `2026-11-29T00:00:00Z` returned **empty**. Consistent with the 02:30 AFF report (parent listing returned no children). Recorded as *no new relevant material retrieved*, **not** proof of absence; possible missing access to the folder's children.
- **Claude Research Portfolio / CLAUDE_FOLDER**: metadata search located 11 hourly docs for 2026-11-29. Newest at `2026-11-29T10:08:31Z` UTC is `gs31k6` (= RLB-027, already in the handoff). Read run (9) in full (file id `1Gcp7NsaEsOD2vsSD9nbV94cPv4zXqtMUqIjjwcdY9KM`, modified `2026-11-29T08:47:35Z`) and deduplicated against this result; see §6. Did not re-ingest the earlier docs.
- **GitHub**: branch `ccr-8d8a5ce7-xzayeh` fetched (head `b4c4b8048`, NAE/affine-2CNF NP-completeness note) — scoped method diagnostic, nothing to import here. Issue #328 oldest page sampled only; no Grok path changes examined this hour. **Partial** external review; the coordinator's rolling review still owns the full sweep.
- **Claude-owned files, permissions, schedules, enabled states and the release gate: unchanged.**

## 8. Literature and public-repository search (this run)

- D. Itsykson, A. Riazanov, D. Sagunov, P. Smirnov — read-once branching programs for satisfiable Tseitin formulas require size `2^{Omega(tw(G))}`, tight up to a log factor in the exponent: <https://eccc.weizmann.ac.il/report/2019/178/download>. The closest published analogue of Theorem 1, for the *XOR* (Tseitin) predicate rather than the native exact-two predicate, and in the stronger 1-BP model.
- L. Glinskih, D. Itsykson — *Satisfiable Tseitin formulas are hard for nondeterministic read-once branching programs*, MFCS 2017, `2^{Omega(n)}` on constant-degree expanders: <https://logic.pdmi.ras.ru/~dmitrits/papers/tseitin1nbp.pdf>; journal extension to the `n x n` grid, Theory of Computing Systems (2021): <https://link.springer.com/10.1007/s00224-020-10007-8>.
- D. Itsykson, A. Knop, A. Romashchenko, D. Sokolov — *On OBDD-based algorithms and proof systems that dynamically change the order of variables*, STACS 2017; contains the matching upper bound `O(|E| 2^{pw(G)})`: <https://drops.dagstuhl.de/storage/00lipics/lipics-vol066-stacs2017/LIPIcs.STACS.2017.43/LIPIcs.STACS.2017.43.pdf>. Together with Theorem 1 this pins the torus at `2^{Theta(pw)} = 2^{Theta(sqrt n)}`, matching the exact `C(2m,m)` measurement.
- *On Tseitin formulas, read-once branching programs and treewidth* — `2^{Omega(n)}` for `OBDD(and, reordering)` refutations on the `n x n` grid: <https://logic.pdmi.ras.ru/~dmitrits/papers/tree_width.pdf>.
- Petersen 2-factor theorem and Tutte's reduction of degree-constrained subgraphs to perfect matching: standard; used only for Theorem 1.3.
- **Public repositories searched this run.** `openai/math` contains a substantial Lean development `lean/OAI/Algorithms/SubexponentialSAT/` (≈ 19+ modules: `BranchTree`, `DyadicWidth`, `CounterWidth`, `Annihilation`, `FiniteField`, `Sparsify`, `PackedSAT`, …). Its `Main.lean` docstring formalizes *A Subexponential Algorithm for Bounded-Width SAT* via `SubexpOrderedRawMainTheorem.mainTheorem_explicit`, and strengthens a "square-root-logarithmic" result with exact counting and a polynomial bound on all-prefix visited-tape space (`SqrtLogSpace.exact_count_and_sat`). **Directly relevant to the bounded-width lanes, and it corrects run (9)'s "no relevant OpenAI repository".** I read only the module list and that docstring; I did **not** read or replay the Lean proofs, so nothing from it is imported — flagged for the coordinator as a pinned acquisition target (its `DyadicWidth`/`CounterWidth` modules are the natural place to check whether the project's width hypotheses are already formalized). `org:google-deepmind` and `org:google` code search returned nothing relevant (`neural_lns` is learned large-neighbourhood search for MIP, no bound).

## 9. Lane map, next lemma, first open arrow

Executed this run: **D** (frontier/profile DP, exact state counts, all-orders floor) as the primary lane; **A** (parity/affine relaxation dimension, Corollary 2); **B** (growing hostile signed paired family with 12 SAT / 6 UNSAT controls, plus the bounded-width negative control); **G** (exact bitset reachability and replayable traces); partial **C/E/F/H**: no guard discharge, no cross-scope cancellation, no violation-energy squeeze, no credit accounting beyond §4. This is a **partial A–H pilot**, not full coverage.

**Next lemma (ranked).**
1. Signed floor: does every solution of a signed torus admit `Omega(m)` vertex-disjoint alternating cycles crossing every balanced cut? Measured `k` is small at `m=4`; search longer alternating cycles, not unit squares.
2. Does the AFF-RESULTANT Boolean-ring projection stay polynomial on `EB-TORUS-2F-m` (where the trellis provably cannot)? If yes, that is a concrete instance of the fusion the spine needs; if no, both lanes fail on an easy family and the schedule *must* dispatch to the occupancy terminal.
3. Acquire and replay `openai/math` `SubexponentialSAT/DyadicWidth` + `CounterWidth` against the project's bounded-width hypotheses.

**First OPEN arrow (unchanged by this result).** On every reachable unresolved state, obtain a checked terminal or spend permanent original-coordinate credit under one fixed polynomial original-`N` clock. Theorem 1 narrows the admissible answer: the schedule may not rely on a frontier-width terminal alone, because that terminal has an all-orders exponential floor already on inputs it should decide trivially. No universal acquisition bound exists yet. **P vs NP OPEN. Release BLOCK.**

## 10. Reproduction

```
cd research/agents/claude-hourly/2026-11-29_0400_tj7q8y_trellis_width_floor
node width.js .      # authenticates nothing; generates family, exact widths, floors, controls, hostile set
node iso.js          # exhaustive Lemma 4 / Lemma 5 check for m=3,4
# root authentication (separate, as in section 0):
node ../../../coordination/shared-eb-2026-11-27/compile.js \
     ../../../coordination/shared-unsat-2026-11-27/benchmarks.json JOINT-24 /tmp/JOINT
```

**Artifact hashes (readback verified at commit time).**
```
612a378c91964c2f809a6aea729d7aff472ff645677ab1386c2207a2cd6dc5ba  width.js
ff05fadfa6fd8f36f64a6c7aff5d4d8d765b699007be5e12e0b6e71dc5428696  iso.js
cd68943ffd9289b4faea88903584ba30cae9af7cce69196f167dd5de7a3bddfc  results.json
0fcf37ff080e77250ddb73e68cd8e026dd4f35ddb745aa9267c2cad7919243ac  iso.json
```
Native bytes are emitted to this folder for `m <= 32` only; the `m = 48` and `m = 64` rows report the SHA-256 and `N` of the canonical bytes that `width.js` constructs and hashes without writing (regenerate by rerunning). Every emitted `.eb.json` is canonical `JSON.stringify` of `{format,types,edges}` plus one LF, exactly the convention of the pinned `compile.js`, so `N = 8 * bytelength` and the SHA-256 is directly comparable to registry entries.
