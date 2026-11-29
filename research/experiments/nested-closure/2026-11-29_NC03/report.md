# NC03: Gaussian closure between nested methods, exact clause tables, and deletion repair

**Date:** November 29, 2026, Pacific time.

**Outcome:** The requested shared Gaussian-elimination and forced-information stage is implemented and tested. Exact clause tables add a deduction that the previous method portfolio misses on a small controlled instance. They do not improve the two native benchmarks in this experiment. The original clause-table/XOR and deletion-repair programs have been recovered and replayed. Their integration needs exact support, guard and restoration contracts. Universal polynomial closure remains unproved.

This is a scoped experiment requested by the user. It retains the current joint-resource program's original-input accounting and treats constructive solvers as escape tests. It does not change other agents' goals, schedules, repository permissions, or release gates.

## 1. What changed

The previous NC02 solver already performs unit propagation and Gaussian elimination on available XOR equations inside each technique attempt. NC03 makes that operation a **mandatory shared checkpoint** around nested attempts. A completed checkpoint is retained before a local timeout can switch or unwind a technique.

The checkpoint runs at a newly processed unresolved nested entry, after checked progress, after a completed nested run, and before starting the next technique. A cached completed terminal can return immediately. Its loop is:

1. Substitute forced variables and simplify the remaining clauses.
2. Perform Gaussian elimination over GF(2) on the current explicit XOR equations.
3. Detect an affine contradiction or import newly forced variables.
4. Optionally construct bounded exact local clause tables and derive their affine consequences.
5. Repeat until there is a terminal result or no additional change.

The new substantive deduction module is step 4. Repeating elimination on an unchanged matrix cannot expose equations that have not yet been derived from the nonlinear constraints.

The native input is always preserved through an exact adapter. Nonlinear clauses remain present when their affine consequences are added. A necessary affine condition is not silently substituted for its source relation. Conditional facts stay associated with their residual or guard; a fact learned in one branch does not automatically become a root fact.

### Timeout semantics

The common checkpoint is protected from a **local technique slice**. It still pays the shared global work and wall-clock budgets. Local expiry is deferred until the completed common result has been retained. An expired ancestor slice may then unwind the call. A global limit can interrupt even the protected stage, and an incomplete table or incomplete closure is not cached as a completed result.

This means a nominal local slice is not a hard wall-clock preemption boundary. In the tested scheduler, the base quantum is multiplied by `2**remaining_depth` and by a geometric retry factor. The work-mode base is 25,000 selected events; the wall-mode base is 5 milliseconds. The original depth-three native runs share a 2,000,000-event threshold and a 10-second global deadline. Budget checks are cooperative, so a batched charged operation may cross the threshold slightly before the exception is raised.

The exact-table pilot considers at most 12 scopes per residual, each containing at most five variables. Candidate acquisition, support enumeration, row checks, and elimination have selected-operation charges. These bounds describe this pilot; they are not a theorem that every residual admits a useful small scope.

## 2. Results on the same native inputs

The native sources were rebuilt and authenticated before projection. Source-only signed equality/complement normalization and exact scope-seven bucket elimination produce the same CNFs used in NC01 and NC02. This reuses the pinned native normalizer; it is not a second independent physical-network adapter. In particular, native balance constraints are not replaced by parity relaxations.

| Native input | Original bit length | Projected variables | Clauses | Exact local factor/CNF checks |
|---|---:|---:|---:|---:|
| EB-JOINT-24 | 5,363,624 | 30 | 298 | 1,800 |
| EB-RANDOM-3CNF-40 | 5,027,816 | 41 | 368 | 2,928 |

Original native SHA-256 values:

- JOINT: `e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209`.
- RANDOM: `8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb`.

Exact projected CNF SHA-256 values:

- JOINT: `23555039a550ea4695e22e304cd236b0e50879ba881398288a06f9d8c0642ef5`.
- RANDOM: `6408db34de79458e3a2e069020a889da9e9de038da733363778b568fcd73c2e0`.

