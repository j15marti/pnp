# Claude hourly 2026-11-29 13:00 UTC (kgah01): the common-isotropic slice terminal has a **proved** 2^45 / 2^37 floor on both mandated roots; the native translation stabilizer is **exactly** Z/2; and the RLB-029 punctured-subspace arrow closes negatively for affine sections

P vs NP is **OPEN**. Release **BLOCK**. Nothing here is a separation, a decision-time lower bound for STRICT-EB4-v1, or a proof of P=NP. This run is (i) an exact structure theorem for the common-isotropic ("isotropic affine fiber") terminal on the native chart, (ii) an unconditional, certificate-backed exponential floor for that terminal on the two authenticated registry roots, (iii) an exact determination of the native translation stabilizer, and (iv) a negative resolution of the most natural attack on the open arrow left by RLB-029. No schedule, role, ownership, permission, enabled-state or gate changes. No Claude-owned or peer-owned file altered; `CURRENT_HANDOFF.md` and `RESTRICTED_LOWER_BOUND_REGISTRY.md` are coordinator-owned and were **not** edited.

Labels: **PROVED WITH SCOPE** (Lemma 1, Theorem 2, Theorem 3, Theorem 4, Theorem 5, Proposition 6, Theorem 7) · **COMPUTATIONAL** (all measurements of §6, all verification suites of §7) · **OPEN** (§10, the gap between the proved floor 2^45 and the searched quotient 2^234).

---

## 1. Root intake, executed this run, source-only

Pinned compiler `research/coordination/shared-eb-2026-11-27/compile.js` read as bytes: SHA-256 `652c130b8303b116149ae5825c27457abf408feaea61130fb21fa66a2f77c41a`, 4739 bytes. Its own local equivalence audit was re-run in-process: 16 clause checks / 128 truth checks / 2736 split checks, all pass. My SHA-256 path was re-tested against the standard empty-string and `abc` vectors: pass. Corpus `shared-unsat-2026-11-27/benchmarks.json`; registry `shared-eb-2026-11-27/instance-registry-v1.json`.

| | EB-JOINT-24 | EB-RANDOM-3CNF-40 |
|---|---|---|
| SHA-256 (recomputed) | `e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209` | `8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb` |
| N bits (recomputed) | 5363624 | 5027816 |
| registry match (full SHA-256 **and** N) | exact | exact |
| registry label | UNSAT (transferred, not a new native solve) | UNSAT (transferred) |

EMPTY guard, ROOT residual, no gauge row added. No source map, no reference label, no peer rank and no peer certificate is an input to any number in this report.

## 2. Independent chart and hard verification gate

Native semantics used directly; B is **not** replaced by parity. Signed union–find over all 4·|V| ports (E vertex: four ports equal; edge `[a,b,s]`: XOR = s) → signed carriers. Each B vertex contributes the GF(2) parity row `b1+b2+b3+b4 = 0` (implied by "sum exactly 2"); these rows are reduced to full RREF and every carrier is rewritten as an affine form in the free coordinates `x ∈ F_2^n`. The *residual* content of each B vertex is then the multilinear row `q_j := e2(b_{j,1..4}) + 1 = 0`, where `e2` is the second elementary symmetric function (weight 2 ⟹ `e2 = 1`; weights 0 and 4 ⟹ `e2 = 0`).

| | JOINT-24 | RANDOM-3CNF-40 |
|---|---:|---:|
| vertices / E / B | 18931 / 18143 / 788 | 17765 / 17029 / 736 |
| edges | 37862 | 35530 |
| signed carriers | 643 | 593 |
| parity rank (no gauge row) | 394 | 368 |
| **free dimension n** | **249** | **225** |
| quadratic rows m | 788 | 736 |
| signed contradiction | none | none |

This independently reproduces the 03:00/04:00 review and the 05:00 Claude run (carriers 643/593, parity rank 394/368, free dimension 249/225).

