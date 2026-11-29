# NC03: Gaussian and forced-information closure between nested runs

Status: **COMPUTATIONAL**, with exact local derivations. Universal coverage remains **OPEN**.

NC03 implements a mandatory common stage between nested techniques and adds a complementary exact clause-table operation. The table operation proves a contradiction that all NC02 depth-zero profiles miss on a small gate example. On the native benchmarks, mandatory common GE adds modest overhead, and the bounded table acquisition is considerably more expensive. Native RANDOM remains UNKNOWN under every tested local schedule, while the strong earlier fixed NC01 configuration solves it.

## What changed from NC02

NC02 already performs unit simplification and Gaussian elimination on existing XOR equations during every tactic attempt. It also repeats those operations as the tactic derives new information. Calling GE repeatedly is therefore not itself a new mathematical ingredient.

NC03 changes the placement and retention of that work. For every newly processed unresolved residual, common GE and forced-unit simplification run at nested entry, after completed progress, after a completed nested run, and before a new tactic slice starts. Completed terminal cache entries can return immediately. Completed common reductions are retained before a deferred local timeout can unwind the caller.

The new common stage is protected from **local** slice interruption. The single global work threshold and global wall deadline remain active during every GE step, table assignment, and table membership check. Ancestor slices still include this work in their elapsed/work totals; their expiry is deferred until the completed common stage has been retained. A global-budget interruption can abort an unfinished common stage. An aborted partial table never exports a proposed affine consequence.

The second change is optional exact local clause-table acquisition. This can discover affine consequences that are not visible as a pre-existing complete parity block or as binary equivalences. The original nonlinear clauses remain in the residual.

The tactic profiles and NC02's overall local dispatcher remain in use. This is a scoped complementary-method test, not a complete implementation of all research lanes or a universal proof.

## Files and reproduction

`common_closure.py` uses only the Python standard library and imports the frozen NC02/NC01 modules from sibling directories. The delivered layout should retain `closure_between_runs`, `timeout_nesting`, and `nesting_experiment` under one parent. The native replay is under `closure_between_runs/native_replay`.

Run the bounded comparison grid:

```bash
python closure_between_runs/common_closure.py \
  --out closure_between_runs/results.json
```

Run a single native CNF with the common stage and exact tables:

```bash
python closure_between_runs/common_closure.py \
  --input closure_between_runs/native_replay/EB-RANDOM-3CNF-40.cnf \
  --tables on \
  --quantum-kind work \
  --quantum 25000 \
  --depth 3 \
  --work-cap 2000000 \
  --global-seconds 10 \
  --out closure_between_runs/single_run.json
```

Use `--tables off` for the mandatory GE/forced stage alone. For actual wall-clock switching, use `--quantum-kind wall --quantum 0.005`. NC02's inherited local allowance is the base quantum multiplied by 2 to the remaining look-ahead depth and by 2 to the retry cycle. The wall quantum is therefore a base allowance, not a promise that every frame runs for exactly 5 ms.

The full grid has 26 runs: seven configurations on each of two native instances, six gate controls, and six guarded-chain controls. It compares the strong fixed NC01 degree-plus-complement configuration, NC02 local switching, NC03 common closure, and NC03 common closure with exact tables. The local work base is 25,000 and the local wall base is 5 ms. Each independent search run has the same 2,000,000 selected-operation threshold and 10-second global wall limit.

## Exact clause tables and the XOR consequence

For a selected scope S, the table contains exactly the assignments to S that satisfy the conjunction of all current CNF clauses whose variables lie inside S. Shared variables must agree. This is an exact conjunction of compatible relations.

The pilot uses scopes of at most five variables and at most 12 candidate scopes per residual. Candidate discovery, rejected candidate checks, assignment enumeration, and the subsequent linear algebra are charged. These are explicit pilot acquisition parameters; they are not a proposed universal width restriction or a proof that every residual admits a small useful table.

Let T be the complete satisfying table. If T is empty, its clause subset already refutes the residual. Otherwise, select one row t0 and compute the span of all differences `t XOR t0`. A basis of the orthogonal complement gives equations

