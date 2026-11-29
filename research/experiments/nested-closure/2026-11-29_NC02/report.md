# NC02: switching techniques during nested closure

**2026-11-29, America/Los_Angeles. User-directed experiment.** Status: **COMPUTATIONAL** for the solver results, **PROVED WITH SCOPE** for the scheduling lemmas, and **OPEN** for universal effective closure. This is a partial affine/binary/symmetry/guard pilot. Existing research roles, schedules and release requirements are unchanged.

## 1. Finding

The requested mechanism works: an actual monotonic-clock timeout interrupts a technique inside a nested residual, and another technique starts on that same residual. Completed exact reductions and decisions survive the switch. All techniques and descendants draw on one shared search counter and deadline per configuration run.

The tested recursive switching policies **did not outperform the strongest fixed configurations tested**. They solved the authenticated JOINT input but exhausted the selected-operation threshold on RANDOM. The existing fixed degree-order plus complement-symmetry method solved RANDOM in 148,942 selected operations at depth three. Both 5 ms and 25 ms base-timeout recursive policies reached approximately 2,000,000 operations without deciding it. Letting a child start with its parent's current technique did not change RANDOM's outcome in the bounded ablation.

This result separates a working scheduling mechanism from a successful universal acquisition argument. Timeout switching can escape a poor initial method, but it can also spend its budget repeating interrupted work. The complete data retain unsuccessful runs.

## 2. Identical authenticated input and preprocessing

The experiment starts with the same native STRICT-EB4-v1 networks as NC01, in this order, with ROOT residual and EMPTY guard:

| Input | Original encoded length N in bits | Original SHA-256 |
|---|---:|---|
| EB-JOINT-24 | 5,363,624 | `e84a0ab6dc6f74deb8daeea2ccd41cca90e3d1294411877a813471760897c209` |
| EB-RANDOM-3CNF-40 | 5,027,816 | `8a18e86479df916ea5c7fdd760ccd561e4fea3737a94517ab8dc2d28cc7e6bdb` |

The pinned compiler, registry and native preparation script regenerate and authenticate the networks. The exact native interpretation retains integer exactly-two balance at B vertices, signed edges and original port maps. Signed equality normalization and the existing scope-seven exact bucket prefix produce 30 variables/149 factors for JOINT and 41 variables/183 factors for RANDOM. Forbidden-row CNF encodings give 298 and 368 clauses respectively. Independent local truth-table checks cover 1,800 and 2,928 assignments.

The projected CNF hashes remain exactly those of NC01:

| Projection | SHA-256 |
|---|---|
| JOINT | `23555039a550ea4695e22e304cd236b0e50879ba881398288a06f9d8c0642ef5` |
| RANDOM | `6408db34de79458e3a2e069020a889da9e9de038da733363778b568fcd73c2e0` |

The native baseline again refutes them in 47 and 131 nodes. A scalar table replay agrees, while sharing the same physical normalization. These baseline labels are used for post-solve comparisons, not as guidance to the timed solver. They are finite checks, not independent newly exported UNSAT proof certificates. The compiler, source corpus and original-N registry are pinned in the reproduction package and source manifest.

## 3. Implemented switching policy

Four profiles make different exact inference operations available. All retain unit propagation, explicit-XOR Gaussian elimination, sound affine/binary terminal checks and exact guarded reasoning.

| Profile | Additional behavior |
|---|---|
| `affine` | Extract complete CNF parity blocks and apply affine closure; omit the mixed-system binary inference pass. |
| `implication` | Apply mixed binary implications and equality feedback; omit CNF parity-block extraction. |
| `symmetry` | Combine parity and binary closure; check actual residual complement symmetry before selecting an orbit representative. |
| `component_degree` | Combine parity and binary closure; decompose disjoint components and choose guards by current occurrence degree. |

The last profile uses a dynamically recomputed degree order. The protected comparison with NC01 is a separate execution of its actual fixed permutation plus complement-symmetry method. Those configurations are not treated as identical.

The primary local dispatcher starts each residual at the affine profile and rotates through the four profiles. A profile switches on local timeout or completed UNKNOWN. A completed UNKNOWN profile is skipped until that residual's revision changes. The inheritance ablation instead starts a child at the parent's active profile, then rotates through the same cycle.

For base quantum q, remaining look-ahead depth h and retry round r, a local attempt receives