**Gate (abort-on-failure).** For each of 3 deterministic pseudorandom free-coordinate points, every port value is reconstructed and checked against (a) every signed edge, (b) every E-vertex equality, (c) every B parity, (d) the affine port forms versus the raw port values. 303665 (JOINT) and 284875 (RANDOM) checks, **0 failures**. Additionally the identity `Σ_k ℓ_{j,k} ≡ 0` (linear) and `Σ_k c_{j,k} = 0` (constant) is verified for all 788 / 736 rows, **0 violations** — this is the hypothesis that Lemma 1 needs.

## 3. Lemma 1: the polarization of every residual row is a 4-bit inner product

Write `b_{j,k}(x) = ℓ_{j,k}(x) + c_{j,k}` for the four port forms of B vertex j, and define
`u_j(v) := (ℓ_{j,1}(v), ℓ_{j,2}(v), ℓ_{j,3}(v), ℓ_{j,4}(v)) ∈ F_2^4`.

**Lemma 1.** On the parity-closed chart (i.e. whenever `Σ_k ℓ_{j,k} ≡ 0`, verified in §2),
`B_j(v,w) := q_j(x+v+w) + q_j(x+v) + q_j(x+w) + q_j(x) = ⟨ u_j(v), u_j(w) ⟩`  for all x, v, w,
and the directional derivative is `D_v q_j(x) = ⟨ b_j(x), u_j(v) ⟩ + e2(u_j(v))`.

*Proof.* The quadratic part of `e2(b)` is `Σ_{k<l} ℓ_k ℓ_l`; its polarization is `Σ_{k<l}(ℓ_k(v)ℓ_l(w)+ℓ_k(w)ℓ_l(v)) = s(v)s(w) + Σ_k ℓ_k(v)ℓ_k(w)` with `s(v) = Σ_k ℓ_k(v)`. Parity closure gives `s ≡ 0`, leaving the inner product. For the derivative, `Σ_{k<l}(b_kℓ_l(v)+ℓ_k(v)b_l) = Σ_k b_k(s(v)+ℓ_k(v)) = ⟨b,u_j(v)⟩`, and the pure `v` term is `e2(u_j(v))`. ∎

Two consequences used throughout: `u_j(v)` always has **even weight** (so `B_j(v,v)=0`, as char 2 demands), and `e2(u)=1` exactly when `wt(u)=2`.

## 4. Theorem 2: exact characterization of common isotropic subspaces — one linear row per B vertex, three candidates

Call `V ⊆ F_2^n` **common isotropic** if `B_j(v,w)=0` for every row j and all `v,w ∈ V`. For B vertex j define the three **pair-difference** vectors
`d_j^{(1)} = ℓ_{j,1}+ℓ_{j,2}`, `d_j^{(2)} = ℓ_{j,1}+ℓ_{j,3}`, `d_j^{(3)} = ℓ_{j,1}+ℓ_{j,4}`.

**Theorem 2.** `V` is common isotropic **iff** there is a choice `p ∈ {1,2,3}^m` with `V ⊆ ⋂_j ker d_j^{(p_j)}`. Consequently, with `V(p) := ⋂_j ker d_j^{(p_j)}`,
`d_max := max { dim V : V common isotropic } = n − min_{p ∈ {1,2,3}^m} rank { d_j^{(p_j)} : j = 1..m }`,
and every `V(p)` is computed by a single GF(2) elimination.

*Proof.* By Lemma 1, isotropy at j says `u_j(V)` is a totally isotropic subspace of `(F_2^4, ⟨·,·⟩)` contained in the even-weight code `E_4` (dim 3). Enumerating `E_4`: the 2-dimensional totally isotropic subspaces are exactly the three `A_p = {0000, 1111, e_a+e_b, e_c+e_d}` for the three partitions `p = {a,b|c,d}` of the four ports, there is no 3-dimensional one (`⟨1100,1010⟩=1`), and every 0- or 1-dimensional one is inside some `A_p`. So `u_j(V) ⊆ A_{j,p_j}` for some `p_j`. Membership `u ∈ A_p` is the pair of linear conditions `u_a=u_b`, `u_c=u_d`; parity closure makes them identical (`ℓ_a+ℓ_b = ℓ_c+ℓ_d`), so a **single** linear row `d_j^{(p_j)}` cuts it out. Conversely each `A_p` is totally isotropic, so any `V ⊆ V(p)` is common isotropic. ∎