\[
a\cdot x=a\cdot t_0\pmod2.
\]

Every row of T satisfies these equations, so the clauses entail them. NC03 appends these XOR equations and runs GE against the existing affine system. It retains the nonlinear clause constraints because an affine hull can contain assignments absent from T.

Only a fully enumerated support can yield an affine consequence. If the global budget expires midway through enumeration, no equation inferred from the partial support is committed. Separately completed exact tables may be cached. The cache key includes the full local clauses and scope. Certificates retain their complete support, derived equations, and a guarded-residual provenance example.

The table operation does not use XOR as a substitute for existential support union. If a variable is later projected out, a boundary tuple survives when either fiber is feasible. In Boolean arithmetic,

\[
P_0\lor P_1=P_0\oplus P_1\oplus(P_0\land P_1).
\]

XOR alone would incorrectly delete a tuple whose two fibers are both feasible. NC03 enumerates exact local conjunctions and derives affine consequences; it does not replace support union with XOR.

## A concrete capability beyond NC02 flat closure

Let c be `a AND b`, and d be `a OR b`. Their six CNF clauses are

\[
(\neg a\lor\neg b\lor c),\quad(a\lor\neg c),\quad(b\lor\neg c),
\]

\[
(a\lor b\lor\neg d),\quad(\neg a\lor d),\quad(\neg b\lor d).
\]

The exact support, in `(a,b,c,d)` order, is

\[
0000,\quad0101,\quad1001,\quad1111.
\]

All four rows satisfy

\[
a\oplus b\oplus c\oplus d=0.
\]

Adding the opposite input equation, with right-hand side one, makes the instance UNSAT. At look-ahead depth zero:

| Solver | Result | Selected work |
|---|---|---:|
| NC02 | UNKNOWN | 249 |
| NC03 common GE/forced stage | UNKNOWN | 276 |
| NC03 exact local table followed by GE | UNSAT | 470 |

The recorded certificate derives `(mask=15, rhs=0)` from the six CNF clauses. The input contains `(mask=15, rhs=1)`, so GE derives a contradiction. The `table_affine_rank_gain` counter is zero in this particular run because it records rank additions only after a consistent combined basis is obtained. Here the contradiction is immediate. The certificate, not a positive rank counter, is the evidence of the useful deduction.

The paired even-parity input is satisfiable, but all three depth-zero procedures return UNKNOWN. NC03 does not mistake the affine relaxation for a complete SAT answer. For example `(a,b,c,d)=(0,0,1,1)` satisfies the parity equation but violates the AND gate, demonstrating why the original nonlinear clauses must remain.

## Native E/B results

The input is the same authenticated native E/B network, through the independently replayed exact bucket-CNF projection. Original network hashes, original encoded N, projected CNF hashes, and the native preprocessing ledger remain separate. JOINT's projected CNF has 30 variables and 298 clauses; RANDOM's has 41 variables and 368 clauses. Neither projected variable count is silently substituted for original N.

The deterministic work-mode results at look-ahead depth three are:

| Configuration | Native JOINT | Native RANDOM |
|---|---:|---:|
| Strong fixed NC01 degree permutation plus complement symmetry | UNSAT / 34,023 | UNSAT / 148,942 |
| NC02 local work switching | UNSAT / 52,865 | UNKNOWN / 2,000,001 |
| NC03 mandatory common GE/forced closure | UNSAT / 53,404 | UNKNOWN / 2,000,001 |
| NC03 common closure plus exact tables | UNSAT / 518,764 | UNKNOWN / 2,000,001 |

For JOINT's exact-table work run, 483,771 of the 518,764 selected events occur in the common stage; 100 exact tables complete. For RANDOM, the common stage uses 1,370,796 of 2,000,001 events and completes 225 tables. The aggregate affine rank-addition counts are 25 and 2, respectively. These aggregate contributions occur across visited, potentially guarded residuals; they are not claims that the unguarded source rank rose by those amounts.

The final wall-based runs also close JOINT and leave RANDOM UNKNOWN at the global work threshold. Their exact selected-event counts depend on when the real clock interrupts a tactic, so the raw data retains them rather than treating them as reproducible deterministic constants.

