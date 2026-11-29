# NC03 independent audit

Date: 2026-11-29, Pacific Time.

## Result and exact source versions

The independent audit found no incorrect decisions or incorrectly exported forced facts in the tested cases. This is a scoped computational audit, not a proof of universal closure or polynomial complexity.

The independently executed source was preserved as `source_pre_provenance_fix.py`, SHA-256:

`a8d3007dd4d6d6cbaf200cfeac055dde91092f6b6ec976824d1e3cf75648ffef`

The final source is `common_closure.py`, SHA-256:

`4eada30aee295e2f09cb0e243532173d6397dfcf9e29dd6da5d160aa11cccafd`

The complete diff was inspected. The only change replaces assignment to `self.table_certificates[certificate_sha]` with `self.table_certificates.setdefault(certificate_sha, ...)`. It preserves the actual first residual provenance when identical local clauses recur. The stored mathematical support and affine consequences are unchanged. The certificate dictionary is initialized, populated, and serialized for reporting; no solver decision, candidate selection, cache lookup, budget check, or deduction reads this reporting dictionary or `first_residual_sha256`.

The independent oracle suite was not rerun after this metadata-only change. The final primary replay in `results.json` contains 26 runs and explicitly pins the final `4eada30a...` source. The predecessor replay remains in `results_pre_provenance_fix.json`.

## Independent verification

`audit_common.py` uses the independent evaluator in `audit_oracle.py`. It does not use the solver's own evaluator or brute-force reference to check answers.

| Check | Result |
|---|---:|
| Small exact instances | 55 |
| Solver comparisons across four configurations | 220 |
| SAT returns | 140 |
| UNSAT returns | 44 |
| UNKNOWN returns | 36 |
| Incorrect decisions | 0 |
| Incorrect forced facts exported with UNKNOWN | 0 |
| Returned local table certificates independently reconstructed | 390 |

For every UNKNOWN return on a satisfiable control, every exported forced value was checked against every satisfying assignment of the original input. The 390 certificate checks include repeated returned certificates, not necessarily 390 distinct mathematical objects.

Each table's complete support was recomputed from its recorded local CNF clauses. Every derived affine row was checked on every supported tuple, including its mapping from local table coordinates to source variable IDs.

The targeted AND/OR control has `c = a AND b` and `d = a OR b`. Its six CNF clauses imply `a XOR b XOR c XOR d = 0`. The audit verified that the exact table derives this row from the CNF clauses alone and retains all six nonlinear clauses. Those clauses have four solutions; the affine hull has eight. The opposite input XOR makes the conjunction UNSAT through table acquisition followed by Gaussian elimination.

## Interruption, budget, and provenance checks

The following direct checks passed:

- Interrupting local table enumeration with a small global budget leaves no completed table, completed table pass, or partial affine certificate to export.
- A complete protected common stage can retain its exact terminal before an expired local slice is raised to the owning dispatcher.
- Both global work and global wall deadlines remain active inside the protected common stage.
- The common-stage active flag is restored after global interruption; incomplete common results are not cached.
- Exclusive selected-work counts sum to the global selected-work counter.
- Table certificates remain qualified by their local clauses and residual provenance. A table alone does not discharge an enclosing guard.

The common stage deliberately defers local slice expiry while finishing its paid closure. It does not suspend the global budgets. This means a local timeout is cooperative and may be exceeded while the common stage completes. A global selected-operation threshold can similarly be crossed by one batched charge. Actual counters and timeout overruns should be reported as recorded.

## Whole-clause deletion diagnostic

The audit also ran 53 small relaxation diagnostics that removed one whole CNF clause. This is not a physical E/B edge rewrite.

The diagnostic used only valid transfers: UNSAT of the weaker formula implies UNSAT of the original; facts entailed by the weaker formula remain valid for the original; a satisfying relaxed witness is accepted only after checking all restored original constraints.

| Diagnostic outcome | Count |
|---|---:|
| Relaxation diagnostics | 53 |
| Invalid relaxed SAT witnesses rejected after restoration | 4 |
| Verified source SAT | 1 |
| Source UNSAT from a refuted relaxation | 6 |
| Remaining UNKNOWN | 46 |

Removing a literal from a clause is a different operation and can strengthen the formula. `audit_mathematics.py` records the counterexample `(a OR b) AND NOT b`, which is satisfiable, while deleting literal `a` yields the inconsistent `b AND NOT b`. No such refutation transfer is admitted.

## Exact table algebra checks

`audit_mathematics.py` independently checked all 256 ordered pairs of four-bit fiber supports. Boolean projection by union obeys `P0 OR P1 = P0 XOR P1 XOR (P0 AND P1)` in every case. XOR alone loses valid support in 175 of those pairs. This is an algebraic diagnostic; the NC03 solver implements complete local conjunction tables and affine consequences, not a general-purpose symbolic projection engine.

The same file demonstrates that one restored-constraint-violating witness cannot justify discarding an entire interface mode if another witness in that mode survives.

## Audit resource accounting

| Audit activity | Selected operations |
|---|---:|
| All 220 oracle solver runs | 510,420 |
| Direct transaction and budget mechanics checks | 958 |
| All 53 clause-deletion diagnostic runs | 89,885 |
| Total selected operations | 601,263 |

The measured elapsed time for `audit_common.py` was 0.890707496 seconds. It includes the independent truth-table and certificate checks, but their operations and Python bookkeeping are outside the selected counters. The small pure algebra checks in `audit_mathematics.py` are separately recorded and are not included in that elapsed measurement. These figures are not a complete bit-complexity or cumulative-memory ledger and exclude the native preprocessing and primary benchmark suite.

## Authoritative files and preserved scope

- `common_closure.py`: final solver source, with the metadata-only provenance correction.
- `results.json`: final 26-run primary benchmark replay with the final source hash.
- `source_pre_provenance_fix.py` and `results_pre_provenance_fix.json`: preserved predecessor source and primary replay.
- `audit_common.py`, `audit_oracle.py`, and `audit_results.json`: independent executed oracle, certificate, timeout, and deletion audit. The result file pins the independently tested predecessor source.
- `audit_mathematics.py` and `audit_mathematics.json`: exact union, nonlinear-retention, and deletion counterexamples.

The native CNF files retain these SHA-256 values:

| Native projection | SHA-256 |
|---|---|
| `native_replay/EB-JOINT-24.cnf` | `23555039a550ea4695e22e304cd236b0e50879ba881398288a06f9d8c0642ef5` |
| `native_replay/EB-RANDOM-3CNF-40.cnf` | `6408db34de79458e3a2e069020a889da9e9de038da733363778b568fcd73c2e0` |

The table scope and candidate count are experimental admission limits. Their finite success or failure does not establish universal coverage. The audit does not evaluate the separate physical cubic-edge experiments or claim that whole-clause deletion is a faithful physical-edge adapter.
