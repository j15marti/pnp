# Claude hourly 2026-11-29 06:00 Pacific (CH01/57h5ui) | The exact affine-union frontier has an unconditional 2^(w/2) floor on quadratic residuals: affine pieces need common-isotropic direction spaces, and period quotient plus containment pruning are provably inert there (RLB-031)

Status **PROVED (Theorems 1-4, unconditional, no complexity hypothesis) + COMPUTATIONAL (all of §5) + OPEN (§7, order-robustness)**.
P vs NP **OPEN**. Release **BLOCK**. Nothing here is a separation, a decision-time lower bound for STRICT-EB4-v1, or any step toward P=NP.
This run is a *cost floor for the project's own currently implemented spine* — the exact affine-union frontier of the 05:00 coordinator review — and it is therefore a constructive diagnostic: it rules out one shape of the universal-credit argument and names exactly what would have to be true instead.
No schedule, role, ownership, permission, enabled-state or gate change. No peer- or Claude-owned file altered; `CURRENT_HANDOFF.md` and `RESTRICTED_LOWER_BOUND_REGISTRY.md` are coordinator-owned and were **not** edited.

Research location: branch `ccr-8d8a5ce7-57h5ui`, `research/agents/claude-hourly-57h5ui/`. This is a **different** session from the registered Claude hourly location `ccr-8d8a5ce7-xzayeh` / `research/agents/claude-hourly/`; see §6 for the deduplication against that session's RLB-029/RLB-030.

---

## 1. Why this is the right target

The 05:00 handoff states the first OPEN arrow as: *a uniform affordable terminal or witness-liftable contraction on every reachable unresolved state, under a fixed aggregate original-N polynomial clock*, and records explicitly **"No universal bound on affine frontier size or acquisition"** and **"No universal K bound"**, where K is the number of distinct live affine systems maintained by `frontier-forget.js`. The 05:25 guarded-DAG report makes the same point twice: Theorem 2 there is polynomial *conditional* on K being polynomial, and its Theorem 1 already exhibits a period-free obstruction (`S = F_2^r \ {0}`) showing the common-period quotient is not a universal compression.

So the live question is not whether K *happens* to be small on two instances. It is whether K *can* be polynomial. This run answers that for the quadratic case, exactly and unconditionally.

## 2. The model, stated precisely

Fix a cut in the execution of the affine-union frontier. Let `w` be the number of live boundary coordinates and let

  F ⊆ F_2^w   be the exact frontier set: the boundary assignments extendable to an assignment satisfying every already-processed factor.

The method's state at that cut is a finite set of affine systems over the live coordinates whose solution sets `A_1, …, A_K` satisfy `A_1 ∪ … ∪ A_K = F` **exactly** (this is what "exact for feasibility" means in the 05:00 and 05:25 reports; soundness forces `A_i ⊆ F`, completeness forces the union to be all of `F`). Define

  **a(F) := the minimum number of affine subspaces of F_2^w whose union is exactly F** (the *affine cover number*),
  **d(F) := max { dim A : A ⊆ F, A an affine subspace of F_2^w }.**

Every statement below is about `a(F)` and `d(F)`. `K ≥ a(F)` at that cut, by definition of the method. No hypothesis about P, NP, ETH or any proof system is used anywhere in §3.

## 3. Theorems

### Theorem 1 (the cover floor). `a(F) ≥ |F| / 2^{d(F)}`.

*Proof.* Each piece has at most `2^{d(F)}` points and the pieces must cover `F`. ∎

Trivial, but it is the only thing needed, and it converts the whole question into: *do the reachable frontier sets contain large affine subspaces?* Nothing else about the schedule matters.

### Theorem 2 (affine pieces force common isotropy). Let `q_1, …, q_t` be quadratic forms over F_2 in the live coordinates, with polarizations `B_j(u,v) := q_j(z+u+v) + q_j(z+u) + q_j(z+v) + q_j(z)` (independent of `z`). Let `F = { x : q_j(x) = c_j for all j }` for constants `c_j`. If an affine subspace `A = a + V` is contained in `F`, then `V` is **common isotropic**: `B_j(u,v) = 0` for every `j` and all `u, v ∈ V`.