The tables provide a sound new local deduction on the gate control but are expensive on these native instances. The current acquisition rule does not establish that useful tables can always be found cheaply. The strong fixed NC01 comparison remains the best demonstrated method for native RANDOM in this grid.

## Guarded-chain overhead

The scoped guarded-chain family is already handled by a productive affine technique. With one-level look-ahead and the 25,000-work local base:

| Stages | NC02 | NC03 common GE/forced | NC03 common plus table |
|---:|---:|---:|---:|
| 4 | UNSAT / 6,009 | UNSAT / 6,402 | UNSAT / 30,372 |
| 16 | UNSAT / 133,354 | UNSAT / 137,305 | UNSAT / 407,178 |

All three close these controls. Rechecking common information and acquiring tables costs work even when an existing method already has a direct productive path.

## Edge and constraint deletion

This executable does not integrate native physical edge deletion. Deleting a network edge can change port incidence, local relation semantics, and witness reconstruction. It cannot be assumed equivalent to deleting a CNF clause.

For a clause C, the weakened formula `G=F without C` has useful one-way implications: an UNSAT proof of G also refutes F, and a fact entailed by G is entailed by F. A SAT witness of G must satisfy the restored clause C before it certifies F. Deleting a literal from a clause instead strengthens that clause and has different semantics.

The independent auditor checked clause-drop diagnostics separately, including restored-source witness validation and unsafe literal-deletion examples. Those mathematical/control checks are distinct from a native edge-deletion solver lane. The existing scoped project methods for exact edge contraction, projection, or restoration require their own checked boundary relation and witness-lift hypotheses.

## Validation, provenance, and accounting

The final internal run checks 22 independently exhaustively classified cases at four configurations/depth settings, for 88 comparisons. There are no wrong decisions. UNKNOWN facts are checked against all satisfying assignments when applicable. Every returned SAT witness is checked against the input problem.

The independent audit ran 220 comparisons on 55 cases and independently reconstructed 390 returned table certificates from their complete local support. It found no false decisions or UNKNOWN-fact leaks. It also checked global interruption during table construction, nonlinear-constraint retention, retention of a completed common terminal past a local deadline, global work/wall caps, and clause-drop diagnostics. These checks are an empirical/software audit, not a universal solver theorem.

The final source hash is `4eada30aee295e2f09cb0e243532173d6397dfcf9e29dd6da5d160aa11cccafd`. The full independent oracle audit tested the preceding source hash `a8d3007dd4d6d6cbaf200cfeac055dde91092f6b6ec976824d1e3cf75648ffef`; the only subsequent change replaces certificate-map assignment with `setdefault` so an identically reused table preserves its actual first residual provenance. The reviewer inspected this metadata-only change. The final internal controls and benchmark replay use the final hash. The prior exact source and raw results are preserved as `source_pre_provenance_fix.py` and `results_pre_provenance_fix.json`.

The final 26 benchmark runs use 14,235,698 selected events and 21.382372533 seconds of summed solver elapsed time. The final internal controls add 281,160 selected events and 0.363601020 seconds, including their separate exhaustive-reference evaluation time. The preserved preceding benchmark run used 14,264,881 selected events and 21.631758254 seconds, with its own separately recorded controls. Native preprocessing, independent audit, small exploratory calls, output writing, and publication are separate work.

The selected counters include common GE, forced propagation, candidate discovery, exact enumeration, checking derived equations, unsuccessful tactics, descendants, cache accesses, and final witness validation. They are not a complete bit-operation, peak-memory, or cumulative-memory ledger. A batched charge can cross the selected-operation threshold before the cooperative check stops the run. Local slices may be exceeded during the intentionally protected common stage; the global checks remain active. The counters distinguish an exit past a local deadline from a stage aborted by the global budget.

Common closure is sound and finite on the tested residuals. Universal closure would require a separate theorem that every reachable unresolved instance admits an affordably discovered useful consequence, exact terminal, or paid contraction, including cases where this affine/table stage reaches a fixed point. That theorem remains open.
