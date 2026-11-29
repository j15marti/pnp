# Repeated heterogeneous nesting: reproducible scoped experiment

Status: **COMPUTATIONAL**, with a **PROVED WITH SCOPE** structured-family argument below. Universal closure remains **OPEN**.

This pilot tests whether one method can expose a smaller problem for another method, whose answer is then returned to its parent. The inputs include abstract CNF/XOR examples, the original companion CNFs, and exact bucket-CNF projections of authenticated native E/B networks supplied by the parent run. This is a partial solver implementation, not the complete A-H research portfolio.

## Run

The script requires Python 3.10 or later and uses only the standard library.

```bash
python nested_closure.py --out results.json
```

Optional companion benchmarks are read from `../sources/benchmarks.json` by default, or from `--benchmarks /absolute/path/benchmarks.json`. Optional native E/B projections are read from `../native_output/EB-JOINT-24.cnf` and `../native_output/EB-RANDOM-3CNF-40.cnf`. The built-in abstract and exhaustive-reference tests run even when these optional files are absent. The parent report owns source authentication, native projection proof, witness reconstruction through that projection, and the preprocessing ledger.

`results.json` is the complete machine-readable output. `run.log` is a compact view. Each experiment records its encoded canonical JSON byte count and SHA-256, variable count, clause count, literal occurrences, depth, result, counters, and elapsed seconds. The original native input size is separate from the projected-CNF size; use the parent's native source metadata when making statements in terms of original N. The native projected source SHA-256 and byte length are also retained.

## Implemented methods and communication

1. CNF unit propagation and exact simplification.
2. Detection of complete parity encodings on CNF scopes of at most four variables. Each extracted block is replaced by its exactly equivalent XOR row.
3. Gaussian elimination over GF(2), with contradiction detection, canonical reduced rows, and all forced affine units.
4. Exact binary implication reachability. It detects binary contradictions and forced literals; mutual implications export equalities to Gaussian elimination. Binary XOR rows export implications in the opposite direction.
5. Exact pure-affine and pure-binary terminals, including witness construction.
6. Disjoint component decomposition.
7. Nested binary guards. Both values are covered before an UNSAT conclusion; an UNSAT child forces the other guard value; only facts shared by both unresolved children are exported as common facts.
8. Exact syntactic residual caching, keyed by clauses, XOR rows, and remaining look-ahead depth. No graph-isomorphism or semantic-equivalence oracle is assumed.

The solver returns `UNKNOWN` when the look-ahead depth or selected-operation cap is exhausted. A satisfying witness is checked against every original input constraint. The prototype does not emit independently replayable proof certificates for every UNSAT result. Small results are compared with a separate exhaustive evaluator, and native results can be checked against the parent's independent baseline. The cache is a graph of solved or partially closed states, not a complete exported proof-DAG certificate format.

## Principal native results

The cap is 2,000,000 selected charged operations per run. The one-extra-operation number records the operation that triggers the stop.

| Native E/B through exact bucket projection | Nesting depth | Result | Charged operations | Expanded states |
|---|---:|---|---:|---:|
| JOINT-24 | 0 | UNKNOWN | 3,768 | 1 |
| JOINT-24 | 1 | UNKNOWN | 278,700 | 61 |
| JOINT-24 | 2 | UNSAT | 61,821 | 13 |
| JOINT-24 | 3 | UNSAT | 52,633 | 11 |
| RANDOM-3CNF-40 | 0 | UNKNOWN | 8,066 | 1 |
| RANDOM-3CNF-40 | 1 | UNKNOWN | 754,287 | 83 |
| RANDOM-3CNF-40 | 2 | UNKNOWN | 2,000,001 | 227 |
| RANDOM-3CNF-40 | 3 | UNKNOWN | 2,000,001 | 235 |

The JOINT projection has 30 variables, 298 clauses, and 978 literal occurrences. The RANDOM projection has 41 variables, 368 clauses, and 1,472 literal occurrences. Native source networks and original encoded N differ from these projected representations.

These results establish that nesting activates the implemented methods on JOINT after flat saturation stalls. They do not establish a runtime improvement over the protected native baseline, nor universal closure. Native RANDOM remains an explicit uncovered case for this schedule and budget.

The companion-CNF controls are separate: JOINT-24 closes at depth 1 with 11,557 charged operations and three expanded states. RANDOM-3CNF-40 closes at depth 2 with 1,196,406 charged operations and 282 expanded states, and at depth 3 with 870,337 operations and 202 expanded states. Successful solution of a companion CNF is not silently substituted for success on its native E/B representation.

## A relation-sharing example

Let

\[
A=(x\lor y)\land(\neg y\lor\neg z),\qquad
B=(x\oplus y=0)\land(y\oplus z=0).
\]

Each subsystem is satisfiable and neither forces a unit. If the affine subsystem shares only units, repeating the two procedures does not expose this contradiction. Sharing its exact relations gives `x=y=z=t`, and A becomes `t` and `not t`.