### Deterministic work-mode comparison

Each configuration starts independently with empty caches. All counts below are selected events in these implementations, not complete bit-operation or memory-communication counts.

| Configuration | JOINT result and selected events | RANDOM result and selected events |
|---|---:|---:|
| NC01 fixed degree ordering plus complement symmetry | UNSAT, 34,023 | UNSAT, 148,942 |
| NC02 nested timeout switching | UNSAT, 52,865 | UNKNOWN, 2,000,001 |
| NC03 shared Gaussian and forced-information closure | UNSAT, 53,404 | UNKNOWN, 2,000,001 |
| NC03 shared closure plus exact clause tables | UNSAT, 518,764 | UNKNOWN, 2,000,001 |

All three wall-slice variants also refute JOINT and leave RANDOM unresolved at the global work threshold. The complete wall-sensitive counts and elapsed times are in `closure_between_runs/results.json` and `experiment_summary.json`; they can change with host load.

The shared Gaussian checkpoint adds 539 selected events on the JOINT work-mode run, about 1.0 percent. It establishes a cleaner deduction-transfer contract but does not improve these outcomes. The table variant spends 483,771 of 518,764 events in its common stage on JOINT, with 100 complete local tables. On RANDOM, the common stage spends 1,370,796 of 2,000,001 events, with 225 tables. These common-stage counters include Gaussian and bookkeeping work as well as table work.

The table runs record aggregate affine-rank additions of 25 on JOINT and 2 on RANDOM across visited residuals. These are not increases in one unguarded root matrix. The strong fixed NC01 strategy remains faster on both native cases. Consequently, this experiment does not justify replacing it with the aggressive table checkpoint. [9]

The final grid contains 26 runs: 14 native comparisons, six paired gate controls, and six guarded-chain comparisons. Four-stage and sixteen-stage chains are resolved by all three tested variants; adding the table stage increases selected work on both.

## 3. A complementary deduction that works

Let `c = a AND b` and `d = a OR b`. The six exact CNF clauses are:

\[
(\neg a\lor\neg b\lor c)\land(a\lor\neg c)\land(b\lor\neg c)
\]

and

\[
(a\lor b\lor\neg d)\land(\neg a\lor d)\land(\neg b\lor d).
\]

Their joint support is:

| a | b | c | d |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 0 | 1 | 0 | 1 |
| 1 | 0 | 0 | 1 |
| 1 | 1 | 1 | 1 |

Every row satisfies

\[
a\oplus b\oplus c\oplus d=0.
\]

The same identity follows algebraically from `c = ab` and `d = a + b + ab` over GF(2): adding the two equations cancels the quadratic term.

Add the opposite parity equation, `a XOR b XOR c XOR d = 1`. At nesting depth zero, the results are:

| Method | Result | Selected events |
|---|---|---:|
| Previous NC02 closure | UNKNOWN | 249 |
| Shared Gaussian/forced checkpoint alone | UNKNOWN | 276 |
| Exact local clause table followed by Gaussian elimination | UNSAT | 470 |

The new table module computes the support from the clauses alone. Its recorded certificate derives mask 15 with right side 0; Gaussian elimination then contradicts the input mask 15 with right side 1. The rank-gain counter is zero because the inconsistency is detected before a consistent enlarged basis is installed. The certificate, rather than that counter, records the new equation.

This establishes actual complementarity: a nonlinear method supplies an equation and the affine method uses it. It does not establish universal coverage. The paired even-parity instance is satisfiable, with the four models above, but all three depth-zero solvers return UNKNOWN. The affine hull has eight assignments, so accepting an arbitrary affine solution would be wrong. NC03 retains the six original nonlinear clauses.

### Exact table-to-affine rule