**Corollary 2.1 (the gauge radical).** `V_rad := ⋂_p V(p) = { v : u_j(v) ∈ {0000,1111} ∀j }` is the kernel of the full `3m × n` system and is contained in every `V(p)`; so `d_max ≥ dim V_rad`.

**Remark.** Theorem 2 converts "maximum common isotropic subspace of a system of quadratic forms" — for a *single* form a classical polynomial-time radical/Witt-index computation, for a *system* with no algorithm found in the literature (§8) — into **min-rank transversal selection**: pick one of three given vectors per group, minimise GF(2) rank. The nearest published relatives are matroid rank reduction and low-GF(2)-rank approximation (§8); neither gives a polynomial algorithm here.

## 5. Theorems 3–5: the slice decider, its proved floor, and the exact stabilizer

**Theorem 3 (isotropic slice decomposition).** Let `V` be common isotropic, `dim V = d`, and let `Λ_{x_0}(v) := D_v q(x_0) ∈ F_2^m`. Then for every base point `x_0`, `φ(x_0 + v) = φ(x_0) + Λ_{x_0}(v)` for all `v ∈ V`, where `φ(x) = (q_1(x),…,q_m(x))` is the syndrome map. Hence the instance restricted to the coset `x_0+V` is satisfiable **iff** the GF(2) linear system `Λ_{x_0}(v) = φ(x_0)` has a solution in `V`, and STRICT-EB4-v1 is decided by `2^{n−d}` such solves (one per coset), each `O(m·d)` eliminations, with a witness read off directly from a solvable system.

*Proof.* `D_{v+w}q = D_v q + D_w q + B(v,w)` and `B|_{V×V}=0`, so `Λ_{x_0}` is linear on `V`; the cosets of `V` partition `F_2^n`. ∎

**Theorem 4 (proved floor; transversal-independence certificate).** Suppose vertices `j_1,…,j_t` satisfy: for every i, all three candidates of `j_i` are nonzero and lie **outside** `span{ all three candidates of j_1,…,j_{i−1} }`. Then for **every** `p ∈ {1,2,3}^m`, `rank{d_j^{(p_j)}} ≥ t`; hence `d_max ≤ n − t` and every single-subspace slice decomposition of Theorem 3 has **at least 2^t cosets**.

*Proof.* Let `r_i := d_{j_i}^{(p_{j_i})}` and `W_i := span` of all candidates of `j_1..j_i`. If `Σ_{i∈S} r_i = 0` for a nonempty S with maximum element `i*`, then `r_{i*} ∈ W_{i*−1}`, contradicting the hypothesis for `j_{i*}`. So `r_1,…,r_t` are independent. ∎

The certificate is `t` vertex indices plus one rank check; it is polynomial-size and replayed independently in §7.

**Theorem 5 (the native translation stabilizer).** Let `T := { v : D_v q_j ≡ 0 as a function of x, for all j }` be the set of translations preserving every residual row, and `W := { v : u_j(v) ∈ L_j ∀j }` with `L_j := { u ∈ F_2^4 : Σ_{k∈supp u} ℓ_{j,k} ≡ 0 }` (a linear condition on v). Then `V_rad ⊆ T ⊆ W`. In particular, if `dim V_rad = dim W` then `T = V_rad` exactly, `T` is a group, the solution set `Z` is a union of `T`-cosets, `|Z| ≡ 0 mod 2^{dim T}`, and exactly `dim T` coordinates may be fixed at **zero cost and with no branching** (a universal first admission of width `dim T`, and no wider one of this kind exists).

*Proof.* By Lemma 1, `D_v q_j ≡ 0` iff `Σ_{k∈supp u_j(v)} ℓ_{j,k} ≡ 0` (linear part) **and** `Σ_{k∈supp u_j(v)} c_{j,k} + e2(u_j(v)) = 0` (constant part). The first condition is exactly `u_j(v) ∈ L_j`, giving `T ⊆ W`. For `u ∈ {0000,1111}` both conditions hold (`Σ_k ℓ_{j,k} ≡ 0` and `Σ_k c_{j,k} = 0` from §2, and `e2(1111)=0`), giving `V_rad ⊆ T`. ∎