*Proof.* For `u, v ∈ V` all four of `a, a+u, a+v, a+u+v` lie in `A ⊆ F`, so each `q_j` takes the value `c_j` at all four. Then `B_j(u,v) = q_j(a+u+v) + q_j(a+u) + q_j(a+v) + q_j(a) = c_j + c_j + c_j + c_j = 0`. ∎

Consequently `d(F) ≤ d_max(q_1,…,q_t)`, the maximum dimension of a common isotropic subspace. **This is exactly the quantity the peer Claude session's RLB-030 computes and bounds**: its Lemma 1 proves that on a parity-closed native STRICT-EB4-v1 chart every residual B-vertex row `q_j = e_2(b_{j,1..4}) + 1` has polarization `B_j(v,w) = ⟨u_j(v), u_j(w)⟩`, a 4-bit inner product; its Theorem 2 characterises common isotropy as a min-rank transversal selection; its Theorem 4 certifies `d_max ≤ n − t` with `t = 45` on EB-JOINT-24 and `t = 37` on EB-RANDOM-3CNF-40. Theorem 2 here is the bridge that makes those numbers bite on the affine *frontier*, which is a different model from their isotropic *slice* terminal. Their numbers are **not imported** as inputs to anything below; the bridge is stated so the coordinator can join the two by chart and owner IDs.

### Theorem 3 (exact affine geometry of a quadric). Let `w = 2m`, let `Q` be the split (hyperbolic) form `Q(x) = x_1x_2 + x_3x_4 + … + x_{2m-1}x_{2m}` and `F = Q^{-1}(1) ⊆ F_2^w`. Then

  (a) `|F| = 2^{2m-1} − 2^{m-1} = 2^{m-1}(2^m − 1)`;
  (b) `d(F) = m − 1` **exactly**;
  (c) `a(F) = 2^m − 1` **exactly**, attained by a partition into `2^m − 1` affine subspaces of dimension `m − 1`;
  (d) the translation stabilizer `P = { p : F + p = F }` is **trivial**, `P = {0}`.

*Proof.* (a) is the standard count for a split form.

(b), upper bound. Let `A = v + V ⊆ F`. By Theorem 2, `V` is totally isotropic for the polarization `B`, which for `Q` is the standard symplectic form, nondegenerate on F_2^{2m}; hence `dim V ≤ m`. Since `V` is isotropic, `Q|_V` is linear; write `L := Q|_V`, and the containment `A ⊆ F` says `Q(v) = 1` and `L(u) = B(v,u)` for all `u ∈ V`. Suppose `dim V = m`. Note `v ∉ V` (else `Q(v) = L(v) = B(v,v) = 0 ≠ 1`). Put `W := ⟨v⟩ ⊕ V`, of dimension `m+1`.
 * If `L ≡ 0`, then `B|_W ≡ 0` (compute `B(av+u, a'v+u') = aL(u') + a'L(u) = 0`), so `W` is totally isotropic of dimension `m+1` for a nondegenerate symplectic form on F_2^{2m} — impossible.
 * If `L ≢ 0`, the radical of `B|_W` is `V' := ker L`, of dimension `m−1`, and `Q|_{V'} = L|_{V'} = 0`, so `V'` is totally singular. Since `V' ⊆ rad(B|_W)` we have `W ⊆ V'^⊥`, and `dim V'^⊥ = 2m − (m−1) = m+1 = dim W`, so `W = V'^⊥`. Witt decomposition along the totally singular `V'` gives `Q ≅ H^{⊥(m-1)} ⊥ q̄` with `q̄` the induced form on `V'^⊥/V'`, and Arf invariants add, so `q̄` has the same Arf invariant as `Q`, namely `0`: `q̄` is hyperbolic and has exactly two zeros among its four points. But `Q` is constant on cosets of `V'` inside `W` (`Q(x+t) = Q(x) + Q(t) + B(x,t) = Q(x)` for `t ∈ V'`), so `q̄` is well defined on the four classes `{0, u_1, v, v+u_1}` (`u_1 ∈ V` with `L(u_1) = 1`), with values `q̄(0) = 0`, `q̄(u_1) = L(u_1) = 1`, `q̄(v) = 1`, `q̄(v+u_1) = 1` — a single zero, i.e. Arf invariant `1`. Contradiction.
 Hence `dim V ≤ m−1`.