For a selected scope B, conjoin every current CNF clause wholly contained in B and enumerate the complete support S. If S is empty, the residual is inconsistent. Otherwise choose an actual support point `s0`, form the span of `s XOR s0` for every `s in S`, and compute its orthogonal complement by Gaussian elimination. Every resulting normal vector h yields the valid equation

\[
h\cdot x=h\cdot s_0\pmod2.
\]

These equations describe the affine hull of S. They are necessary consequences, and become an exact replacement only if S itself equals that affine hull. NC03 does not assume equality. An interrupted enumeration cannot use the affine hull of the observed prefix, because later support points might violate a proposed equation.

## 4. The original clause-table/XOR technique exists and was replayed

The exact original `xor_sat_experiment.py` was recovered, rather than reconstructed from memory. It creates satisfying clause tables, joins them by conjunction on agreeing shared coordinates, and eliminates a variable by existential projection. Its implementation uses the correct Boolean identity

\[
\exists x\,P(x,y)=P(0,y)\lor P(1,y)
=P(0,y)\oplus P(1,y)\oplus\bigl(P(0,y)\land P(1,y)\bigr).
\]

The product term is essential. XOR alone computes the parity of the number of extensions and loses a boundary assignment supported by both values of the eliminated variable. An independent exhaustive check on all 256 ordered pairs of four-bit supports confirms the full identity in every case; XOR alone loses support in 175 cases.

The original program's 16 fixtures, covering 3 through 10 variables with random and contradiction controls, all agree with exhaustive truth-table decisions. At 10 variables, the random fixture reaches 376 stored rows and width 10. This is a precise replay of the earlier method, not a claim that its representation remains small. [8]

The recovered `xor_comparison.py` was also rerun with its original size list, seed 42, three-second method budgets, and explicit-table cap of `2**18`. The 30-variable random fixture is satisfiable: the XOR/AND BDD creates 247,602 nodes and 523,387 cached apply entries, while the residual-CNF solver uses five cached states. At 40 variables the BDD reaches its limit, while the residual-CNF solver finds SAT using 27 cached states. Counts from these different data structures are not interchangeable measures of work. These few fixtures show complementary representation behavior, not an asymptotic separation.

The table operation is an instance of exact bucket elimination, whose familiar cost depends on the induced scope width [1]. Expressing OR through XOR and AND changes the algebraic notation but does not by itself bound that width, the number of monomials, or BDD size.

There is also a later committed signed clause-table descriptor program in the project. It supplies true/false rails and residue scores to a descent heuristic; its DPLL certificate is unchanged by those descriptors. The recovered original XOR programs and NC03's exact table-to-affine module should not be conflated with that scoring-only implementation.

## 5. Existing deletion processes and their exact scope

### 5.1 NAE hyperedge deletion and minority repair

The recovered `Deletion_Repair_Parity_Proof_Attempt.zip` contains executable deletion audits, minority-mode probes and identity checks. In this work an edge means a complete NAE constraint, such as `NAE(x,y,z)`, not an arbitrary physical edge of a signed native network.

Write `F = G AND NAE(x,y,z)`, where G omits that constraint. NAE has three minority modes: x differs from equal y,z; y differs from equal x,z; or z differs from equal x,y. If a checked probe establishes that G has no x-minority model, then

\[
G\land\operatorname{NAE}(x,y,z)
\equiv G\land(y\oplus z=1).
\]

Indeed, y different from z always satisfies NAE. Conversely, if y equals z, the restored NAE constraint would require x to be the excluded minority. The exported XOR uses both the exclusion certificate and the restored constraint. Signed literals require the corresponding sign offset.

The original minority program tests one representative per mode only for an unanchored complement-invariant NAE system. **Nested pins can invalidate that shortcut.** For example, G consisting of `not x`, `y`, and `z` has the valid minority model `(0,1,1)`. The opposite representative `(1,0,0)` is impossible. Declaring the entire x-minority mode excluded from that one failed probe would incorrectly derive `y XOR z = 1` and refute a satisfiable restored instance. Under an arbitrary nested guard, test both orientations or prove the guard preserves complement symmetry.

