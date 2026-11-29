# NC03 complete research bundle

Start with [report.md](report.md), then [prior_methods.md](prior_methods.md).

- `closure_between_runs/common_closure.py`: complete new solver and CLI.
- `closure_between_runs/README.md`: exact inference, scope and timeout semantics.
- `closure_between_runs/AUDIT.md`: independent audit and final metadata-only delta.
- `closure_between_runs/experiment_summary.json`: compact results for all 26 final runs.
- `closure_between_runs/results.json.gz`: lossless full final run records.
- `closure_between_runs/results_pre_provenance_fix.json.gz`: preceding run, retained for accounting.
- `closure_between_runs/prior_replay/`: original AB01/AB03, XOR table/BDD, NAE deletion and cubic incidence replays.
- `nc03_sources/`: immutable recovered source snapshots and provenance manifests.
- `sources/` and `native_prepare.js`: pinned original native input preparation.
- `timeout_nesting/` and `nesting_experiment/`: unchanged required solver dependencies.

## Reproduce

Use Python 3.10 or newer and Node.js. The new solver itself uses the Python standard library.

```bash
python3 reproduce.py --verify-only
python3 reproduce.py
```

The driver verifies all recorded payload hashes and writes new results to a separate
`reproduction_NC03` directory. It refuses to reuse a nonempty output directory.
Use `--output another_directory` for another run. `--skip-native` uses the recorded
exact native CNFs; `--skip-historical` omits the original recovered-script replays.

For the optional original graph audit, install the recorded dependency in your
chosen Python environment, then use the cubic option:

```bash
python3 -m pip install networkx==3.4.2
python3 reproduce.py --cubic --output reproduction_with_cubic
```

Compressed JSON is ordinary gzip. It preserves exact pre-compression bytes and can
be read with Python `gzip.open(path, 'rt')`. The compression manifest gives both
hashes. Files needed as executable inputs remain uncompressed at their expected paths.

Wall times and wall-slice schedules vary with host load. Selected-operation counters
are diagnostics, not a complete bit-complexity, memory or communication ledger.
UNKNOWN is not a SAT/UNSAT classification. The new table module retains nonlinear
constraints and exports consequences only from completely enumerated local support.
Physical native edge deletion is not integrated; the recovered deletion programs
have separate NAE-hyperedge and cubic exact-one-incidence contracts.