The experiment with the XOR-to-binary communication disabled returns UNKNOWN at depth 0. Enabling exact relation transfer returns UNSAT at depth 0, with 106 charged operations. This is a test of communication strength, not a claim that the formula itself needs recursive guards.

A separate 12-variable satisfiable example tests cross-branch communication. Flat saturation returns UNKNOWN without a forced variable. Depth 1 returns UNKNOWN while correctly deriving `x_2=1`, since both guard branches imply it. Depth 2 returns SAT. Arbitrary witness choices from independently solved components are explicitly excluded from UNKNOWN's forced-fact channel.

## A family with arbitrarily many productive stages

Let Q be the four-equation parity system

\[
x_1+x_2+x_3=0,\quad x_1+x_4+x_5=0,\quad
x_2+x_4+x_6=0,\quad x_3+x_5+x_6=1
\]

over GF(2). Every variable occurs twice, so adding all rows gives `0=1`. Its standard ternary CNF has 16 clauses and 48 literal occurrences. Each copy Q_i uses six private variables.

Construct a guarded chain recursively from Q_0. At each stage, one guard value exposes the preceding chain and the other exposes a fresh Q_i. Equivalently, after relabeling the order of stages,

\[
F_i=(g_i\lor F_{i-1})\land(\neg g_i\lor Q_i),
\qquad F_0=Q_0.
\]

Disjunction with a CNF here means attaching the guard literal to every clause. The script numbers the outermost guard first to make its fixed source-order schedule select that guard immediately.

This family has exactly

\[
n(d)=7d+6,\qquad m(d)=16(d+1),\qquad
L(d)=8d^2+72d+48
\]

variables, clauses, and literal occurrences respectively. Thus a standard indexed encoding has length O(d² log d), rather than exponential size.

**Scoped proof.** Under the easy guard value, Q_i is exposed and Gaussian elimination refutes it. The opposite guard value is therefore forced, permanently retiring one stage. Reapplying the same one-level probe finishes the preceding chain. Induction gives a refutation for every d. The abstract binary proof has 2d+1 nodes when each exposed Q_i is treated as a terminal. This implementation also pays for the unresolved continuation probe at each stage; it expands exactly 3d states in the completed depth-1 runs. All repeated scans, substitutions, and elimination steps have polynomial cost on this explicit family. Reusing look-ahead depth after a permanently forced assignment does not create a new branch budget from nothing.

| Stages d | Literal occurrences | Depth-1 result | Charged operations | Expanded states | Maximum call stack |
|---:|---:|---|---:|---:|---:|
| 1 | 128 | UNSAT | 827 | 3 | 1 |
| 2 | 224 | UNSAT | 2,284 | 6 | 2 |
| 4 | 464 | UNSAT | 6,542 | 12 | 4 |
| 8 | 1,136 | UNSAT | 23,250 | 24 | 8 |
| 16 | 3,248 | UNSAT | 103,770 | 48 | 16 |
| 32 | 10,544 | UNSAT | 567,914 | 96 | 32 |
| 64 | 37,424 | UNKNOWN at cap | 2,000,001 | 49 | 16 |

The fixed experimental cap stops the 64-stage run; the scoped induction is independent of that finite cap. The result illustrates why a large number of nested productive stages can remain affordable even when a fixed computational budget stops a particular implementation. It does not bound the work on arbitrary formulas.

## A depth hierarchy with shared residuals

The `guard-cube-d` examples hide the same parity system behind every assignment to d guard variables. Flat closure stalls. Depth d exposes the affine contradiction or affine SAT witness; shallower depths can stall. In the UNSAT controls, exact residual caching lets the identical two children share work, giving d+1 expanded states for d=1,2,3 when depth d is supplied.

This encoding explicitly repeats 2^d guarded blocks, so it has 16·2^d clauses. It is a controlled demonstration of nesting and exact sharing, not evidence for a polynomial bound in an implicitly represented guard cube. Its SAT control changes the final parity from 1 to 0.

## Validation and limits

There are 200 independently exhaustively classified small instances and 800 depth comparisons: 120 general CNF/XOR instances at four depths, plus 80 mixed binary-CNF/XOR instances at four depths. The general set contains 95 SAT and 25 UNSAT instances; 118 of its 480 calls return UNKNOWN. The binary set contains 30 SAT and 50 UNSAT instances, with all 320 calls deciding correctly. No wrong SAT or UNSAT decision was found. The additional structured examples and native runs are recorded separately.

All explored guards, losing branches, failed probes, repeated closure calls, and cache lookups contribute to the counters. The counter measures selected literal visits, row operations, implication-edge visits, substitutions, and final witness checks. It does not measure every sorting/hash operation, every integer bit operation, peak resident memory, or cumulative memory. It must not be quoted as a complete complexity ledger or compared directly with an unrelated baseline's node counter. Timings include the final SAT witness validation but exclude the separate brute-force reference computation.

The remaining mathematical gap is an effective, uniformly bounded admission theorem: every reachable unresolved state must have some sound, affordably discovered terminal, contraction, or exhaustive split whose entire descendant work has one original-input polynomial bound. This experiment supplies examples of productive nesting and an explicit capped failure case; it does not prove that theorem.
