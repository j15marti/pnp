# NC01: Repeated nesting of heterogeneous methods toward universal closure

**Date:** 2026-11-29, 08:32 Pacific.  
**Scope:** original-input-preserving SAT/E/B research, with authenticated native roots and secondary CNF/XOR experiments.  
**Status:** PROVED WITH SCOPE for the fixed-point, symmetry, guarded-chain and accounting lemmas; COMPUTATIONAL for the prototype; CONDITIONAL for the global time implication; OPEN for universal effective admission. No P=NP or P≠NP resolution is claimed.

## 1. Outcome

Repeated nesting is useful when it lets one method operate on an exact residual created by another method. This experiment demonstrated three distinct effects:

1. Exchanging an affine relation with binary implication reasoning can refute an input on which unit-only communication reaches an unresolved fixed point.
2. Guarded recursion can expose parity and binary structure absent at the root, producing a decision after a shallower procedure stalls.
3. Exact complement symmetry inside the recursive solver, combined with an input-derived variable ordering, can make the guarded procedure affordable on a previously capped native residual.

On the authenticated native RANDOM-40 projection, source-order depth-three nesting returned UNKNOWN after the 2,000,000-event budget was crossed. The same depth, with checked complement symmetry and fixed occurrence-degree ordering, returned UNSAT in 148,942 selected events and 36 expanded states. This is an instance-level improvement in the partial prototype. The protected native baseline already refuted this instance, so this is not a newly discovered UNSAT input or a demonstrated improvement over an optimized SAT solver.

The strongest proof refinement is to bound the total work of the nested computation rather than impose a universal logarithmic depth limit. An asymmetric chain can be deep and remain polynomial. The remaining universal theorem must show that a concrete dispatcher always acquires an affordable exact successor or terminal.

## 2. Exact input authentication and preprocessing

Both native inputs started with EMPTY guard and ROOT residual. Compiler, corpus and identity-registry versions were pinned:

| Dependency | Commit | Path |
|---|---|---|
| Strict E/B compiler | 21b9d53fb8166c819b24e708656c742cd3c24f10 | research/coordination/shared-eb-2026-11-27/compile.js |
| CNF corpus | e315349cd6c1fe3fa696504859f28312f6aab69a | research/coordination/shared-unsat-2026-11-27/benchmarks.json |
| Native identity registry | 0c14cdc57925788cf7a451dcd5aa171dce860f2c | research/coordination/shared-eb-2026-11-27/instance-registry-v1.json |
| Protected native normalizer and search | 395b3b40f61fd5d86cd5b4a0a2937d4594c4ab4d | research/coordination/2026-11-29_0700_UCAC_review/native.js |

The original strict model has E vertices with four equal port bits, B vertices with integer port sum exactly two, and signed edges requiring the XOR of their endpoint bits to equal the edge sign. The B predicate was preserved exactly, not replaced by parity.

| Native input | SHA-256 of original bytes | Original N in bits |
|---|---|---:|
| EB-JOINT-24 | e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209 | 5,363,624 |
| EB-RANDOM-3CNF-40 | 8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb | 5,027,816 |

The compiler regenerated the exact registered bytes. Its local audit covered 16 clause/anchor cases, 128 local truth checks and 2,736 long-clause splitting checks. Signed DSU normalization retained physical port maps. The existing bounded bucket procedure performed exact existential projection and checked each small projected table in both directions. It left 30 variables/149 factors for JOINT and 41 variables/183 factors for RANDOM. A new exporter encoded each forbidden local row as a clause and exhaustively verified this local equivalence in 1,800 and 2,928 assignments respectively.

The resulting native projected CNFs have 298 and 368 clauses. Their hashes are 23555039a550ea4695e22e304cd236b0e50879ba881398288a06f9d8c0642ef5 and 6408db34de79458e3a2e069020a889da9e9de038da733363778b568fcd73c2e0. Source coordinates, owner sets, elimination maps and reverse lifts are regenerated and retained in the large native JSON files. These are source-only projections; the smaller companion source CNFs are separate experiments.

