# NC01: Nested heterogeneous closure

Research experiment and scoped proofs, 2026-11-29 Pacific.

**Status:** useful finite activation results and proved accounting/family lemmas. Universal effective coverage and P versus NP remain OPEN.

Read [the research report](report.md) for conclusions, exact source identities, cost limitations and the next theorem. The complete mathematical notes are in [theorems.md](theorems.md).

## Reproduce

Python 3.10 or newer and Node.js are sufficient. No third-party packages, API keys, SAT oracle, or network requests are needed once this directory is downloaded.

```bash
python reproduce.py
```

The sequence audits the pinned E/B compiler, regenerates authenticated native instances and exact projected residuals, checks the small semantic examples, executes the base closure experiments, and executes the symmetry/ordering ablation. Results include UNKNOWN at a work cap. A complete rerun overwrites result JSON files with fresh timing values; operation counts and mathematical outcomes are the reproducibility targets.

The native normalizer and original corpus are copied unchanged from the source pins listed in report.md. Generated large port/owner maps are reproducible through native_prepare.js and are not needed as committed source files. The included projected CNFs and compact native results permit inspection without regeneration.

## Files

| File | Purpose |
|---|---|
| report.md | Findings, proofs, data interpretation and open universal obligation |
| theorems.md | Formal fixed-point and conserved-credit derivations |
| reproduce.py | Complete reproduction driver |
| native_prepare.js | Authenticated native preprocessing and exact factor-to-CNF export |
| verify_nesting.py | Independent finite semantics, credit and clause descriptor checks |
| verification.json | Output of independent finite checks |
| nesting_experiment/nested_closure.py | Base heterogeneous recursive closure solver |
| nesting_experiment/results.json | Core ablations and verification counts |
| nesting_experiment/symmetry_ablation.py | Exact complement quotient and source-only degree ordering |
| nesting_experiment/symmetry_results.json | All 24 native symmetry/ordering/depth runs |
| nesting_experiment/README.md | Prototype-specific semantics and constructed families |
| native_output/native_intake_results.json | Original IDs, preprocessing costs and checked baseline |
| sources/ | Pinned compiler, native baseline, corpus and identity registry |
| SHA256SUMS | Exact delivered file hashes |

Operation counts are selected scalar/row events. They do not constitute a complete bit-operation, acquisition or cumulative-memory bound. New UNSAT results are cross-checked against the protected baseline; the prototype does not emit a complete independent UNSAT proof-certificate format. See report.md for the independent code review and the distinction between scoped results and universal coverage.
