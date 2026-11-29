# NC02: switching the nested technique after a timeout

Status: **COMPUTATIONAL**. The implementation performs real switching inside nested residuals. It does not establish universal closure or a general polynomial bound.

The principal finding is mixed: switching works as specified and closes JOINT, but every tested local-switching configuration reaches the selected-operation threshold on native RANDOM. A strong fixed configuration from NC01 solves RANDOM with substantially less recorded work. Switching therefore needs a scheduling/progress argument; the timeout mechanism alone does not supply one.

## Reproduce

The code requires Python 3.10 or later and the standard library. It imports the unchanged NC01 modules from the adjacent `nesting_experiment` directory. The delivered directory layout should contain `timeout_nesting`, `nesting_experiment`, and `native_output` under one parent.

Run the primary benchmark grid:

```bash
python timeout_nesting/timeout_nested.py --out timeout_nesting/results.json
```

Run the bounded inheritance ablation:

```bash
python timeout_nesting/timeout_nested.py --inherit-ablation --out timeout_nesting/inherit_results.json
```

Run one CNF with an actual clock-based timeout:

```bash
python timeout_nesting/timeout_nested.py \
  --input native_output/EB-RANDOM-3CNF-40.cnf \
  --schedule local \
  --quantum-kind wall \
  --quantum 0.025 \
  --start-policy inherit \
  --depth 3 \
  --work-cap 2000000 \
  --global-seconds 10 \
  --out timeout_nesting/single_run.json
```

For a reproducible work-based timeout, use `--quantum-kind work --quantum 25000`. Setting `--global-seconds 0` disables the secondary global wall clock; the single global work threshold remains active. `--schedule top` switches techniques only at the root, while `--schedule fixed --fixed-profile component_degree` uses one configuration throughout. The fixed profile names are `affine`, `implication`, `symmetry`, and `component_degree`.

The wall quantum is a **base quantum**, not an assertion that every nested call runs for precisely that duration. Its scaling is explained below. The default full grid tests work bases 5,000, 25,000, and 100,000, and wall bases 0.005 and 0.025 seconds. The wall-clock traces and exact work before a wall timeout can vary with machine scheduling.

## What actually switches

All profiles share sound simplification, forced units, Gaussian elimination on existing XOR equations, and exact affine/binary terminals. Their mixed-system rules and structural choices differ:

| Profile | Extract complete parity blocks | Mixed binary implication reasoning | Exact complement symmetry | Component decomposition | Guard order |
|---|---|---|---|---|---|
| affine | Yes | No | No | No | Source variable ID |
| implication | No | Yes | No | No | Source variable ID |
| symmetry | Yes | Yes | Yes | No | Source variable ID |
| component_degree | Yes | Yes | No | Yes | Current occurrence degree |

The exact complement test verifies that negating all variables permutes the clause set and preserves the XOR-row system. If that holds, it can choose one orbit representative with an active variable set to zero. An UNSAT result for this representative refutes the original residual; a SAT witness is also an original-residual witness. An UNKNOWN result does not export representative-only forced facts.

The strongest earlier NC01 fixed configuration is included separately and unchanged: a fixed source-only occurrence-degree permutation followed by complement symmetry and the NC01 solver. This is deliberately distinguished from NC02's dynamic degree order and partial profile choices.

## Timeout, nesting, and retained work

Every instance/configuration run has **one shared global threshold of 2,000,000 selected operations and a 10-second monotonic wall deadline**. Every lane, failed trial, child call, lookup, and final witness check spends this same run budget. Independent benchmark configurations are separate runs and are all retained in the experiment ledger.

Each active technique has a frame identifying its owning residual, method, nesting level, start time, and local limits. A cooperative check compares the current work/time against the global budget and every live ancestor frame. An expired child-owned slice returns control to that child's dispatcher. An expired ancestor slice unwinds to the ancestor dispatcher. The child does not repeatedly restart under an already-expired inherited deadline.

For remaining look-ahead depth d and retry cycle r, the local allowance is

\[
q(d,r)=q_0\,2^d\,2^r.
\]