The reproduced baseline returned UNSAT in 47/131 nodes and passed its separate scalar tree replay. It shares its physical normalizer with this run, so that replay is not an independent physical adapter implementation. The new solver did not use baseline branch choices, proofs or labels during discovery. Baseline results were used afterward for comparison.

## 3. What was implemented

The base solver provides unit propagation; exact extraction of complete small CNF parity blocks; unrestricted-width Gaussian elimination on explicit XOR rows; binary implication reasoning; transfer of binary affine equalities into implication edges; transfer of implication SCC equalities back into affine rows; exact affine and binary terminals; disjoint-component splitting; recursive exhaustive literal guards; failed-literal deductions; common forced facts from both branches; and exact syntactic residual caching.

Every child receives an exact restriction of its parent. UNKNOWN values contain only sound forced consequences. Chosen witness values from an already solved component are not exported as forced facts. A SAT result is checked against the original problem supplied to that solver call. A work or nesting cap returns UNKNOWN.

The small-scope parity extractor is one bounded discovery proposal, not a theorem restricting the complete proof architecture to bounded width. Explicit affine rows can have arbitrary support. Matching, flow, spectral discovery, general energy certificates, arbitrary prime arithmetic and the full eight communicating lanes were not implemented in this pilot. Source clause all-true/all-false counts, signed squared-truth descriptors, mod-3 residues and exact positive/negative rails were checked separately as descriptors, not used as SAT or UNSAT decisions.

The symmetry extension checks whether complementing all active variables permutes the exact CNF clause set and the explicit XOR row set. Fixed occurrence-degree ordering is a sign-preserving variable bijection computed from the projected input. It changes the deterministic order in which guards are tried; it is not an optimal-order oracle.

## 4. Native ablation results

Each run has its own 2,000,000 selected-event cap. The guard depth is unresolved look-ahead depth, not maximum call-stack depth: a permanent forced assignment can permit another epoch using the same look-ahead allowance. All failed probes within a run are retained in its counters.

| Input and method | Depth | Result | Selected events | Expanded states |
|---|---:|---|---:|---:|
| JOINT, flat base closure | 0 | UNKNOWN | 3,768 | 1 |
| JOINT, source-order nesting | 1 | UNKNOWN | 278,700 | 61 |
| JOINT, source-order nesting | 2 | UNSAT | 61,821 | 13 |
| JOINT, source-order nesting plus symmetry | 1 | UNSAT | 31,809 | 6 |
| JOINT, source-order nesting plus symmetry | 2 | UNSAT | 26,906 | 5 |
| RANDOM, flat base closure | 0 | UNKNOWN | 8,066 | 1 |
| RANDOM, source-order nesting | 1 | UNKNOWN | 754,287 | 83 |
| RANDOM, source-order nesting | 3 | UNKNOWN at cap | 2,000,001 | 235 |
| RANDOM, source-order nesting plus symmetry | 3 | UNSAT | 1,160,321 | 170 |
| RANDOM, degree-order nesting | 3 | UNSAT | 465,970 | 107 |
| RANDOM, degree-order nesting plus symmetry | 2 | UNSAT | 240,745 | 53 |
| RANDOM, degree-order nesting plus symmetry | 3 | UNSAT | 148,942 | 36 |

The extra event at a cap is the counter update that triggers stopping. It is not a false UNSAT classification. Every symmetry-enabled native run accepted exactly one complement pin. Degree ordering alone helped RANDOM but produced more states on JOINT than the original order. Thus a single favorable heuristic should not be promoted to universal admission.

All 24 symmetry/order/depth comparisons together used 13,653,075 selected events. The 148,942-event winning run is not the cost of the whole research session or of discovering this configuration. The common native preparation must also be counted in any end-to-end algorithm. That prefix includes 299,557/281,477 DSU traversals, 12,608/11,776 occupancy checks, 206,611/175,301 bucket-candidate probes, 16,356/16,192 projection checks, and the same number of reverse checks. These event types are documented separately rather than equated to bit operations. Compiler work, file I/O, Python object normalization, hashing, all allocations, peak memory and cumulative memory do not have a complete common measured ledger.