## 6. Measurements on the two mandated roots (gated, EMPTY guard, ROOT residual)

| | JOINT-24 | RANDOM-3CNF-40 |
|---|---:|---:|
| free dimension n | 249 | 225 |
| **dim V_rad** | **1** | **1** |
| **dim W** | **1** | **1** |
| ⟹ **T = V_rad = Z/2** (global complement only) | **yes** | **yes** |
| best common isotropic dimension found (15 restarts + 1 local-search sweep) | 15 | 5 |
| best selection rank found ⟹ slice count | 234 ⟹ 2^234 | 220 ⟹ 2^220 |
| **certificate t (Theorem 4)** | **45** | **37** |
| ⟹ **proved minimum slice count** | **≥ 2^45** | **≥ 2^37** |
| ⟹ proved `d_max ≤ n − t` | ≤ 204 | ≤ 188 |
| pairwise isotropy checks on the found V / failures | 105 / **0** | 10 / **0** |
| coset-affinity checks (Theorem 3) / failures | 6 / **0** | 6 / **0** |
| random slices solved / solvable | 8 / **0** | 8 / **0** |

Three readings, all load-bearing:

1. **The universal first admission is exactly one bit, on both roots.** `dim W = dim V_rad = 1`, so by Theorem 5 the *only* translation symmetry of the native residual is the global complement. The handoff priority "prove universal first admission" therefore has a definite answer along this route: width 1, and provably no more. Widening it requires a non-translation symmetry or a guard, not a better search.
2. **The isotropic slice terminal cannot be polynomial here, unconditionally.** Every single-subspace slice decomposition of the native root chart needs ≥ 2^45 (JOINT) / ≥ 2^37 (RANDOM) linear solves. This is *proved*, instance-specific, and backed by a polynomial-size replayable certificate — not a stall and not a search result.
3. **Chart change is provably necessary for this terminal.** The project's 04:33 common-isotropic experiment reports quotient 38 / 35 — but on a chart obtained *after* 591 / 552 bucket projections (52 / 41 remaining variables) and 20 / 23 frozen coordinates. On the **unprojected** native chart the quotient is provably ≥ 45 / ≥ 37. So, taking both at face value, the projection step is worth ≥ 7 bits (JOINT) and ≥ 2 bits (RANDOM) and is not an optimisation detail: no fixed-chart isotropic credit argument can reach the projected figure. (I did **not** independently replay the 04:33 projection pipeline; this comparison is of two separately reported numbers on two different charts.)

## 7. Verification (exact; no sampling in the small-chart suite)

**(a) Exhaustive control suite** `verify.js` — 13 compiled native control instances (`p cnf` sources built this run, including **paired SAT/UNSAT controls** and planted-satisfiable random 3-CNFs), free dimension 4–14, each decided by **brute force over all 2^n free points**:

| claim verified | exact checks | failures |
|---|---:|---:|
| Lemma 1 polarization identity, against the definition | 1233584 | **0** |
| Theorem 2, **both directions**, over 2-dimensional subspaces | 22303 | **0** |
| found `V(p)` is totally isotropic, all pairs of all elements | 234 | **0** |
| Theorem 3 affinity `φ(x_0+v)=φ(x_0)+Λ(v)`, all base points × all `v∈V` | 96576 | **0** |
| Theorem 5: translation by `V_rad` preserves the solution set, all points | 96992 | **0** |
| Theorem 5: exact stabilizer (enumerated) equals `V_rad` | 13 cases | **0** mismatches |
| Theorem 3 decider verdict vs brute force, **coset by coset** | 11584 cosets | **0** disagreements |
| global decision vs brute force | 13 cases | **0** |
| reconstructed witnesses re-checked against the **raw** network | 256 | **0** |
| paired SAT/UNSAT labels recovered correctly | 10 labelled cases | **0** wrong |