\[
q\,2^h\,2^r.
\]

The primary work-clock bases are 5,000, 25,000 and 100,000 selected operations. The real-clock bases are 0.005 and 0.025 seconds. At initial depth three, a 5 ms base allows the root 40 ms, a child with remaining depth two 20 ms, and a depth-zero call 5 ms. The depth scaling allows a child to switch before its ancestor expires. Interrupted profiles receive geometrically longer retries. Completed UNKNOWN results do not become decisions just because more time is available.

Every active ancestor deadline remains in force. An expiry identifies the frame that owns it, and unwinds to that dispatcher. Children cannot reset the root budget. The counter attributes an event to one active profile; ancestor deadlines observe that same counter without charging the event again.

Each reported configuration has a shared 2,000,000-selected-operation threshold and a 10-second search deadline. Native preprocessing is an additional, separately recorded prefix. Research configurations are separate runs; the threshold is not a free renewed budget inside one solver execution. A cooperative check can cross a threshold by one batched charge. Consequently a recorded total such as 2,000,014 is an observed stopping overrun, not a claim of a hard operation-by-operation limit.

### What survives interruption

The program preserves completed closure results, exact residual reductions, entailed facts and SAT/UNSAT decisions indexed by the actual residual in original variable coordinates. It does not preserve an unfinished Python call stack, loop position or partially constructed proof. This is **restart with completed caches**, not full continuation resumption. Replay work is charged.

An orbit representative selected by symmetry is a choice. UNKNOWN below that representative cannot export its conditional assignments as unconditional facts. Similarly, arbitrary satisfying choices from a solved component are not exported as forced facts when other components remain unresolved. Timeouts produce UNKNOWN, never UNSAT or a structural nonmembership conclusion.

## 4. Main results

The following selected comparisons all use depth three and identical projected input bytes. Counts include work in unsuccessful attempts and repeated setup within the instrumented solver. `UNKNOWN at cap` means the solver stopped without a conclusion.

| Configuration | JOINT selected work and result | RANDOM selected work and result |
|---|---:|---:|
| NC01 fixed degree plus complement | 34,023; UNSAT | 148,942; UNSAT |
| NC02 fixed affine | 91,437; UNSAT | 2,000,001; UNKNOWN |
| NC02 fixed implication | 25,579; UNSAT | 2,000,001; UNKNOWN |
| NC02 fixed symmetry | 28,648; UNSAT | 1,022,149; UNSAT |
| NC02 fixed components plus degree | 65,281; UNSAT | 402,134; UNSAT |
| Recursive switching, 5,000 work base | 73,060; UNSAT | 2,000,001; UNKNOWN |
| Root-only switching, 5,000 work base | 58,898; UNSAT | 1,948,441; UNSAT |
| Recursive switching, 25,000 work base | 52,865; UNSAT | 2,000,001; UNKNOWN |
| Root-only switching, 25,000 work base | 91,437; UNSAT | 1,603,719; UNSAT |
| Recursive switching, 100,000 work base | 52,865; UNSAT | 2,000,001; UNKNOWN |
| Recursive switching, 5 ms wall base | 62,540; UNSAT | 2,000,001; UNKNOWN |
| Recursive switching, 25 ms wall base | 52,865; UNSAT | 2,000,001; UNKNOWN |

The complete grid contains 47 runs: 32 native comparisons, nine increasing guard-chain runs, and six paired SAT/UNSAT guard-cube controls. The separate inheritance ablation adds four native runs. All primary-grid recursive switching variants leave RANDOM unresolved at the work threshold. Top-level-only switching succeeds on RANDOM for the 5,000 and 25,000 work bases, at 1,948,441 and 1,603,719 selected operations; it remains substantially more costly in the recorded metric than the known fixed configuration.

On JOINT, local switching with a 25,000 work base uses 52,865 operations, fewer than the affine-only profile's 91,437. However, that run has zero actual timeouts: the changes occur after a profile completes with UNKNOWN. It is evidence for cooperative technique changes, not evidence that a timer caused the gain. The 5 ms wall run does contain actual nested timeout switches and finishes, but the fixed implication and symmetry profiles are still cheaper in this comparison.

