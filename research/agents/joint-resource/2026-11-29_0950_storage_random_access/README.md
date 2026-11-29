# Storage and random-access lower-bound audit

November 29, 2026, Pacific. This folder contains complete scripts, proof notes, and raw results for the user's requested investigation of time, storage, random access, head movement, entropy, and cumulative memory toward P versus NP.

Read `Storage_random_access_head_movement_lower_bounds_2026-11-29.md` for the complete account. The conclusions are model-qualified lower bounds. No P-versus-NP separation or new literature frontier is claimed.

## Reproduction

Python 3.10 or later; standard library only. Keep all scripts together.

```bash
python3 bw_certificate.py > bw_certificate_results.json
python3 head_storage_audit.py > head_storage_results.json
python3 probe_information_audit.py > probe_information_results.json
```

All three executions completed with PASS. `head_storage_audit.py` imports `headmove172_source.py`, an unchanged historical checker whose provenance and SHA-256 are in the report and manifest.

`bw_certificate.py` verifies an exact rational specialization of published Buss-Williams lemmas, not the source lemmas themselves. `head_storage_audit.py` independently reconstructs that specialization and checks the gadget, access itineraries, and four-sweep counters. `probe_information_audit.py` checks arbitrary small retained encodings, adaptive reply trees, query-order escapes, caches, parity, and address increments.

## Proofs and scope

| File | Purpose |
|---|---|
| `weighted_crossing_theorem.md` | Self-contained actual-storage crossing proof for one sequential input head |
| `PROBE_INFORMATION_NOTE.md` | Arbitrary-encoding storage versus reacquisition theorem with hidden independent future queries |
| `bw_certificate_note.md` | Exact SAT time-space certificate, source audit, and bounded-growth CM consequence |
| `REGISTRY_EVIDENCE.md` | Exact models, quantifiers, native identifiers, source pins, and open transfer arrows |
| `MANIFEST.json` | SHA-256 and byte counts for immutable proofs, code, and results |

`native_intake.json` is a fresh replay of the pinned prior audit's authenticated-root intake; its source and canonical adapter are linked in the main report. Consistent parity closure is not a Boolean decision.

The manifest intentionally excludes the main report and registry evidence because their final versions carry subsequent publication receipts. Git commits version those files.