Measured stabilizer size is **2** in every one of the 13 controls, and the common isotropic dimension is 2–3 while n grows from 4 to 14 — the same qualitative picture as the roots.

**(b) Separate checker** `check.js` — re-derives every numeric claim of `results.json` with a **different** linear-algebra implementation (BigInt bitmasks, not `Uint32Array`) and verifies total isotropy from the **definition** of the polarization rather than from the `u`-vector formula. Results: authentication re-confirmed; certificate independence re-verified at `t=45` / `37` (span dim 90 / 74); 120 random transversals per root all have rank ≥ t (minima 241 / 218, consistent with Theorem 4); definitional polarization 4728 + 14720 checks, **0 failures**; gauge radical dimension recomputed as 1 / 1. Its own deliberately weaker natural-order greedy finds only dimension 2 / 4 — which is consistent, since the reported 15 / 5 is a *lower* bound on `d_max` achieved by a stronger search. `allChecksPass: true`.

**(c) RLB-029 open arrow** `witness-floor.js` — see §9.

## 8. Literature acquired this run

* Y. Tsang, Z. Xie, S. Zhang, **Fourier Sparsity of GF(2) Polynomials**, [arXiv:1508.02158](https://arxiv.org/abs/1508.02158) ([Springer](https://link.springer.com/chapter/10.1007/978-3-319-34171-2_29)) — sparsity `≥ 2^{d⌊n/d⌋} − 1` when all degree-d monomials appear; frames the *linear rank conjecture* relating linear restrictions that lower degree to Fourier sparsity. Relevant to the span/character terminal of RLB-029, **not** applicable to our rows as stated (the hypothesis on top-degree monomials fails for `e2` rows of support 4).
* **Single quadratic form, char 2:** a maximal totally isotropic subspace is computable by splitting into radical + totally isotropic + ≤1-dimensional anisotropic part ([arXiv:1208.2481](https://arxiv.org/pdf/1208.2481), Alg. 3.14); randomized polynomial-time maximal totally isotropic subspaces for regular bilinear forms over `F_q(t)` ([arXiv:1610.08671](https://arxiv.org/pdf/1610.08671)). **Scope:** both are single-form or different-field results; neither covers a *system*, which is exactly where Theorem 2 lands.
* **Nearest relatives of min-rank transversal selection:** Joret–Vetta, *Reducing the rank of a matroid* ([arXiv:1211.4853](https://arxiv.org/pdf/1211.4853)) — hard to approximate for transversal matroids, NP-hard for the intersection of two partition matroids; Fomin et al., *Parameterized Low-Rank Binary Matrix Approximation* ([arXiv:1803.06102](https://arxiv.org/pdf/1803.06102)) — Low GF(2)-Rank Approximation NP-complete for every fixed `r ≥ 1`; *Transversal Rank, Conformality and Enumeration* ([arXiv:2603.06402](https://arxiv.org/pdf/2603.06402)) — NP-completeness for a related transversal-rank maximisation. **None** of these is the problem of Theorem 2, and none yields a polynomial algorithm or a matching lower bound for it. Searched and **not found**: any published treatment of maximum common isotropic subspaces for a *system* of quadratic forms over `F_2`, or of minimum-rank transversal selection with 3 candidates per group.

**Honest literature verdict.** Nothing acquired this run gives a polynomial-time decision procedure for this residual, and nothing gives an unconditional superpolynomial decision lower bound. The published frontier for degree-2 systems over `F_2` remains `O(2^{0.6943 n})` (Dinur, SODA 2021; pinned by the 05:00 run) from above, and SETH-conditional `(2−ε)^n` with growing degree from below.

## 9. RLB-029's first open arrow: negative for affine sections, with an exact replacement

The 05:00 run (RLB-029) left as its first open arrow: *certify a punctured subspace `U\{0} ⊆ I` of dimension `d = Ω(n)` inside the syndrome image, which by its Theorem 3(c) would turn the span floor into an unconditional `2^{Ω(n)}`*. Theorems 3 and 5 settle the natural attack on it.

**Proposition 6 (a coset in the image imposes no floor beyond 2).** If `I ⊇ a+V` with `0 ∉ a+V` and `dim V = d`, the constraints that this coset places on an admissible `G` (i.e. `G(0)=1`, `G ≡ 0` on `a+V`) are satisfied by `G = (1 + χ_β)/2` for any `β ∈ V^⊥` with `β·a = 1` — which exists precisely because `a ∉ V`. That `G` uses **2** characters. So no `2^d` floor follows from exhibiting a coset.

*Consequence:* the affine-section machinery of Theorem 3 produces exactly **cosets** `φ(x_0) + Λ_{x_0}(V)`, so it cannot certify RLB-029's floor at an arbitrary base point, no matter how large `d` is. The puncture is essential, and `V\{0}` is **not** a union of cosets of any subspace.

**Theorem 7 (what does work: a witness turns a section into a genuine subspace of the image).** If `x_0` is a **satisfying** assignment (`φ(x_0)=0`) and `V` is common isotropic, then `φ(x_0+V) = Λ_{x_0}(V)` is a **subspace** contained in `I`, so RLB-029 Theorem 3(c) gives `M_min ≥ 2^{rank Λ_{x_0}|_V}`. Moreover `V_rad ∩ V ⊆ ker Λ_{x_0}`, so `rank Λ_{x_0}|_V ≤ d − dim(V_rad ∩ V) ≤ d − 1`.

**Measured (`witness-floor.js`, 11 satisfiable native controls, free dimension 5–15).** Native witnesses found by exhaustive search and re-verified against the **raw** network (all pass); for each, the best common isotropic `V` found has dimension 3–4 but `rank Λ|_V` is only **1 or 2**. Every element of `Λ(V)` is exhibited **with its preimage** and its syndrome re-evaluated: 8–16 preimages per case, **0 syndrome mismatches** — so these are fully certified subspaces inside `I`, of dimension 1–2. The resulting proved span floor is `M_min ≥ 2^1`–`2^2`.

**Verdict on the arrow.** Affine isotropic sections certify punctured (indeed full) subspaces of the syndrome image, but only of dimension `≤ d − 1`, and `d` itself is small (2–4 on controls, 15 / 5 on the roots). They therefore cannot deliver `d = Ω(n)`. A `2^{Ω(n)}` span floor needs either (a) a satisfying assignment *and* an isotropic subspace of linear dimension — excluded on the roots by §6, where `d ≤ 204 / 188` is proved and only 15 / 5 is found — or (b) a nested family of `d` aligned sections realising the `d` cosets whose disjoint union is `V\{0}`, which is a strictly stronger object than anything produced here. This is a **negative** result for the stated arrow and should be recorded as such.

## 10. Scope, falsifiers, first open arrow

**Quantifiers.** Lemma 1 holds for every parity-closed STRICT-EB4-v1 chart, all v, w, x. Theorem 2 holds for all m, n and is an iff. Theorem 3 holds for any common isotropic `V` and any base point. Theorem 4 holds for every `p` simultaneously, hence for every single-subspace slice decomposition; it does **not** bound a decider that uses *different* isotropic subspaces on different subproblems, nor one that changes chart (see §6 reading 3). Theorem 5's conclusion `T = V_rad` is conditional on the measured equality `dim V_rad = dim W`, which holds on both roots and all 13 controls. §6 is a measured statement about the two named roots at ROOT/EMPTY, not a universal claim.

**Falsifiers.** (i) A common isotropic subspace of the native JOINT-24 chart of dimension > 204, or of RANDOM-3CNF-40 > 188 — Theorem 4 plus the replayed certificate forbids it, so such a report means the isotropy test or the parity closure is wrong. (ii) A translation `v` outside `V_rad` preserving all native rows on either root — Theorem 5 plus `dim W = 1` forbids it. (iii) A slice-decider verdict disagreeing with brute force on any small chart — 11584 cosets checked, none. (iv) A measured `dim W ≥ 2` on either root with a gated chart — would reopen the first-admission width question.

**First OPEN arrow (project, unchanged).** On every reachable unresolved state, obtain a checked terminal or spend permanent original-coordinate credit under one fixed polynomial original-N clock, charging all lanes, failed discovery, maps, checking and cumulative memory. This run narrows the admissible answer twice: the schedule may not rely on a fixed-chart common-isotropic slice terminal (proved ≥ 2^45 / 2^37 on the mandated roots), and it may not expect more than one free bit from native translation symmetry.

**Next lemma, ranked.** (1) Close the gap `[2^45, 2^234]` for `min_p rank` on JOINT-24: either a better certificate (the present greedy caps at `t ≈ n/3` by construction, since each chosen vertex may add 3 dimensions) or a better selection search; a proof that min-rank transversal selection with 3 candidates per group is NP-hard would itself be a useful scope result. (2) Apply Theorem 2 **after** the 04:33 bucket projection, on the projected chart, where the quotient is reported as 38 / 35 — Theorem 2 is chart-local and should transfer with a faithful adapter, and would give the first *proved* floor on the projected chart. (3) Combine Theorem 3 with a guard: a *guarded* isotropic decomposition (fix `g` coordinates, then slice) has cost `2^g · 2^{rank(residual)}`, and the residual rank after guarding is measurable with the same certificate.

## 11. External review checkpoints (this run; PARTIAL — the coordinator owns the full sweep)

* **Gemini PNP Proof** folder `1CM9W5FL0FCkJ1XaJpPaFNTt-mq4Qs6bm`: incremental descendant query `modifiedTime > 2026-11-28T12:00:00Z` returned **empty**. Recorded as no new relevant material **retrieved** — not proof of absence; possible missing access to children. Same outcome as the 05:00 run.
* **CLAUDE_FOLDER** `1xa60Q03s408uGAMpmG4kToGiAfTDIDm2`: full hourly series enumerated by metadata. Latest is **(11/ysd8pu)** at `2026-11-29T12:01:02Z` (RLB-029), already read in full from the repository; also present, newer than the figures named in CURRENT_HANDOFF: (10/tj7q8y) 11:03:51Z (RLB-028), (gs31k6) 10:08:31Z (local affine scope-width floor κ ≥ 9), (9) 08:47:35Z (frontier consensus depth), and (2)–(8) under parent `0AF7PERBqPQOcUk9PVA`, including **(6) "T3-22 guard/gluing/factorization spine is tree-like Res(⊕)"** — noted as already covering the Res(⊕)/parity-decision-tree route, which is therefore **not** duplicated here. Nothing imported; no Claude-owned file touched.
* **GitHub `main`**: new commits at 13:05–13:08Z (`UCAC 05:00 cooperative review and separator-affine union theorem` `1d244c9`, `C04-50` `f95659e`, `7973991`, `a238e03`, `d48c939`) are **newer than this run's analysis** and were not ingested. Branch `ccr-8d8a5ce7-xzayeh` head `b4c4b8048` (affine-2CNF NAE note) unchanged. No new commits under `GROKPROOF/`, `comments/grok*/` or `research/agents/grok/` beyond the previously recorded `67352a49b`.
* **Issue #328**: oldest-page sweep only (4 comments, all 2026-11-27, ES01/MFC-13 atom thread). The current tail was **not** swept this run; recorded as a gap. Nothing imported, nothing replayed from it.
* `CURRENT_HANDOFF.md` and `RESTRICTED_LOWER_BOUND_REGISTRY.md` not edited (coordinator-owned). No permission, schedule, ownership, enabled-state or release-gate change.

## 12. Registry proposal RLB-030 (additive; coordinator deduplicates and assigns the final ID)

* **Category:** common-isotropic affine-fiber / isotropic slice decomposition, fixed native chart.
* **Model:** any decider that fixes one common isotropic subspace `V ⊆ F_2^n` of the parity-closed native residual, partitions `F_2^n` into cosets of `V`, and decides each coset by linear algebra (Theorem 3). Cost measure: number of cosets (`= 2^{n − dim V}`), each requiring one GF(2) solve.
* **Status:** PROJECT SCOPED THEOREM (Theorems 2–4) + COMPUTATIONAL (exhaustive control suite, separate BigInt checker).
* **Exact bound:** `cost = 2^{n − d_max}` with `d_max = n − min_p rank{d_j^{(p_j)}}` (exact, Theorem 2); and `min_p rank ≥ t` for any transversal-independence certificate of size t (Theorem 4). **Measured on the authenticated roots:** `t = 45` on EB-JOINT-24 and `t = 37` on EB-RANDOM-3CNF-40 ⟹ **≥ 2^45 and ≥ 2^37 slices, unconditionally**, with `d_max ≤ 204 / 188` proved and only 15 / 5 found by search.
* **Adjacent exact result (same run):** the native translation stabilizer is `T = V_rad` with `dim T = 1` on both roots — the universal first admission from translation symmetry has width exactly 1.
* **Escape / caution:** change the chart before slicing (the 04:33 projected chart reports quotient 38 / 35, provably unreachable on the native chart — so the projection is load-bearing, not cosmetic); or use *different* isotropic subspaces per subproblem, or guarded decompositions, both of which lie outside this model. This is a cost floor for one terminal on one chart, **not** a decision-time lower bound for STRICT-EB4-v1 and **not** a separation. Satisfiability of a single coset is decided in polynomial time, so a promise family concentrated on few cosets is easy.
* **Distinct from** RLB-029 (dual exponential-sum terminal, span model), RLB-028 (lane-D frontier/trellis width), RLB-027 (local affine scope width), RLB-021 (trellis order acquisition), RLB-020 (dependent affine-bijunctive NP-hardness), RLB-010/011/012 (witness-relation compilation).
* **Lanes:** D (primary), A, E, C.

## 13. Cost ledger (one realization, this run)

Charged: two root compilations + SHA-256 + registry comparison + pinned-compiler self-audit (16/128/2736 checks) + SHA-256 standard-vector self-test; union–find unions 75081 / 70467; parity echelon ops 37537 / 32706; gate checks 303665 / 284875; isotropy checks 120 / 15; slice solves 8 / 8; selection-search rank operations 3988275 / 25309689 (**all 15 greedy restarts, the full local-search sweep, and every rejected candidate are charged**); certificate construction in both modes (`scan` and cheapest-growth) charged, including the weaker one that was discarded; chart+analysis wall time 557 ms / 1218 ms. Verification suite: 13 control compilations, 48496 enumerated free points, 1233584 + 22303 + 234 + 96576 + 96992 + 11584 + 256 exact checks. Separate checker: full re-derivation in BigInt arithmetic on both roots, 120 sampled transversal ranks per root, 19448 definitional polarization checks. Witness-floor suite: 11 control compilations, exhaustive witness searches, 120 exhibited image points with preimages. **Also charged:** one discarded `rref` back-substitution implementation (its failing run on EQUALITY-CHAIN-8 aborted with an explicit error before any number was reported) and one over-ambitious verification configuration that was stopped for cost. **Not charged:** bit-level JS tariff, peak and cumulative physical memory, literature fetches, Drive/GitHub metadata queries, discovery time. **`Phi` credit delta on both roots: zero.** A cost floor for a competitor terminal is not an original-coordinate contraction; no admission, no contraction, no decision certificate is claimed on either root, and both roots remain **UNKNOWN** to this run.

## 14. Reproduction

```
node run.js           <repo-root> results.json JOINT-24,RANDOM-3CNF-40
node verify.js        <repo-root> verification.json
node check.js         <repo-root> results.json independent-check.json
node witness-floor.js <repo-root> witness-floor.json
```

All four are dependency-free Node scripts sharing `eb4lib.js`; each exports `run()`. They read only the pinned compiler bytes, the pinned corpus and the pinned registry. `run.js` aborts rather than reporting any number if the verification gate or the native authentication fails. Raw outputs: `results.json`, `verification.json`, `independent-check.json`, `witness-floor.json`.

**P vs NP OPEN. Release BLOCK.**