| Recursive wall policy | JOINT result / work / elapsed | RANDOM result / work / elapsed |
|---|---|---|
| Reset, 5 ms base | UNSAT / 62,540 / 0.0859 s | UNKNOWN / 2,000,001 / 3.1211 s |
| Reset, 25 ms base | UNSAT / 52,865 / 0.0753 s | UNKNOWN / 2,000,001 / 3.1962 s |
| Inherit parent, 5 ms base | UNSAT / 45,533 / 0.0726 s | UNKNOWN / 2,000,001 / 3.1748 s |

These are single-run wall measurements in the execution environment, not portable timing guarantees or statistically estimated speedups. Wall time influences the search path, so a repeat can change the selected-operation count even with the same formula and code. The work-clock comparisons are deterministic when the global wall deadline is inactive before their work stopping point.

### Direct evidence of switching inside nesting

In the final RANDOM run with a 5 ms base, affine inference expires at nesting level 2 on residual state 3, after 10.013354 ms of its 10 ms local allowance. The global elapsed time is 0.028908550 s and the cumulative counter is 24,120. Implication inference then starts on the same state and level at 0.028928959 s with counter 24,121. The global counter never resets.

The trace includes a residual state identifier, nesting level, method, allowance, work counter and monotonic elapsed time. The paired events establish that this is a change of technique on the same nested state. A top-level restart alone would not establish that fact.

### Growing-family check

The same guarded parity-chain family from NC01 gives an interpretable stress test. At one-level look-ahead, a fixed affine profile can peel successive stages. Every row below is UNSAT with a checked structured-family construction.

| Guard stages | Fixed affine work | Root-only switching, q=5,000 | Recursive switching, q=5,000 |
|---|---:|---:|---:|
| 4 | 4,041 | 4,041 | 6,009 |
| 16 | 56,819 | 136,784 | 222,585 |
| 32 | 299,595 | 746,475 | 1,807,757 |

The 32-stage recursive run uses about 6.03 times the selected work of the fixed method on this implementation. This is a finite diagnostic of restart overhead, not an asymptotic lower bound for arbitrary schedulers. The guard-cube SAT and UNSAT controls both decide correctly under fixed, root-only and local schedules.

## 5. Validation and remaining implementation limits

The final frozen source passed **330 independent truth-table comparisons on 55 small instances**: 220 for default profiles/switching and 110 for inherited child ordering. Their combined outcomes are 187 SAT, 52 UNSAT and 91 UNKNOWN, with zero incorrect conclusive decisions and zero incorrect exported forced facts. Both audit records pin the exact final engine hash. The built-in suite separately checks 25 instances across 150 configurations, plus a symmetry-fact regression; that suite is repeated by the inheritance runner and is counted as repeated work rather than new independent evidence.

The separate evaluator enumerates the small input's assignments without calling the solver's own evaluation function. It checks each claimed SAT witness and each UNSAT label. For an UNKNOWN result, it also checks that every reported forced value holds in every satisfying assignment. This last test can catch guard or symmetry leakage even when terminal labels remain correct.

The scheduler tests check ancestor-expiry ownership, global-deadline precedence, cumulative counter equality, geometric retries, and an actual wall-clock switch at positive nesting depth. The synthetic clock test exercises scheduling mechanics only and is not evidence that a SAT technique solves a hard input.

Several limitations remain explicit:

1. The prototype has no independently replayable certificate format covering every new UNSAT derivation. Small exact checks and the separately replayed native baseline support these finite results.
2. Completed UNKNOWN profiles are reactivated on a local residual revision. Growth in a child's cache alone does not necessarily revise its ancestor, so some cooperative opportunities can be missed. This affects completeness and efficiency, not the soundness of accepted facts.
3. Timeouts are cooperative. An expensive operation without an internal poll may delay the next check. The program records actual elapsed time and overruns.
4. The selected counter includes many clause, row, graph, restriction, cache-dispatch and witness operations, but not every Python instruction, integer bit operation, allocation, hashing cost or memory lifetime. It is not a complete original-N complexity proof.
5. The bounded CNF parity extractor is a discovery component. Its scope is not an assertion that all exact inference must have small width.

## 6. What can be proved about timeout switching

### Preserved continuations

Suppose k fixed sound deterministic methods run on the same authenticated input. Let T* be the cheapest complete cost of a verified answer among them. If a round-robin scheduler preserves each complete continuation and gives q steps per slice, it obtains an answer within

\[
kq\left\lceil\frac{T_*}{q}\right\rceil\le k(T_*+q)
\]