The base is either a selected-operation allowance or a duration in seconds. Ancestors receive larger allowances so a descendant can actually try another technique before the ancestor expires. Retry allowances double only for interrupted methods. A method that completed normally with UNKNOWN at the same residual revision is not retried merely because more time is available.

This is **restart with completed caches**, not suspension and resumption of an unfinished Python stack. A fully completed closure, exact reduction, forced fact, or conclusive child result survives a timeout. An unfinished computation does not become a proof or a cached answer. Completed decisions are independent of the method that found them; completed closure entries retain their rule-mode keys. Literal identities remain the original source IDs throughout NC02.

The `inherit` ablation starts a child with its parent's active technique, then rotates through the remaining techniques. The primary `reset` policy starts each locally scheduled residual with the affine profile. Both use the same global-budget machinery.

## Direct evidence of a nested clock-driven switch

The final native RANDOM run with a 5 ms base recorded the following transition at **nesting level 2, residual state 3**:

| Event | Global elapsed | Cumulative selected work |
|---|---:|---:|
| Affine technique exceeded its 10 ms local slice | 0.028908550 s | 24,120 |
| Implication technique started on the same residual | 0.028928959 s | 24,121 |

The remaining look-ahead depth was one, so the 5 ms base gave that frame a 10 ms local allowance. The observed deadline-detection overrun was approximately 0.56 microseconds; this individual observation is not a real-time guarantee. The run contains 323 recorded nested lane switches in its aggregate counters. The top-level-only control contains zero nested lane switches.

`first_nested_switch` preserves both sides of this same-state transition even if the normal trace limit is reached. Raw results keep at most 160 ordinary trace events per run, full event totals, and separately preserved first nested timeout/switch records. The bounded trace is not a complete chronological log of every event.

## Results on native E/B through exact bucket projection

The native source hashes and original-input metadata are retained. The native transformation and its independent replay belong to the parent run; solver timings below exclude that preprocessing. The projected JOINT CNF has 30 variables, 298 clauses, and 978 literal occurrences. RANDOM has 41 variables, 368 clauses, and 1,472 literal occurrences.

All entries below use look-ahead depth three.

| Configuration | JOINT result / selected work | RANDOM result / selected work |
|---|---:|---:|
| NC01 fixed degree permutation plus complement symmetry | UNSAT / 34,023 | UNSAT / 148,942 |
| NC02 fixed affine | UNSAT / 91,437 | UNKNOWN / 2,000,001 |
| NC02 fixed implication | UNSAT / 25,579 | UNKNOWN / 2,000,001 |
| NC02 fixed symmetry | UNSAT / 28,648 | UNSAT / 1,022,149 |
| NC02 fixed component plus degree | UNSAT / 65,281 | UNSAT / 402,134 |
| Local switching, 5,000 work base | UNSAT / 73,060 | UNKNOWN / 2,000,001 |
| Root-only switching, 5,000 work base | UNSAT / 58,898 | UNSAT / 1,948,441 |
| Local switching, 25,000 work base | UNSAT / 52,865 | UNKNOWN / 2,000,001 |
| Root-only switching, 25,000 work base | UNSAT / 91,437 | UNSAT / 1,603,719 |
| Local switching, 100,000 work base | UNSAT / 52,865 | UNKNOWN / 2,000,001 |
| Root-only switching, 100,000 work base | UNSAT / 91,437 | UNKNOWN / 2,000,014 |
| Local switching, 5 ms wall base | UNSAT / 62,540 | UNKNOWN / 2,000,001 |
| Root-only switching, 5 ms wall base | UNSAT / 50,339 | UNKNOWN / 2,000,001 |
| Local switching, 25 ms wall base | UNSAT / 52,865 | UNKNOWN / 2,000,001 |
| Root-only switching, 25 ms wall base | UNSAT / 91,437 | UNKNOWN / 2,000,001 |

The work-based counts are reproducible when the secondary global wall deadline does not intervene. Wall-based counts are measured outcomes of this run and can change across executions.

