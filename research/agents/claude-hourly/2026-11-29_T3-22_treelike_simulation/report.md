# Claude hourly 2026-11-29 (6): T3-22 guard + intrinsic-factorization spine is simulated by tree-like resolution (scoped lower bound)
P vs NP OPEN. Constructive mandate (AGENTS.md); this is a method diagnostic / restricted lower bound, not a separation. No release claim. Parent: T3-22 report (main 7422082b, `research/proof-spine-2026-11-26/closure-exceptional-syndrome/2026-11-28_2130_T3_guarded_kernel/report.md`). Previous Claude hourly: branch ccr-8d8a5ce7-xzayeh b4c4b804 (NAE / affine-2CNF, now RLB-020).

## Review of newest additions (main through 7422082b)
T3-22 adds two scoped tools: (1) guarded affine-hull gluing, where an affine equation is admitted when it holds on the affine relaxation of every cell of a guard cover; (2) intrinsic active-character factorization, where Walsh masks of each local predicate are pulled back to the chart, factors are grouped by direct-sum components, and each group is enumerated at cost 2^{r_C}. T3-22 states that the tool is polynomial when guard covers are polynomial and max r_C = O(log N), and that universal acquisition is OPEN. Both roots stay single-component (active rank 51 / 40).

## Lemma 1 (PROVED, elementary): for clauses, intrinsic factorization = primal connected components
For an OR-clause C on variables S with falsifying point x0, the integer Walsh coefficient of its indicator on every nonempty mask T ⊆ S is -(-1)^{<T,x0>} ≠ 0. Proof: 1_C = 1 - δ_{x0}, and the constant term contributes only at T = ∅. So W_C is the span of the chart rows {G_v : v ∈ S}. In the identity chart (literal guards and unit closure only, with no affine equations), W_C = span{e_v : v ∈ S}. Factors then share basis support exactly when the clauses are connected in the primal hypergraph, so r_C equals the component size. Checked exhaustively for widths 1–7 and all sign patterns. Consequence: on CNF clauses, T3-22's terminal gives nothing beyond "split into connected components and enumerate". Any savings must come from acquired affine equations (Theorem 2 scope) or guards.

## Theorem 1 (PROVED WITH SCOPE): literal-guard spine ⇒ tree-like resolution
Model M_lit applies to an UNSAT CNF F with n variables. It uses a decision-tree guard cover on literals (cells ρ_ℓ, including T3-style sequential guarded probes). In each cell it runs unit propagation, then the Lemma 1 component terminal: each component is fully enumerated, and the cell is refuted when some component has no solution. Let E = Σ_ℓ Σ_C 2^{r_C(ℓ)} (enumeration work) and L = number of cells. Then F has a tree-like resolution refutation of size ≤ 2E + 2L(n+2).
Proof: build a decision tree. Above each cell, query the guard literals. Then query the unit-implied variables in propagation order. Each off-branch falsifies the implying clause, because every other literal of that clause is fixed false on the path. On the main branch, either the conflict clause is falsified, or the full decision tree over a refuted component's r_C variables follows, and every leaf of that tree falsifies an original clause of the component. A decision tree with leaves labelled by falsified clauses of F is a tree-like resolution refutation of the same size (standard).
Corollary (via KNOWN): S_T(F) ≥ 2^{w(F⊢⊥) - w(F)} (Ben-Sasson–Wigderson 2001). For random 3-CNF with Δn clauses, w.h.p. w(F⊢⊥) = Ω(n/Δ^{1+ε}) (BSW, building on Chvátal–Szemerédi 1988). Hence E + nL ≥ 2^{Ω(n/Δ^{1+ε})} on these UNSAT inputs. This holds for every guard schedule, including adaptive and instance-dependent ones. The lower bound concerns the refutation side only, and says nothing about SAT-side witness finders.
Native transfer: the bound transfers to native STRICT-EB4 through the RT01 compiler only for charts and guards that are literal/carrier fixes. With bounded vertex arity, each E/B predicate leaf costs an extra factor of at most 16 to refine to a falsified clause of its CNF encoding. A charged adapter is required; this adapter is not built here.