method steps, plus charged initialization, verification and switching overhead. After the stated number of rounds, the fastest isolated method has received its entire computation. This simple proof is about elementary simulated steps and protected computations, not uncontrolled mutation of their inputs.

### Restarting from the beginning

A constant restart timeout can starve a method forever: a deterministic method whose first result occurs at step q+1 never finishes if every attempt is discarded after q steps. This is a scheduler-specific obstruction even if the method itself has a polynomial running time.

For isolated deterministic restarts, trying each of k methods with budgets 1,2,4,8,... obtains a finite-cost answer in less than 4kT* method steps, plus separately charged setup overhead. If initialization occurs inside each capped simulation, it is included in the method-step bound. The geometric sum through the first budget at least T* proves the bound. For an arbitrary initial quantum q, the natural bound includes q, of order k(T*+q), rather than ignoring an oversized first allocation.

Luby, Sinclair and Zuckerman's primary paper studies a different, related setting: independent randomized Las Vegas restarts and expected runtime relative to an optimal strategy. Its result supplies background for increasing or universal restart schedules; it is not a worst-case polynomial guarantee for this deterministic nested prototype. Algorithm portfolios also have an established constraint-solving literature.[3,4]

### Scope of the bound for this code

The implemented recursive schedule shares and mutates residuals, changes techniques in descendants, and allows an ancestor to interrupt a child's retry cycle. Therefore the fixed-profile simulation bounds above are **not claimed for this implementation**. The defensible statement is empirical: the program uses geometrically increasing retry allowances, retains completed exact work, and measures all selected work against a common per-run search budget.

A design with a dependable baseline would preserve one isolated baseline continuation and alternate it with the adaptive nested lane. If the baseline's verified-answer cost is T_B, equal q-step shares give at most 2(T_B+q) aggregate method work, plus overhead. With k protected fixed methods and one adaptive lane, the factor becomes k+1. This construction is proved in the accompanying theorem notes; it is a proposed next implementation, not an already implemented resumable feature.

## 7. The precise remaining universal-closure obligation

Timeouts allocate search effort. They do not show that an affordable productive technique exists on every unresolved state.

One useful conditional formulation freezes each actual epoch state S_e and defines t_e as the least cost of acquiring a checked terminal or productive transformation from the allowed methods on that state. Fair resumable acquisition costs at most k times the sum of t_e+q_e. Isolated geometric restarts cost less than 4k times the sum of t_e, with setup charged. This comparison concerns the states actually visited, not an oracle's best entire sequence of transformations.

To turn it into a polynomial closure theorem, we still need fixed polynomials P and Q in the **original native input length N**, such that the entire live state has at most P(N) credited productive epochs and every reachable unresolved epoch satisfies t_e <= Q(N). The slice sizes q_e and all scheduler, checker and setup overhead must also have fixed polynomial bounds in original N. Exact guards, child obligations, representation sizes, lifts, failed attempts and all participating lanes must obey the same accounting. A polynomial timeout per recursive node does not bound an exponentially branching tree.

More time on an unchanged fixed-depth UNKNOWN state also does not enlarge its inference language. A depth, interface, grouping or method change may be necessary. If an input-dependent catalog of such configurations is scheduled, its size, initialization and uniform polynomial exponents are additional obligations.

Thus UC-001 remains OPEN. The experiment establishes actual timeout-driven nested switching and measures a concrete failure to improve the hard native case under the tested budget. It does not establish P=NP, P!=NP, or the impossibility of a better switching policy.

## 8. Resource ledger, provenance and review

| Recorded portion | Selected operations | Measured elapsed |
|---|---:|---:|
| Final primary grid, 47 runs | 29,622,606 | 46.569553 s |
| Final inheritance grid, 4 runs | 4,098,400 | 6.537638 s |
| Built-in controls, two executions | 716,126 | 1.210088 s |
| Final independent default and inheritance audits | 1,202,725 | Default audit 1.033849 s; inheritance total not separately timed |
| Preserved preliminary smoke, 31 runs | 16,787,651 | 27.075590 s |
| Superseded initial primary grid, 47 runs | 29,622,378 | 47.772761 s |
| Superseded initial inheritance grid, 4 runs | 4,116,068 | 7.313809 s |
| Preserved initial independent audit | 612,021 | No aggregate wall field retained |

