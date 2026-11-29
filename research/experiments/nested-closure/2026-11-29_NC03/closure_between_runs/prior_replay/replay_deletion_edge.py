#!/usr/bin/env python3
"""Replay unchanged recovered source snapshots with explicit wall limits."""
from pathlib import Path
import hashlib
import json
import os
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parent
JOBS = [
    ("deletion_audit", ROOT / "deletion_repair_run", "deletion_repair/audit_deletions.py", "deletion_repair/results.json"),
    ("minority_modes", ROOT / "deletion_repair_run", "deletion_repair/minority_tracks.py", "deletion_repair/minority_results.json"),
    ("deletion_identity_width", ROOT / "deletion_repair_run", "deletion_repair/verify_identities_width.py", "deletion_repair/identity_width_results.json"),
]

def main():
    ledger = {"python": sys.executable, "wall_limit_seconds_per_job": 60,
              "scope": "Unchanged source, original default fixture set, external wall watchdog only; no new native E/B adapter or exhaustive general solver claim", "runs": []}
    for name, workdir, relative, output in JOBS:
        source = workdir / relative
        command = [sys.executable, relative]
        start = time.perf_counter()
        try:
            result = subprocess.run(command, cwd=workdir, text=True, capture_output=True, timeout=60)
            status, code, stdout, stderr = "COMPLETED", result.returncode, result.stdout, result.stderr
        except subprocess.TimeoutExpired as exc:
            status, code = "TIMEOUT", None
            stdout = exc.stdout.decode() if isinstance(exc.stdout, bytes) else exc.stdout or ""
            stderr = exc.stderr.decode() if isinstance(exc.stderr, bytes) else exc.stderr or ""
        elapsed = time.perf_counter() - start
        (ROOT / (name + ".stdout.txt")).write_text(stdout)
        (ROOT / (name + ".stderr.txt")).write_text(stderr)
        row = {"name": name, "command": command, "cwd": str(workdir),
               "status": status, "exit_code": code, "elapsed_seconds": elapsed,
               "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
               "stdout": name + ".stdout.txt", "stderr": name + ".stderr.txt"}
        path = workdir / output
        if status == "COMPLETED" and code == 0:
            row["output"] = str(path.relative_to(ROOT))
            row["output_sha256"] = hashlib.sha256(path.read_bytes()).hexdigest()
        ledger["runs"].append(row)
        (ROOT / "deletion_edge_replay_ledger.json").write_text(json.dumps(ledger, indent=2) + "\n")
        print(json.dumps(row), flush=True)

if __name__ == "__main__":
    main()