The original program constructs a deletion probe from the original clauses except the removed one, plus its local assumptions. It deliberately excludes root deductions that might depend on the removed constraint. Reusing a fact proved only from the full F can still be sound in a probe with that fact explicitly added, but the probe is then about `G AND facts`, with a different support and restoration contract. It must not be described as a fact about bare G.

All three original ZIP scripts were replayed without source edits. The 54-deletion audit and identity/width checks pass. Two 12-variable fixtures reach SAT after 48 minority probes and 12 messages each; a 15-variable stress fixture remains UNKNOWN after 60 probes with no admitted message; the 24-variable unanchored signed fixture reaches a refutation after one probe. These are the original finite fixtures and their scoped statuses.

Plain deletion followed by the same monotone closure is not automatically stronger than retaining the constraint. The recovered proof and replay explicitly check this domination. The additional power comes from contextual probes, certified mode exclusion, restored constraints, and the communication of consequences.

### 5.2 Actual witness bases for deletion restoration

The committed AB01 method gives a second exact consumer. If R is obtained by deleting one ordinary OR clause C from F, and W contains actual models of R whose affine hull equals that of all models of R, then

\[
F\text{ is satisfiable}\quad\Longleftrightarrow\quad
\text{some actual }w\in W\text{ satisfies }C.
\]

If every basis word falsifies C, each lies in C's affine falsification set, so every relaxed model lies there too. The completeness premise matters. A partial pool may certify SAT by a restored witness, but failed repair from that pool yields UNKNOWN. Arbitrary affine combinations of actual witnesses need not remain witnesses.

For k deleted OR or affine obligations, AB01 uses actual feature vectors of all squarefree monomials of degree at most k. A complete actual feature basis has size at most `sum(binomial(n,j), j=0..k)`. This bounds its representation for fixed k, not its acquisition cost. The project's rank-gap reduction shows that finding a missing actual witness can encode a hard source instance when the supplied actual hull has a completion gap of either zero or one. Deciding whether that extra dimension exists encodes source satisfiability. This is a scoped acquisition obstruction, not an unrestricted numerical time lower bound. [4]

AB02 supplies a polynomial actual-basis acquirer for a pure ordinary 2-CNF relaxed system at fixed feature degree. That is a useful concrete complement. It cannot be applied by ignoring arbitrary XOR constraints that remain coupled to the clauses. [5]

The fresh AB01 audit completes 37 cases, including 34 SAT and three UNSAT, with 4,864 projection checks and 17,320 legal-witness checks. The source and complete raw ledger are included.

### 5.3 Cubic exact-one incidence deletion

The original `cubic_edge_puncture_audit.py` concerns cubic bipartite exact-one incidence systems, with planar fixtures in its generator. It is a different constraint language from native degree-four exact-two balance.

Under its regularity and divisibility hypotheses, a single incidence can be punctured safely while retaining the surviving pair's at-most-one condition. If each variable has exactly three incidences, the number m of clauses is divisible by three, and all other clauses have exactly one true variable, let t be the sum of all three original Boolean variables in the affected clause, including the punctured variable. Then:

\[
3\sum_v x_v=(m-1)+t.
\]

The pair condition gives `0 <= t <= 2`, and congruence forces `t = 1`. This local reconstruction is what makes that precise single puncture exact. It is not permission for arbitrary repeated deletions.

The unchanged original audit was replayed using NetworkX 3.4.2. It passes its assertions on 41 instances, including 372 whole-clause punctures, 1,116 single-incidence tracks and 15,174 two-incidence tracks. Of the two-incidence tracks, 2,957 admit spurious models. The full replay also records 1,686 two-clause-weakening tracks, 505 matching tracks, 327,766 DP states and 2,789 DP calls. These are source-specific counters, separate from the NC03 selected-work measure.

### 5.4 Physical native edge deletion