These recorded portions total **86,777,975 selected operations**. This is a partial research ledger, not a complete session bit-cost statement. Preliminary built-in controls did not yet record an aggregate, and source preparation, reference enumeration, artifact writing and other bookkeeping are not represented by that sum. The earlier primary and inheritance raw traces were overwritten by the final replay; their exact aggregates had already been captured and are explicitly marked as superseded. Their measured costs are retained rather than silently omitted.

The native preparation records 299,557/281,477 DSU traversals, 613/552 eliminated variables, 206,611/175,301 bucket candidate probes, and 16,356/16,192 projection checks with equal reverse-verification counts for JOINT/RANDOM. The native baseline/replay process recorded 1.359907177 seconds for both inputs together. That elapsed field covers that subprocess, not every compiler, serialization and report operation. No empirical peak or cumulative memory claim is made.

Complete final primary, inheritance and audit JSON records are saved losslessly as gzip files, alongside the original smoke data. A compact uncompressed comparison file exposes the result tables. The reproduction driver regenerates native inputs, runs the compiler audit, executes both scheduling experiments and reruns the independent checks. The original NC01 implementation is unchanged and included as a dependency. The final NC02 engine SHA-256 is `18932775a4595d0600806bd4a29b58eac9d779a3a616d70d5b47a2c0ee2a8494`.

Research intake used the current AGENTS.md and CURRENT_HANDOFF.md. The designated Gemini folder was accessible; its one relevant document remained unchanged at revision time 2026-11-29T01:27:53.367Z. An incremental Claude Drive search and the confirmed `ccr-8d8a5ce7-xzayeh` branch path found no new relevant records after the prior 16:20 UTC checkpoint. No external mathematical claim was imported on that basis. The current pattern and restricted-diagnostic registries were read for the relevant scope. This was not a full coordinator review of all eight lanes.

The [RLB-023 supplement](https://github.com/j15marti/pnp/blob/063f7260ecf95be3e9ca8627199a5ff9de9f9842/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md) records the fixed-timeout starvation and completed-UNKNOWN scheduling diagnostics with their exact restricted scope. The pattern registry records the measured switching results and the conditional scheduling distinction. Existing IDs and peer evidence are retained.

## References and reproduction sources

1. NC02 source, exact result data, independent audit scripts, native preparation ledger, source manifest and SHA256SUMS in this directory. See `comparison_results.json`, `raw/`, `timeout_nesting/`, and `reproduce.py`.
2. NC01, [Nested heterogeneous closure, immutable report and code](https://github.com/j15marti/pnp/blob/7dbe19b456eeb3294e5b7b8fb5fe48df9bd4bd08/research/experiments/nested-closure/2026-11-29_NC01/report.md). Native registry: `0c14cdc57925788cf7a451dcd5aa171dce860f2c`; compiler: `21b9d53fb8166c819b24e708656c742cd3c24f10`; companion corpus: `e315349cd6c1fe3fa696504859f28312f6aab69a`; native baseline: `395b3b40f61fd5d86cd5b4a0a2937d4594c4ab4d`.
3. Luby M, Sinclair A, Zuckerman D. [Optimal Speedup of Las Vegas Algorithms](https://www.cs.utexas.edu/~diz/pubs/speedup.pdf). Information Processing Letters. 1993;47(4):173-180. DOI: [10.1016/0020-0190(93)90029-9](https://doi.org/10.1016/0020-0190(93)90029-9). Primary author manuscript inspected.
4. Yun X, Epstein SL. [Learning Algorithm Portfolios for Parallel Execution](https://www.cs.hunter.cuny.edu/~epstein/papers/LearningAlgorithmPortfoliosForParallelExecution.pdf). LION 2012. Primary author manuscript inspected. Used for background on algorithm portfolios, not as proof of the new conditional statements.

5. [RLB-023 NC02 restricted scheduling diagnostic, verified committed entry](https://github.com/j15marti/pnp/blob/063f7260ecf95be3e9ca8627199a5ff9de9f9842/research/coordination/RESTRICTED_LOWER_BOUND_REGISTRY.md).
6. [NC02 pattern-mechanism coverage update, verified committed entry](https://github.com/j15marti/pnp/blob/bbb5d8e434f5ea105838083d675f4a14b4f297dd/research/coordination/PATTERN_MECHANISM_COVERAGE.md).