The inheritance ablation also closes JOINT but leaves RANDOM UNKNOWN at the work threshold. For JOINT, its 25,000-work run uses 52,865 events, and its 5 ms wall run uses 45,533 events. Both RANDOM inheritance runs use 2,000,001 events before stopping. This small ablation does not show that preserving the parent's technique is sufficient to fix the difficult case.

The result therefore supports the requested mechanism while exposing its present limitation: changing techniques inside branches can spend more work on restarts and interrupted discoveries than an appropriate fixed method needs to finish. No competitive bound against the fastest fixed solver is claimed for this adaptive recursive policy.

## Structured controls and overhead

The guarded-chain family from NC01 has d stages, 7d+6 variables, 16(d+1) clauses, and 8d²+72d+48 literal occurrences. It has an explicit scoped refutation by retiring one stage after each easy affine child. The chain test uses look-ahead depth one.

| Stages | Fixed affine | Local switching, 5,000 work base | Root-only switching, 5,000 work base |
|---:|---:|---:|---:|
| 4 | UNSAT / 4,041 | UNSAT / 6,009 | UNSAT / 4,041 |
| 16 | UNSAT / 56,819 | UNSAT / 222,585 | UNSAT / 136,784 |
| 32 | UNSAT / 299,595 | UNSAT / 1,807,757 | UNSAT / 746,475 |

This family exposes switching overhead on a case that already has a productive fixed technique. Paired SAT/UNSAT guard-cube controls are also recorded. Their explicit encodings repeat 2^d blocks, so they are used as correctness and sharing controls rather than as evidence for a succinct-input complexity bound.

## Validation and cost accounting

The internal final validation uses 25 exhaustively classified small cases and 150 configuration comparisons, plus an additional symmetry-UNKNOWN regression. All decisions are correct. The regression confirms that representative-only facts do not leak from a symmetry-restricted UNKNOWN result. Every returned SAT model is checked against the source problem.

The independent reviewer additionally ran 220 core comparisons on a 55-case truth-table suite and 110 inheritance comparisons on that suite against the final source version. It checked UNKNOWN facts against every satisfying assignment, tested inherited deadline ownership and global precedence, verified that exclusive lane-work totals equal the global count, and observed actual wall-driven nested switching with geometric retries. No correctness defect remained after the reviewed fixes. These are software checks and code review, not a portable proof-certificate checker for all large UNSAT outputs.

The final primary grid contains 47 runs and uses 29,622,606 selected events and 46.569553092 seconds of summed solver elapsed time. Its internal validation adds 358,063 selected events and 0.585183127 seconds, with validation timing including separate truth-table references. The final inheritance grid contains four runs and uses 4,098,400 selected events and 6.537637629 seconds. Its repeated validation adds 358,063 events and 0.624904460 seconds. The independent audit, native preprocessing, exploratory smoke runs, artifact writing, and superseded replays are separate work and are not silently included in these figures.

The selected-operation threshold is checked cooperatively after a charged batch. A batch can therefore cross the threshold, as the 2,000,014-event run shows. Actual counters are retained. Wall deadlines are likewise cooperative; no hard real-time guarantee is made.

The counter includes selected literal visits, row operations, graph visits, guards, cache accesses, dispatch checks, degree scans, and witness validation. It is not a complete bit-operation, resident-memory, or cumulative-memory ledger. Sorting/hashing overhead and external source processing must not be treated as free in a future complexity theorem.

## Remaining limitation

Only a completed exact operation can provide a terminal answer or a permanent reduction. A timeout itself provides neither. Fixed-depth UNKNOWN can reflect insufficient inference depth rather than insufficient time. The scheduler also skips a profile that completed UNKNOWN at an unchanged residual revision; new child-cache facts alone do not automatically wake that profile during the same call. This is a safe incompleteness, not a soundness defect.

Universal closure would require a proof that some affordably discovered and completed combination always yields a correct terminal or genuinely paid progress, while the entire evolving nested search, all unsuccessful trials, and all representations remain within one fixed polynomial of the original encoded input size. The measured timeout mechanism does not establish that coverage theorem.