The smaller companion CNFs both close under guarded nesting: JOINT at depth one and RANDOM at depths two/three. They are not substitutes for the native original-N experiment. No speed claim is made by comparing their counts with the different native representation.

## 5. A minimal example explaining the useful interaction

Let

\[
A=(x\lor y)\land(\neg y\lor\neg z),\qquad
B=(x\oplus y=0)\land(y\oplus z=0).
\]

The solutions of A are 010, 100, 101 and 110; those of B are 000 and 111. Neither module alone forces any individual variable. The affine hull of A's solution set is the entire three-dimensional Boolean space. Exact solvers communicating only forced values, or replacing A by its affine hull, therefore miss the contradiction.

Exporting the exact relation from B gives x=y=z=t. Substitution into A gives t AND NOT t. The combined input is UNSAT. In the prototype, disabling affine-to-binary relation transfer returns UNKNOWN at depth zero, while enabling it returns UNSAT without branching.

This is a communication-interface falsifier, not an unrestricted lower bound. The stronger module immediately escapes it. It is recorded as supplemental diagnostic evidence under existing RLB-023, with its exact scope retained.

Guard labels require the same care. The relations {(0,0),(1,1)} and {(0,1),(1,0)} on (g,x) are disjoint, although each projects to all possible values of x and g separately. Nested methods must retain the joint guarded relation, not independent marginals.

## 6. Scoped fixed-point theorem

Let C_1,...,C_k be monotone, inflationary, sound deduction operators on a fixed fact universe U_N. If |U_N| is polynomially bounded, every fact and state is polynomially encoded, and every operator call has one fixed polynomial bit-cost bound, cyclic saturation reaches the least common fixed point in at most k(|U_N|+1) calls.

Each changing pass inserts at least one new fact, so there are at most |U_N| such passes. Monotonicity keeps every iterate below any common fixed point above the initial state. The first unchanged pass is therefore the least common fixed point.

After that point, no finite rearrangement or nesting of those same operators on that same domain creates new information. Further progress needs a new guarded context, a new exact relation or representation operation, or a stronger admissible inference. Expanding the fact universe may be productive, but its total acquisition and representation costs must then be bounded globally. A polynomial saturation theorem by itself is not a complete SAT decision theorem.

## 7. Exact symmetry inside the nesting

For a residual F, suppose complement sigma(x)=1-x preserves its represented constraints. A CNF clause C becomes -C. An XOR row with mask m and right side b becomes (m,b XOR (popcount(m) mod 2)). The implementation verifies that these transformations permute their respective sets.

For any active variable v, every nonempty complement orbit has a representative with v=0. Consequently

\[
F\text{ is satisfiable}\iff F[v=0]\text{ is satisfiable}.
\]

The pin chooses a representative; it is not an entailed literal. A SAT model from the representative is a valid residual model, and an UNSAT representative refutes F. If the pinned computation remains UNKNOWN, its representative-dependent values are suppressed before a parent attempts common-fact inference.

The native strict E/B model itself has this global symmetry: complement preserves equality, leaves edge XOR unchanged, and maps a B sum of two to 4-2=2. A residual with arbitrary guards need not preserve it, so nested applications use the actual checked residual predicate. Symmetry can remove a redundant orientation and expose smaller clauses, but one eliminated orientation does not bound all subsequent branches.

## 8. A provably affordable family with deep nesting

Let P be the constant-size contradictory XOR system

\[
a\oplus b\oplus c=0,\quad a\oplus d\oplus e=0,\quad
b\oplus d\oplus f=0,\quad c\oplus e\oplus f=1.
\]