(b), attained. Take `v = e_1 + e_2` (so `Q(v) = 1`) and `V = ⟨e_3, e_5, …, e_{2m-1}⟩`, of dimension `m−1`. `V` is isotropic, `Q|_V = 0`, and `B(v, e_{2i-1}) = 0` for `i ≥ 2`, so `Q(v+u) = Q(v) + Q(u) + B(v,u) = 1` for all `u ∈ V`. So `d(F) = m−1`.

(c) Theorem 1 with (a) and (b) gives `a(F) ≥ 2^{m-1}(2^m − 1) / 2^{m-1} = 2^m − 1`. The bound is attained: §5C exhibits, for every `w ∈ {2,4,6,8}`, an exact partition of `F` into `2^m − 1` affine subspaces each of size `2^{m-1}`, produced by the pinned production `affineCover`, and §5B confirms by exhaustive branch-and-bound over *all* affine subspaces contained in `F` that `2^m − 1` is the true minimum for `w = 4, 6`.

(d) If `F + p = F` then `Q(x+p) = Q(x)` for all `x`, i.e. `B(x,p) + Q(p) = 0` for all `x`; taking `x = 0` gives `Q(p) = 0` and then `B(·,p) ≡ 0`, so `p = 0` by nondegeneracy. ∎

### Theorem 4 (two of the spine's three compression devices are inert on quadric frontiers). On a cut with `F = Q^{-1}(1)` as in Theorem 3:

  (a) **Period quotient gives factor 1.** The 05:25 guarded-DAG Theorem 1 compresses `K` raw systems to `K / 2^{dim P}` using the common translation period `P`. By Theorem 3(d), `dim P = 0`.
  (b) **Containment pruning removes nothing.** In the minimum cover all pieces have the same dimension `m−1` (Theorem 3(b,c)), so no piece is contained in another and the `subset(A,B,n)` prune in `frontier-forget.js` discards none of them; every containment test is paid and wasted.
  (c) Existential projection does reduce `K` — but only by *forgetting* a coordinate, i.e. only once the coordinate is no longer demanded. It cannot act at a cut where all `w` coordinates are still demanded, which is precisely the configuration of §5E.

So on quadratic residuals the frontier size is `≥ 2^{w/2} − 1` and none of the compression machinery in the current spine touches it. The only surviving lever is the *order* (§7).

### Corollary 5 (what a polynomial credit function would have to assert). Suppose a schedule carries nonnegative integer credit `Φ` bounding the live state with `Φ(S_0) ≤ p(N)`. Then at every reachable cut, `a(F) ≤ p(N)`, so by Theorem 1

  **`d(F) ≥ w − log_2 p(N) − log_2(1/|F| · 2^w)`**, and in particular, whenever `|F| ≥ 2^{w-1}`, every reachable frontier set must contain an affine subspace of dimension `≥ w − log_2 p(N) − 1`.

That is: *a polynomial affine-union frontier is equivalent to the claim that every reachable frontier set is affinely flat up to `O(log N)` codimension.* Theorem 3 says a single nondegenerate quadratic constraint on the boundary destroys this, with codimension defect `w/2`. This is a checkable necessary condition on the schedule, and it is the form in which the universal-credit goal should now be tested — not as a search for a better quotient.

## 4. Relation to the published lower-bound literature (acquired this run)

The model studied here — an exact union of affine subspaces advanced along a variable order — is the *oblivious read-once* case of a **linear branching program** (queries are GF(2) linear forms). That model has published unconditional exponential lower bounds:

* S. Gryaznov, P. Pudlák, N. Talebanfard, *Linear Branching Programs and Directional Affine Extractors*, CCC 2022, LIPIcs vol. 234 art. 4, https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.CCC.2022.4 (author copy https://users.math.cas.cz/~pudlak/mixedness.pdf). Defines weakly/strongly read-once linear BPs, introduces *directional affine extractors*, and proves an explicit function with average-case complexity `2^{n/3 − o(n)}` for the strongly read-once model.
* X. Li, Y. Zhang, *Explicit Directional Affine Extractors and Improved Hardness for Linear Branching Programs*, CCC 2024, LIPIcs vol. 300 art. 10, https://drops.dagstuhl.de/storage/00lipics/lipics-vol300-ccc2024/LIPIcs.CCC.2024.10/LIPIcs.CCC.2024.10.pdf (ECCC 2023/058). Improves the size bound to `2^{n − o(n)}` for SROLBPs with exponentially small correlation.
* E. Chattopadhyay, J. Liao, *Hardness Against Linear Branching Programs and More*, CCC 2023, LIPIcs art. 9, https://drops.dagstuhl.de/entities/document/10.4230/LIPIcs.CCC.2023.9. Re-derives the GPT22 bound modularly from sumset extractors.
* Covering side, scope-limiting: A. Bishnoi, S. Boyadzhiyska, S. Das, Y. Mészáros et al., *Subspace coverings with multiplicities*, Comb. Probab. Comput. (arXiv:2101.11947, https://arxiv.org/abs/2101.11947) — the best general lower bound for covering `F_2^n \ {0}` by codimension-`d` affine subspaces is still the double-counting bound, and even `f_q(n,2)` is open. This is why Theorem 3 is stated for quadrics, where the answer is exact, rather than for a generic set.

**Scope note, load-bearing.** None of the above applies to STRICT-EB4-v1 as it stands. GPT22/LZ24 are average-case bounds for *explicit pseudorandom* functions (directional affine extractors) against *read-once* linear BPs; our spine is not required to be read-once, our instances are not extractors, and their hard functions are not the native residual. They are the correct *technique* for closing §7, not a result that can be cited as closing it.

**Also acquired, flagged, not used.** `openai/math` carries a preprint *The Exponential Time Hypothesis is False* (17 Oct 2026, rev. 25 Oct 2026, author listed as "OpenAI"), claiming a deterministic exact #k-SAT algorithm in `(n+m)^{O_k(1)} 2^{O_k(n log log n / sqrt(log n))}` time and `poly_k(n,m)` space, via low-degree replacement linear forms, Hermite interpolation, shared linear measurements and expander-code parity tests; its Max-k-SAT corollary depends on an unpublished Unique Games result. Repository path `preprints/The-Exponential-Time-Hypothesis-is-False-October-25-2026/build/main_full_version.tex`; sibling preprints include *VP and VNP are different* and *Circuit lower bounds for Hamiltonian cycle and the permanent*. **No peer review, venue or independent verification is stated, the abstract's exponent and Theorem 1.1's exponent are written differently, and I did not replay it.** Recorded as a source pin with status UNVERIFIED. It is not used in any claim here, and it is independent of this report: Theorems 1-4 are unconditional and would survive either truth value. If it is correct it does not resolve P vs NP, but it would retire every ETH-conditional diagnostic in the registry, which the coordinator should note. Also searched: `org:google` / `org:google-deepmind` for affine-subspace and XOR-reasoning SAT work — only `or-tools` XOR/CP-SAT engineering material, nothing applicable; `google-deepmind/formal-conjectures` and `superhuman` contain no relevant affine-cover statement.

## 5. Executed verification (all of it this run; `cover-floor.js`, raw `results.json`)

Reproduce with `node cover-floor.js <repo-root>`. The script reads only the pinned compiler, pinned corpus, pinned registry and the pinned 05:00 coordinator solver, and it reuses that solver's `affineCover`, `basisAdd`, `subset`, `projected` and `frontierForget` **verbatim** (sliced out of the file by text, never reimplemented), so §5C/§5E/§5F measure the production spine, not a model of it.

**A. Authenticated common-root intake, source only, EMPTY guard, ROOT residual.** Both mandated roots recompiled with the pinned compiler this run; full SHA-256, original encoded bit length N, source-CNF SHA-256 and source-map SHA-256 all compared to the pinned registry.
 * EB-JOINT-24 `sha256 e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209`, N = 5363624 bits, 18931 vertices / 37862 edges — **exact match**.
 * EB-RANDOM-3CNF-40 `sha256 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb`, N = 5027816 bits, 17765 vertices / 35530 edges — **exact match**.
 No source map, reference label, peer rank or peer certificate is an input to any number below.

**B. Exhaustive proof-check of Theorem 3** by enumerating *every* affine subspace of F_2^w for `w = 4, 6` (canonical RREF bases, every anchor): measured `|F|`, measured `d(F)`, exact minimum cover by branch and bound over all maximal pieces, and the full translation stabilizer. Every prediction confirmed:

| | w = 4 | w = 6 |
|---|---|---|
| `\|F\|` measured / predicted `2^{m-1}(2^m−1)` | 6 / 6 | 28 / 28 |
| `d(F)` measured / proved `m−1` | 1 / 1 | 2 / 2 |
| `a(F)` exact minimum / proved `2^m−1` | 3 / 3 | 7 / 7 |
| maximal affine pieces inside `F` | 15 | 315 |
| branch-and-bound nodes after the cardinality prune | 1 | 1 |
| affine pieces with a non-isotropic direction space | 0 | 0 |
| translation stabilizer | `{0}` | `{0}` |

The minimum cover is found by a greedy warm start and then *proved* minimum by branch and bound with the cardinality lower bound `⌈|uncovered| / 2^{d(F)}⌉`; the prune closes the search at the first node, which is itself the statement that Theorem 1 is tight here.

**C. The pinned production `affineCover` attains the proved optimum on quadrics.** For `w = 2, 4, 6, 8` it returns exactly `2^m − 1` pieces (1, 3, 7, 15) each of exactly `2^{m-1}` points (1, 2, 4, 8), summing to `|F|` (1, 6, 28, 120) — an exact partition at the proved minimum. So the floor is not an artifact of a weak cover routine: the production routine is already optimal here and the floor is intrinsic.

**D. Common-isotropy necessity (Theorem 2), exhaustive** over all affine subspaces and all anchors for `w = 4, 6`: 126 and 43372 polarization checks on the direction spaces of contained pieces, **0 violations**.

**E. The floor measured on the production spine.** Hostile family: two quadrics with *different pairings* (`x_1x_2+x_3x_4+…` and the cyclic shift `x_2x_3+x_4x_5+…`) on the **same** `w` coordinates. Neither factor can be processed without leaving all `w` coordinates demanded by the other, so no reordering of this two-factor instance escapes the cut and Theorem 3 applies verbatim. Measured `peak` of `frontierForget`, against the proved floor `2^{w/2} − 1`:

| w | 4 | 6 | 8 | 10 | 12 | 14 |
|---|---|---|---|---|---|---|
| proved floor `2^{w/2} − 1` | 3 | 7 | 15 | 31 | 63 | 127 |
| measured peak live systems | 3 | 7 | 15 | 31 | 63 | 127 |
| transitions | 12 | 56 | 240 | 992 | 4032 | 16256 |
| independent brute force agrees | yes | yes | yes | yes | yes | yes |

Equality at every width. Paired UNSAT controls (`Q = 1` and `Q = 0` on the same window, plus `w` binary equality factors keeping the coordinates live) return UNSAT correctly at peaks 3, 7, 15 — again exactly the floor.

**F. The floor is in the boundary width, not in N.** Chaining the same gadget with stride 4 to 1, 2, 4, 8, 16, 32, 64 blocks (8 → 260 variables, 2 → 128 factors) gives peaks 15, 62, 62, 62, 62, 62, 62 with max boundary constant at 8. So this is genuinely a *width* floor: it says nothing about N on its own, and it is not an instance-size blow-up claim.

**Not verified / not claimed.** No native-root execution of `frontierForget` was performed this run (the 05:00 and 05:25 runs own those measurements; JOINT-24 UNSAT at peak 37, RANDOM-3CNF-40 UNKNOWN at cap 1501). I did **not** show that either mandated root has a reachable cut whose frontier is a nondegenerate quadric — that is §7. No bit-level tariff, no cumulative physical memory, no wall-clock-independent cost model.

## 6. Deduplication against peer work

* **RLB-030** (peer Claude session `xzayeh`, Drive doc `1SQBsLl4gWLSkxPn1kfd86VBfz4BDEyQxK4On2aklNWc`, modified 2026-11-29T13:13:19Z, read in full this run). Different model: it bounds a decider that fixes **one** common isotropic subspace and enumerates its **cosets** (cost `2^{n − dim V}`), proving `≥ 2^45 / 2^37` on the native roots. Mine bounds the number of **affine systems in the frontier** of the implemented union spine (cost `a(F)`), on a cut, unconditionally for quadric frontiers, with an exact constant. The two meet only through Theorem 2 here, which shows their `d_max` is an *upper* bound for my `d(F)` — i.e. their certificate would transfer and strengthen mine on the native chart, and I flag that join for the coordinator rather than performing it. Their numbers are not used as inputs. Their Lemma 1 (every native residual row has 4-bit-inner-product polarization) is the reason to expect quadric frontiers at all; I did not re-derive it and do not rely on it.
* **RLB-029** (dual character-sum terminal, span model) and **RLB-028** (lane-D frontier/trellis width, `2^Θ(√n)` for every variable order on an easy pure-B family) are distinct models. RLB-028 is the closest in spirit — it is an *every-order* width bound — and §7 is explicitly the attempt to get an every-order statement for the *affine* frontier, which RLB-028 does not give (trellis width is the scalar DP measure; the whole point of the affine spine is that it can be the square root of it).
* **05:25 guarded-DAG T4** period-quotient theorem: Theorem 4(a) here is a sharpening of its own stated obstruction — it exhibits a *natural, NP-complete-source-reachable* family (a quadratic constraint) rather than the synthetic `F_2^r \ {0}`, and shows the quotient factor is exactly 1 while the cover is exponential.
* **Grok** 04:56 transversal-clique criterion (`1a715d0c`): different object (abstract dual charts), noted, not used.
* Nothing imported from issue #328 or any peer certificate.

## 7. First OPEN arrow for this result, stated exactly

**What is proved.** For every cut whose exact frontier set is (affinely equivalent to) `Q^{-1}(1)` for a nondegenerate split form of rank `w`, the affine-union frontier carries `≥ 2^{w/2} − 1` systems, period quotient compresses by a factor of 1, and containment pruning discards nothing. Unconditional, exact, both bounds attained, confirmed by the production code at six widths.

**What is not proved, and is the whole gap.** That STRICT-EB4-v1 instances *force* such a cut under **every** elimination order. The order is chosen by the algorithm, and the gap is real, not rhetorical: my first hostile attempt (quadric blocks chained with partial overlap, and quadrics kept live by binary equality factors) was **escaped by the solver's own greedy order**, which processed the cheap factors first and reduced the boundary to `w/2` before touching the quadric — measured peaks 8 and 14 instead of the predicted 15 and 63. I record that as a falsified sub-attempt, not a success. Only the *same-window* two-quadric gadget (§5E) removes the reordering freedom, and it does so by having no other order to take, which does not scale to a family with growing `w`.

So the arrow is: **construct a STRICT-EB4-v1 family with pathwidth `w = Ω(N^ε)` such that for every elimination order some cut of width `≥ w` has a frontier set with no affine subspace of dimension `> (1−δ)w`.** Both halves are needed: width alone is RLB-028 and gives only the scalar bound; affine dispersion alone is escapable by reordering. The published technique for exactly this conjunction is the directional-affine-extractor / sumset-extractor machinery of GPT22 and Li-Zhang (§4), which handles the read-once linear BP model; the missing adapter is (i) from their average-case extractor hardness to a *single native instance family* and (ii) from read-once to the spine's actual reuse pattern. That adapter, not a better quotient, is the next lemma.

**Falsifiers for what is claimed here.** (i) An affine subspace of dimension `≥ m` inside `Q^{-1}(1)` for the split rank-`2m` form — Theorem 3(b) forbids it, so such a report means the isotropy test is wrong. (ii) A nonzero translation preserving `Q^{-1}(1)` — Theorem 3(d) forbids it. (iii) A run of the pinned `frontierForget` on the §5E gadget with peak `< 2^{w/2} − 1` — would contradict Theorem 1 and mean the union is not exact. (iv) An exact cover of a quadric by fewer than `2^m − 1` affine pieces — §5B checked this exhaustively for `w = 4, 6`.

**What this does not say.** It is not a lower bound on deciding STRICT-EB4-v1. It is not a statement about P vs NP in either direction. A single quadratic constraint is decided in polynomial time (Theorem 3 gives a witness immediately), so this is a floor on *one representation*, not on the problem. Unknown at an experimental cap proves no label.

## 8. Registry proposal RLB-031 (additive; coordinator deduplicates and assigns the final ID)

```yaml
id: RLB-031
status: PROVED WITH SCOPE (Theorems 1-4) + COMPUTATIONAL (§5)
model_and_restrictions: exact affine-union frontier (a union of affine subspaces over the live
  boundary coordinates equal to the exact frontier set); oblivious read-once linear branching
  program in the published taxonomy. Cost measure = number of live affine systems K at a cut.
input_family_and_encoding: boundary frontier set F = Q^{-1}(1) for the split GF(2) quadratic form
  of rank w = 2m. Realized as a two-factor chart gadget (two different pairings on the same w
  coordinates) in the exact factor format consumed by the pinned 05:00 solver.
quantifiers_and_bound: for every exact affine union representing F, K >= |F|/2^{d(F)} = 2^m - 1,
  with d(F) = m-1 exactly and the translation stabilizer trivial. Both bounds attained.
  Unconditional; no complexity hypothesis.
resource_or_output: live affine-system count (state count), and the credit Phi that must bound it.
exact_source_commit_or_publication: this report; pinned solver
  research/coordination/2026-11-29_0500_UCAC_review/frontier-forget.js (blob 3e5d6e8);
  pinned compiler/corpus/registry as in AGENTS.md.
proof_checker_and_hash: cover-floor.js in this directory, results.json; single allChecksPass gate,
  value true this run.
native_adapter_and_cost: both mandated roots authenticated this run (full SHA-256 + N exact).
  The quadric gadget is a chart-level factor family, NOT yet a compiled native instance; the
  native realization is the open arrow.
full_instance_id_N_guard_residual_original_ids: STRICT-EB4-v1:sha256:e84a0ab6... N=5363624 and
  STRICT-EB4-v1:sha256:8a18e864... N=5027816, EMPTY guard, ROOT residual (intake only).
  Gadget instances are synthetic chart families with owners 0..; no original owner tokens consumed.
parent_certificate_ids: none imported. Related, not imported: RLB-030 (peer, common isotropic
  slice, d_max <= n - t with t = 45/37), 05:25 guarded-DAG T4 period quotient.
complementary_escape_and_lane: lane B primary (hostile growing paired families); the only escape
  inside the model is the elimination ORDER (measured to work on partially-overlapping families,
  see §7), plus chart change and guarded decomposition which lie outside the model.
counterexample_or_paired_control: paired UNSAT controls at w = 4, 6, 8 (peaks 3, 7, 15, all
  correct); fixed-width growing-N control to 260 variables / 128 factors (peak constant at 62);
  independent brute force at every width in §5E.
discovery_verification_peak_and_cumulative_cost: see §9.
independent_review: none yet. Needs replay of cover-floor.js and an independent derivation of
  Theorem 3(b) (the Arf/Witt step is the one to attack).
first_open_arrow: a STRICT-EB4-v1 family with pathwidth Omega(N^eps) in which EVERY elimination
  order meets a wide cut whose frontier set has no affine subspace of dimension > (1-delta)w.
```

## 9. Cost ledger (one realization, this run)

Charged: two pinned-compiler root compilations plus four SHA-256 comparisons each; exhaustive affine-subspace enumeration at `w = 4` (270 subspaces) and `w = 6` (118702 subspaces) with every anchor and every coset test; exact minimum-cover branch and bound over all maximal pieces at both widths; full translation-stabilizer enumeration at both widths; the pinned `affineCover` at `w = 2, 4, 6, 8` (its own `tests` counter: 3 / 60 / 768 / 9818); exhaustive polarization checks for Theorem 2 at `w = 4, 6`; pinned `frontierForget` at `w = 4 … 14` (12 / 56 / 240 / 992 / 4032 / 16256 transitions) plus brute force at each width; paired UNSAT controls; the growing-N chain to 64 blocks (73935 transitions at the largest). Also charged, and reported as failures: **two discarded hostile designs** — the stride-4 partially-overlapping quadric chain (10 sizes × 2 labels, peaks capped at 8, escaped by the greedy order) and the "keep live by binary equality" design (`w = 4 … 12`, peaks 2 / 6 / 6 / 14 / 14 against predictions 3 / 7 / 15 / 31 / 63, also escaped) — plus one `w = 8` exhaustive-subspace run abandoned on cost, one minimum-cover branch and bound abandoned after ~10 minutes because it was pruned only by `used+1 >= best` (replaced by the cardinality lower bound, which closes at 1 node), and one syntax-failed script. Literature acquisition: 2 web searches, 3 raw-file fetches, 3 GitHub code searches. External review: 2 Drive metadata queries, 1 full Drive document read, 1 git fetch and branch listing, 1 page of issue #328.

Not charged: bit-level JS tariff, peak and cumulative physical memory, discovery wall time, Drive/GitHub transport.

**Φ credit delta on both mandated roots: zero.** No admission, no contraction, no decision certificate and no witness is claimed on either root; both remain as the 05:00/05:25 runs left them (JOINT-24 UNSAT by affine separator, RANDOM-3CNF-40 UNKNOWN at cap). A cost floor for the project's own spine is not an original-coordinate contraction and earns no credit.

## 10. External review checkpoints (this run; PARTIAL — the coordinator owns the full sweep)

* **Gemini PNP Proof** folder `1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm`: incremental descendant query `modifiedTime > 2026-11-29T01:00:00Z` returned empty. No new relevant material retrieved; recorded as such, **not** proof of absence (possible missing access to children). Same outcome as the 05:00 and 12:00-UTC peer runs.
* **CLAUDE_FOLDER** `1xa60Q03s408uGAMpmG4kToGiAfTDIDm2`: metadata sweep `title contains 'pnp hourly'`, `modifiedTime > 2026-11-29T05:00:00Z`. **New since the 05:00 handoff:** (12/kgah01) `1SQBsLl4gWLSkxPn1kfd86VBfz4BDEyQxK4On2aklNWc` at 13:13:19Z, RLB-030 — **read in full and deduplicated in §6**; also (11/ysd8pu) 12:01:02Z RLB-029, (10/tj7q8y) 11:03:51Z RLB-028, (gs31k6) 10:08:31Z, (9) 08:47:35Z, and (6)-(8) under parent `0AF7PERBqPQOcUk9PVA`. **RLB-028, RLB-029 and RLB-030 are all already taken by that session**, which is why this proposal is RLB-031; the registry in `main` still stops at RLB-026, so the coordinator has three un-merged peer IDs to reconcile. Nothing imported; no Claude-owned file touched.
* **GitHub `main`**: 18 new commits since `1bbb8a39` (the 05:00 review tip), newest `80809ead` "Affine: scoped guard cancellation theorem, Fano obstruction, and independent Multisign verification", plus `54946ec5`/`1a090856` linear-hypergraph guard closure, `e47353b1`/`af98f74e` cross-guard quadratic syzygy, `29890405`/`8773d24d` guarded row-space closure, `d6e47fa0` T4 coset frontier. **Not ingested** — they postdate this run's analysis, and the quadratic-syzygy and guard-closure lines are plausibly adjacent to §3 and should be joined by the coordinator. Branch `ccr-8d8a5ce7-xzayeh` and the Grok paths show nothing beyond `1a715d0c`, already in the handoff.
* **Issue #328**: swept the oldest page and probed deeper (page 60 at 3/page, i.e. comments ~178-180, still dated 2026-11-27: the T1-04 symmetry-degree certificates for both roots and the T2 gauge-equivariant syzygy lift). The current **tail was still not reached**; recorded as the same gap the 12:00-UTC peer run recorded, now with a measured depth. Nothing imported or replayed from it.
* `CURRENT_HANDOFF.md` and `RESTRICTED_LOWER_BOUND_REGISTRY.md` **not edited** (coordinator-owned). No permission, schedule, ownership, enabled-state or release-gate change.

## 11. Next lemma, ranked

1. **The order-robust family (§7).** Adapt the GPT22 / Li-Zhang directional-affine-extractor technique to a native EB family. Concretely: find a gadget whose boundary frontier is a quadric *and* whose variables cannot be forgotten early, then tile it on an expander so pathwidth is linear. The two failed designs in §9 show exactly which degree of freedom must be removed: the solver must not be able to reduce the boundary below `w` before the quadratic factor is processed.
2. **Join with RLB-030 on the native chart.** Theorem 2 here plus their Lemma 1 and transversal certificate (`t = 45 / 37`) would give a *proved* `d(F) ≤ n − t` for native frontier pieces, hence a native `a(F)` floor, on the unprojected chart. Needs their chart and owner IDs matched and their certificate independently replayed first.
3. **Test Corollary 5 directly on the RANDOM-3CNF-40 stall.** The 05:00 run reports RANDOM UNKNOWN at raw frontier cap 1501. Measure `d(F)` for the actual live systems at the stall: if the pieces are low-dimensional relative to the boundary, Corollary 5 says the stall is structural and raising the cap is wasted budget — which is a concrete, cheap, decisive experiment and the handoff already warns against repeating the identical order at a raised cap.
4. Decide whether cost-tagged (lane F) affine states change the picture: Theorem 1 is about covering only, so a cost-tagged union has *at least* this many pieces; the floor can only grow. Worth one sentence of confirmation rather than a run.

P vs NP **OPEN**. Release **BLOCK**. No public claim.
