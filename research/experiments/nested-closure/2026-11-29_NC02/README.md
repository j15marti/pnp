# NC02: timeout switching inside nested SAT closure

The requested mechanism is implemented and independently audited. Real wall-clock expiration switches techniques on the same nested residual. The tested recursive policies solved native JOINT but reached the shared search threshold on native RANDOM; the earlier fixed degree-plus-complement configuration remained better on that input. Universal closure remains OPEN.

Start with [report.md](report.md) for the findings, exact input identity, complete comparison tables, proofs, audit and resource limitations. [theorems.md](theorems.md) distinguishes protected resumable portfolios from the adaptive restart-with-cache solver implemented here.

## Run all final experiments

Requires Python 3.10 or later and Node.js. No third-party Python package is needed. From this extracted directory:

```bash
python3 reproduce.py
```

The driver authenticates and regenerates native inputs, checks the compiler, runs the 47-case primary grid and four-case inheritance comparison, and runs both independent audits. Each search run has its own shared operation threshold and wall deadline. The total suite is therefore longer than any single run's deadline.

## Set a timeout for one input

This uses a 25 ms base quantum, starts a child with its parent's active technique, and shares one global budget across all nested attempts:

```bash
python3 timeout_nesting/timeout_nested.py \
  --input timeout_nesting/native_replay/EB-RANDOM-3CNF-40.cnf \
  --schedule local \
  --quantum-kind wall \
  --quantum 0.025 \
  --start-policy inherit \
  --depth 3 \
  --work-cap 2000000 \
  --global-seconds 10 \
  --out timeout_nesting/single_run.json
```

For deterministic selected-work scheduling, use `--quantum-kind work --quantum 25000`. For switching only at the root, use `--schedule top`. For a fixed method, use `--schedule fixed --fixed-profile affine`, `implication`, `symmetry` or `component_degree`. The CLI takes arbitrary DIMACS CNF files through `--input`.

Local allowance is base quantum times 2 to the remaining look-ahead depth, times 2 to the retry round. Thus 5 ms at depth one means a 10 ms local allowance. Active ancestor deadlines and the single global search deadline continue to run. A timeout returns UNKNOWN if the global budget is exhausted. Interrupted Python stacks restart; completed exact cached work survives.

## Recorded evidence

- `comparison_results.json`: all 51 final benchmark outcomes, counters and first nested-switch records, without the long event prefixes.
- `raw/results.json.gz`, `raw/inherit_results.json.gz`: complete recorded final JSON with retained event prefixes and exact event totals.
- `raw/audit_results.json.gz`, `raw/audit_inherit_results.json.gz`: final-source independent checks.
- `raw/smoke_results.json.gz`, `raw/audit_primary_initial.json.gz`: preserved preliminary records.
- `research_cost_ledger.json`, `audit_cost_ledger.json`: repeated and unsuccessful work, with explicit accounting gaps.
- `source_manifest.json`, `SHA256SUMS`: pinned source versions, raw-data hashes and file checksums.
- `timeout_nesting/timeout_nested.py`: complete implementation.
- `timeout_nesting/audit_oracle.py`, `audit_timeout.py`, `audit_inherit.py`: independent evaluators and scheduler checks.
- `nesting_experiment/`: unchanged NC01 dependencies, including the exact prior comparison method.
- `sources/`, `native_prepare.js`: pinned native input regeneration and projection code.

The standard library can read the compressed raw JSON directly with `gzip.open`; common archive tools can also expand it. Compression is lossless and the source manifest includes the uncompressed SHA-256 of each record.

Work-clock runs are reproducible subject to the global wall deadline not preempting them. Wall-clock scheduling paths depend on machine speed and load, so elapsed time and work totals can change on replay. Selected operation counts are not a complete bit-complexity or memory ledger. The solver does not emit a standalone independently replayable certificate for every new UNSAT result.