XORing all four equations gives 0=1. Encode each equation by its four exact ternary CNF clauses. Use fresh copies P_i and guards g_i. Starting from F_{d+1}=P_0, construct

\[
F_i=(g_i\lor F_{i+1})\land(\neg g_i\lor P_i),
\]

where a literal OR a CNF means adding that literal to each clause. Under g_i=1 the residual is the constant-size affine contradiction P_i. Under g_i=0 it is F_{i+1}. Both branches are accounted for, and induction proves every F_i UNSAT.

The full encoded family has n(d)=7d+6 variables, m(d)=16(d+1) clauses and L(d)=8d²+72d+48 literal occurrences, hence O(d² log d) indexed bits. Its abstract guard derivation is a comb with 2d+1 nodes. A deterministic procedure can acquire the exposed first guard in the displayed construction, refute its easy branch, and repeat; every residual evaluation and local map remains polynomial in the explicitly encoded input. This is a family-specific polynomial nesting result, with no claim that arbitrary SAT inputs have this structure.

The prototype pays an extra unresolved continuation probe and expands 3d states in completed depth-one runs. It solved d=4,8,16,32 with 12,24,48,96 expanded states. At d=32 the actual call-stack depth was 32. The d=64 case remained UNKNOWN under the same fixed two-million-event experimental cap; the cap was not enlarged to hide the failure.

This separates productive depth from branching multiplication. The separate guard-cube controls explicitly replicate all 2^d guard contexts and have exponential size in d. Their successes demonstrate mechanisms but are not evidence of an original-input exponential-to-polynomial improvement.

## 9. Conserved-credit nesting theorem

Fix polynomials P, Q and R with exponents independent of the input and selected modules. Give the initial obligation integer credit B_0<=P(N), where N is the original encoded length. An exact event either verifies a terminal or replaces one obligation by fresh children satisfying

\[
\sum_i B_i\le B_{\mathrm{parent}}-1.
\]

Every complete event, including failed candidate discovery, normalization, arithmetic, certificate checking, interface construction and necessary maps, costs at most Q(N) bit operations. Registered state has polynomial encoding bounds, exact joins and final witness/certificate reconstruction are polynomial, and cached query equivalence is checked rather than assumed from a hash.

The sum of all live credits is a nonnegative integer decreasing at every event. Therefore at most P(N) events occur and total processing work is at most P(N)Q(N), plus the explicit reconstruction bound. Storing at most P(N) polynomial-size states gives polynomial peak memory, and charging time and space on the same run bounds cumulative memory polynomially as well.

This is a sufficient accounting theorem. Its substantive universal hypothesis is that the actual bounded dispatcher always obtains a certified terminal or an admissible exact replacement on every reachable unresolved state, without exhausting its credit. An arbitrary capped procedure that returns UNKNOWN is not such a decider. Retrospectively assigning each node its eventual subtree size also does not supply the missing acquirer.

A depth-d comb fits credit 2d+1: the terminal child gets 1 and the continuing child gets 2d-1, whose sum is one less than the parent's credit. Thus arbitrary polynomial-depth asymmetric nesting can be affordable. A complete depth-d binary tree instead has 2^(d+1)-1 nodes. Independent component decomposition permits additive work only with exact compatibility; duplicating guards, owners, charts or coordinate systems creates no new credit.

Local exponential work is allowed by the same theorem if the total sum of those local costs remains polynomial in original N. High-arity symbolic interfaces are also allowed when the actual exact operations on them have polynomial cost. A compact expression whose emptiness query secretly invokes SAT is not an affordable terminal.

## 10. Validation and interpretation limits

The base solver was compared with exhaustive truth tables on 200 small instances at four depths, for 800 comparisons. The reference population contained 125 SAT and 75 UNSAT instances. There were zero wrong decisions; 118 general-case comparisons returned UNKNOWN. A separate symmetry suite covered 48 symmetric instances, 1,440 assignment/complement checks, 144 depth comparisons and 129 conclusive correct answers. Noninvariant clauses and odd-width XOR examples were rejected by the symmetry detector.