Neither the NAE deletion code nor the cubic incidence audit is an integrated arbitrary physical-edge deletion module for the native E/B adapter. Such a module needs to preserve the endpoint ports and their vertex constraints, remove exactly the selected equality/complement links, compute the exact joint boundary response, and restore the original edge equations with a checked witness lift.

The generic contract is straightforward. If `F = G AND R`, with R the deleted obligations and B their boundary variables, acquire the exact projected support `S = projection_B(models(G))`. Then F is satisfiable exactly when S contains a boundary word satisfying R, with an interior witness available for that word. Singleton marginal supports are insufficient because they omit boundary correlations. Acquiring and representing S is the unresolved resource issue.

NC03 independently tests safe whole-clause-drop diagnostics on 53 small instances. It rejects four relaxed SAT witnesses that fail the original formula. A refutation of the weaker formula is safely a refutation of the original, while a relaxed SAT result is accepted only after restoration. Deleting a literal from an OR clause strengthens that clause and has a different logical direction.

## 6. Other complementary methods worth combining

| Priority | Method and current status | Useful output | Condition that must be checked |
|---|---|---|---|
| 1 | Incremental units, Gaussian elimination, residual caching | Forced literals, reduced affine rows, contradictions | Correct residual/guard and retained explanations |
| 2 | AB03 quadratic cancellation, implemented and replayed | New affine consequences from nonlinear equations | Exact affine chart and polynomial representation; retain nonlinear owners |
| 3 | NAE minority probes and deletion restoration, recovered and replayed | Certified excluded modes, XOR relations, actual restored witnesses | Both orientations unless symmetry is verified; complete restoration support |
| 4 | Small exact table joins and separator elimination, partly integrated | Exact relation or necessary affine equations | Complete support and an actual manageable width/representation |
| 5 | Ordinary 2-SAT and AB02 actual basis acquisition | Decision, actual models and complete fixed-degree feature basis | Genuine ordinary 2-CNF or an exact certified adapter |
| 6 | Matching, flow and exact cardinality terminals | Feasible matching/flow or a checked obstruction; sometimes a binary response | Verified graph grammar and exact boundary response |
| 7 | Symmetry quotients and shared residual DAGs, already present in the baseline | Fewer duplicate branches with witness lifting | Exact automorphism or residual equivalence and paid acquisition |

AB03 is a particularly useful next integration target because it can discover cooperative algebraic relations without enumerating a full table. On an exact affine chart, write binary-clause violations as products of affine forms. Gaussian elimination on their quadratic coefficient rows, carrying affine remainders, discovers cancellations. For example,

\[
xy=0,\qquad(x+1)y=0\quad\Longrightarrow\quad y=0.
\]

The existing AB03 implementation repeats affine reparameterization after such deductions and branches exactly on a remaining product. Its scoped bound is `2**r * poly(N)`, where r is the surviving quadratic-span rank. Large r is not a necessary hardness witness: its high-rank star examples close in three nodes. Its deletion-rank theorem limits one particular attempt to make r small through bounded deletion; it does not imply a general runtime lower bound.

The fresh AB03 replay covers 1,644 jobs, including 1,200 SAT and 444 UNSAT, with 1,578 rank checks, 2,541 closure rows and 3,237 nodes. Its degree-two treatment applies directly to binary clauses on affine forms and to the exact affine-OR representation of NAE3. A general ternary OR clause has a cubic violation polynomial and needs an exact paid adapter or a higher-degree method. [6]

The later AFF-GUARD report also provides a sound mathematical route for combining conditional linear equations: a relation e=0 under g=0 becomes `(1+g)e=0`, while a relation under g=1 becomes `ge=0`. Cross-guard quadratic cancellation may expose an unconditional affine relation. That report explicitly leaves full independent provenance-trace implementation open, so it is a candidate integration rather than a completed NC03 feature. [7]