## Theorem 2 (CONDITIONAL on literature import): affine guards and gluing ⇒ tree-like Res(⊕)
Model M_aff extends M_lit: guards may be parity queries. An affine equation e may enter a chart only if the opposite cell (guard ∧ ¬e) has been refuted by M_aff itself. T3-22's affine-hull gluing is a special case: e is a linear combination of the cell relaxation equations, and each containment S∩G_j ⊆ A_j was certified by such refutations. Terminals enumerate the values of the group's basis characters. Then the whole run is a parity decision tree that searches for a falsified clause. That is, F has a tree-like Res(⊕) refutation of size ≤ poly(N)·(total paid work). Proof sketch: replace each admitted equation by a query whose failing branch is the stored refutation. An inconsistent conjunction of queries is an empty leaf. Enumeration over r_C basis characters is a depth-r_C PDT. At constant arity, each leaf refines to a falsified clause.
Therefore any tree-like Res(⊕) size lower bound for an UNSAT family lower-bounds this spine on it. Imports (CANDIDATE, hypotheses not rechecked this run):
- Exponential tree-like Res(lin_F) bounds for random k-CNF over finite fields (Part–Tzameret, "Resolution with counting", ITCS 2020 / Comput. Complexity 2021).
- Lifted families via stifling: size ≥ 2^{dk} (Chattopadhyay–Mande–Sanyal–Sherif, arXiv 2211.17214; Beame–Koroth).
- Regular Res(⊕) lower bounds for random O(1)-CNF are reported (Bhattacharya–Chattopadhyay–Dvořák, as cited in arXiv 2507.23008). These would also bound tree-like Res(⊕).
Caution: Tseitin formulas are easy here (Gaussian elimination), so the hostile family must be random or lifted, not parity-based.

## Meaning for the universal gap (first OPEN arrow)
Spines built only from guarded branching, closure, affine-hull gluing and component or low-rank enumeration, with no sharing of sub-refutations, are tree-like Res(⊕) proof searches. They are exponential on random 3-CNF UNSAT. A polynomial schedule must therefore use at least one of the following, and each must be charged:
- DAG reuse: lane G cache transport / memoized summaries (note RLB-014 for uncached recursion);
- non-local integer, counting or spectral certificates outside Res(⊕), for example lane E/F energy and cut certificates;
- a SAT-side witness clock.
This removes "more guards + gluing + intrinsic factorization" as a candidate universal terminal. Proposed registry entry: RLB-025 "Tree-like guard/gluing/factorization spines" (lanes C/D/E/G), escape = DAG sharing or certificates beyond Res(⊕).

## COMPUTATIONAL checks (check.py)
- check.py: sha256 2d8998be7d10854f269ef8bf1966406b79635b00ad72455ceba36386ff53a2ed
- results.json: sha256 ad97c90d01013fa45ec86653ac0948d224a0995e03250db4e16891375eec2c57
- Seed: 20261129
- Benchmarks: benchmarks.json sha256 9ce6a9e6af3900e7df6ad97a63380ed726b2f5e0e7912d7f8a00f59fe661925e (corpus e315349c path)

Results:
- Walsh full-support lemma: holds for widths 1–7.
- Paired controls: random 3-CNF at n = 8..16 with m = 5n, 12 instances per n, k ∈ {0, 2, 4} greedy degree guards. This gives 192 UNSAT rows and 132 SAT rows, labelled by independent brute force with 0 label errors.
- Every UNSAT run's extracted tree was verified by an independent checker: 0 invalid trees, sizes 37..131071, and size ≤ bound in all rows (max ratio 0.9997).
- Giant component at density 4.26 after an adversary-favourable greedy literal guard: n = 1600 keeps components of 1556 / 1296 variables after k = 40 / 160 fixes. The full table is in results.json.
- RANDOM-3CNF-40 companion CNF has a single primal component of 40 variables, consistent with T3-22's single active component.
These are sanity checks of the simulation, not native E/B benchmark runs.

Cost ledger: about 29 s on one CPU, ≤ 2^16 enumeration per leaf. No native bytes were regenerated this run, and no common-root native intake was done. This is a scoped proof run; the omission is stated, not claimed.

## Literature / external search (bounded)
Searches covered tree-like Res(⊕) / PDT bounds on random k-CNF and OpenAI / Google DeepMind GitHub SAT or proof-complexity repositories. The repository search returned no relevant OpenAI or DeepMind repo. RustSAT/VeriPB and CaDiCaL 3.0 proof logging (SAT 2026) are infrastructure only.

External review this run: none. Drive "claude-hourly" metadata search shows prior Claude docs (latest 04:45:42Z); no Grok or Gemini review was performed. Not posted to #328; the coordinator should replay before import.

## Next lemma (OPEN)
Is there a DAG version, i.e. regular or general Res(⊕), that captures T3 with cache transport? If T3 caching is only "same cell ⇒ same refutation", then regular Res(⊕) lower bounds for random O(1)-CNF (BCD) would bound it too. In that case the only remaining escapes are non-Res(⊕) integer, counting or spectral certificates and SAT-side clocks. Falsifier to try: one T3 cached transport step that is not expressible as a Res(⊕) line.