An independent agent reviewed guard discharge, common-fact semantics, affine and binary witnesses, cache keys, symmetry orbit pins and variable maps. The review identified and the author fixed two initial issues: singleton XOR handling during binary witness construction and accidental export of arbitrary solved-component witness choices as forced facts. A tiny-budget permutation case was also fixed to return UNKNOWN instead of raising an exception. Final validation applies to the corrected code.

There is no complete independent UNSAT proof-certificate format for the new solver. Finite differential checks, exact transformation proofs, source authentication and code review provide evidence appropriate to a research prototype. They do not constitute a universal completeness or worst-case complexity proof.

The exact selected-event totals include losing branches and repeated closures. Timing in the symmetry JSON is explicitly solver time excluding permutation construction and native preprocessing. The full discovery session includes all ablations, source intake and testing, not just the winning run.

## 11. Literature and the precise next obligation

Recursive backdoors already formalize conditioning followed by independent component decomposition [1]. Heterogeneous backdoors allow different assignments to reach different tractable base classes [2]. This supports the proposed architecture while avoiding a claim that arbitrary conjunctions of individually tractable constraint languages are themselves tractable.

Dreier, Ordyniak and Szeider show that a supplied component backdoor tree of depth d evaluates in (2^d||F||)^O(1), or O(2^d||F||) with linear-time terminals [3, Lemma 1]. Their acquisition theorem is parameterized and has much larger dependence on depth; it does not make every logarithmic-depth decomposition polynomially discoverable [3, Theorem 19]. The useful distinction remains acquisition versus execution.

The next proof obligation is a concrete nested escape alternative: after honest common saturation, every reachable unresolved residual must admit a deterministically acquired terminal, exact contraction, independent factorization, or exhaustive guarded family whose entire child cost fits a strictly smaller global allocation. Test the implemented admission procedures on growing paired families and retain an explicit uncovered queue. Allow different methods at different levels and deep asymmetric chains. Do not replace this obligation by the existence of some successful method sequence.

The most useful counters for that work are the number of distinct guarded residuals, total exact interface representation, total attempted acquisition, and permanent original-coordinate progress. Raw nesting depth alone is insufficient.

## 12. Coordination and external intake

This run read the current AGENTS.md, the 08:00 Pacific CURRENT_HANDOFF and the relevant pattern registry. The universal UC-001 obligation was OPEN at intake. Existing roles, schedules and public-release gate remain unchanged. This is a scoped experiment for PCM-06/08/10/11, not a complete A-H execution or a release candidate.

The designated Gemini folder contained the unchanged hourly summary modified 2026-11-28 17:27 Pacific; its reported claims were not imported as premises. Claude CH03, modified 2026-11-29 07:42 Pacific, likewise reported no closed universal result. No external claim was used to assert correctness or a new lower bound. The fixed-point communication falsifier is supplemental RLB-023 diagnostic evidence, not a new unrestricted computational lower bound.

## References

1. Mählmann N, Siebertz S, Vigny A. Recursive Backdoors for SAT. MFCS 2021; LIPIcs 202:73:1-73:18. https://doi.org/10.4230/LIPIcs.MFCS.2021.73
2. Gaspers S, Misra N, Ordyniak S, Szeider S, Živný S. Backdoors into Heterogeneous Classes of SAT and CSP. Journal of Computer and System Sciences. 2017;85:38-56. Full version: https://arxiv.org/abs/1509.05725
3. Dreier J, Ordyniak S, Szeider S. SAT backdoors: Depth beats size. Journal of Computer and System Sciences. 2024;142:103520. https://doi.org/10.1016/j.jcss.2024.103520
4. Current project baseline and sources: https://github.com/j15marti/pnp/blob/395b3b40f61fd5d86cd5b4a0a2937d4594c4ab4d/research/coordination/2026-11-29_0700_UCAC_review/native.js and the pinned inputs in Section 2.