Published SAT/XOR solvers already use close communication between clause propagation and Gaussian reasoning [2,3]. This supports the architecture. Complete reasoning inside the parity subsystem does not make the whole coupled nonlinear problem complete.

For the next implementation, retain cheap incremental affine closure as the common checkpoint, but give costly table or deletion acquisitions their own bounded allocations and feed completed certificates back into it. Preserve a protected share for the strongest existing fixed strategy. This is a recommendation based on the measured overhead, not a claim that such a revised scheduler has already been tested in NC03.

## 7. What “universal closure” would require

Three targets should be kept separate.

**A fixed point of these methods.** No selected method adds a new fact. NC03 can reach this state on either a satisfiable or an unsatisfiable instance. The paired gate control makes that distinction concrete. A fixed point is therefore allowed to return UNKNOWN.

**A complete decision procedure with unrestricted time.** A finite Boolean problem can be decided by adding exhaustive branching and ensuring every branch eventually receives work. This gives eventual completion but can require exponentially many states. A timeout portfolio does not remove that cost merely by alternating techniques.

**A universally polynomial decision procedure.** This requires a theorem that every unresolved reachable residual admits an actually affordable terminal or productive transformation from the portfolio, and that the complete execution stays within one polynomial in the original input length. Acquisition, failed probes, overlap compatibility, restoration, representation growth, all recursive children and all communications must be included.

A useful sufficient target is a conserved global credit: each module's paid work and the credits assigned to all resulting children must fit within the parent's credit. Showing that one rank decreases in every branch only bounds branch depth; it can still leave a full binary tree. Similarly, proving at most n affine rank gains on a fixed chart does not bound the number of charts, guards, candidate tables or failed deletion probes.

The concrete missing acquisition statements are whether some complementary method always gives a manageable exact interface, an affordable complete actual basis, a useful bounded-degree cancellation, a tractable graph grammar, or an equivalent compact residual when the other methods stall. Neither this experiment nor the recovered earlier results establishes that coverage. The useful new result is a checked mechanism for communication and one explicit additional deduction, together with measured cases where its cost dominates.

## 8. Validation and accounting

The final implementation SHA-256 is `4eada30aee295e2f09cb0e243532173d6397dfcf9e29dd6da5d160aa11cccafd`. NC02's dependency remains at `18932775a4595d0600806bd4a29b58eac9d779a3a616d70d5b47a2c0ee2a8494`.

Final internal checks comprise 88 comparisons over 22 exhaustively classified cases. The independent audit performs 220 solver comparisons over 55 instances, reconstructs 390 returned table certificates, and runs 53 deletion diagnostics. It finds zero wrong decisions and zero incorrectly exported forced facts. Specific controls verify that incomplete tables export no affine consequence, original nonlinear clauses remain, completed common results survive local expiry, and global work and wall limits remain active.

The independent full oracle audit ran on predecessor source `a8d3007dd4d6d6cbaf200cfeac055dde91092f6b6ec976824d1e3cf75648ffef`. The sole subsequent code change uses `setdefault` to preserve the actual first residual provenance of a reused identical table certificate. The auditor inspected the complete diff and confirmed that no decision, candidate selection, cache lookup or budget calculation reads that metadata. The final 26-run grid and final internal checks use the final source hash. Both predecessor source and raw results are preserved; no full oracle rerun is claimed for the metadata-only change.

| Recorded work group | Selected NC03-style events | Measured elapsed time |
|---|---:|---:|
| Final 26-run grid | 14,235,698 | 21.382372533 s, summed solver elapsed |
| Final internal checks | 281,160 | 0.363601020 s |
| Preserved preceding 26-run grid | 14,264,881 | 21.631758254 s, summed solver elapsed |
| Preceding internal checks | 281,160 | 0.372774674 s |
| Independent oracle, mechanics and deletion audit | 601,263 | 0.890707496 s |

These five logged groups total 29,664,162 selected events. This is not a full research-cost or bit-complexity ledger. Native intake, independent truth-table/certificate computation outside the selected counters, algebra controls, recovered historical scripts, source acquisition, output writing and publication are separate work. Historical AB, table, BDD, graph-DP and native scalar counters measure different operations and are not added to that number. The mathematical audit and every replay have their own raw results and invocation records.

The native baseline replay separately visits 80,778 factor rows and performs 184,462 scalar checks on JOINT, and visits 600,896 rows with 1,407,866 scalar checks on RANDOM. These verify the pinned native execution, not an independent complexity model.

## 9. Reproduction and files

The bundle contains the complete implementation, frozen dependencies, native compiler/corpus/registry, native intake script, exact CNFs, source maps, original recovered scripts, full raw results, audit code, provenance manifests and checksums. Large recorded JSON may be stored losslessly as `.json.gz`; input files needed by the executable remain available at their expected paths.

From the extracted bundle, run `python3 reproduce.py --verify-only` to verify every payload hash. Run `python3 reproduce.py` to regenerate native intake, the primary grid, independent checks and recovered standard-library/Node audits in a fresh output directory. This does not overwrite the recorded results. Node.js and Python 3.10 or newer are required. The optional original cubic replay uses `python3 reproduce.py --cubic` and requires `networkx==3.4.2`. Timing-sensitive schedules and wall times vary between machines.

For a single DIMACS input, the full CLI is `python3 closure_between_runs/common_closure.py --input example.cnf --out result.json --tables on --work-cap 2000000 --global-seconds 10 --depth 3 --quantum-kind work --quantum 25000`.

The implementation-specific README and independent AUDIT.md state the precise semantics. `prior_methods.md` gives the recovered-source review, and the source manifests identify immutable repository blobs and original file hashes. Reported finite outcomes should be read with those contracts, especially before applying NAE symmetry or exact-one puncture rules inside a different native model.

## References

1. Dechter R. Bucket elimination: A unifying framework for reasoning. Artificial Intelligence. 1999;113:41-85. [Author PDF](https://ics.uci.edu/~dechter/publications/r76A.pdf). DOI: [10.1016/S0004-3702(99)00059-4](https://doi.org/10.1016/S0004-3702(99)00059-4).
2. Soos M, Nohl K, Castelluccia C. Extending SAT Solvers to Cryptographic Problems. SAT 2009, LNCS 5584:244-257. [Author PDF](https://www.msoos.org/wordpress/wp-content/uploads/2011/03/Extending_SAT_2009.pdf).
3. Laitinen T, Junttila T, Niemela I. Extending Clause Learning SAT Solvers with Complete Parity Reasoning. 2012. [arXiv:1207.0988v2](https://arxiv.org/abs/1207.0988v2).
4. Project AB01. Actual feature bases and deletion restoration. [Immutable report](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1132_AB01.md).
5. Project AB02. Actual basis acquisition for ordinary 2-CNF and scoped syndrome composition. [Immutable report](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1227_AB02.md).
6. Project AB03. Cooperative quadratic cancellation and rank-sensitive exact recursion. [Immutable report](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/specialized/affine-bijunctive/2026-11-25_1325_AB03.md).
7. Project AFF-GUARD. Guard-conditioned affine rows and cross-guard cancellation. [Immutable report](https://github.com/j15marti/pnp/blob/aa85fc08047805ca2e8df838c76e358d251ac9b1/research/agents/affine-bijunctive/2026-11-29_0547_AFF-GUARD/report.md).
8. Original clause-table and BDD programs, deletion-repair archive and cubic edge-puncture audit. Exact recovered sources and new replay ledgers are included in this NC03 bundle; original identifiers and SHA-256 hashes are in its provenance manifests.
9. NC03 raw grid, internal validation and independent audit. `closure_between_runs/results.json`, `experiment_summary.json`, `audit_results.json`, `audit_mathematics.json`, and `AUDIT.md`, including preserved predecessor data.
