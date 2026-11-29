#!/usr/bin/env python3
"""Replay the recovered, unmodified clause-table scripts with explicit limits."""
from __future__ import annotations

import argparse
import csv
import hashlib
import io
import json
from pathlib import Path
import subprocess
import sys
import time


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--sources", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    specifications = [
        ("xor_sat_experiment.py", ["--max-n", "10", "--seed", "17"]),
        ("xor_comparison.py", ["--sizes", "10", "14", "18", "22", "30", "40",
                               "--seconds", "3", "--max-explicit", str(1 << 18),
                               "--seed", "42"]),
    ]
    ledger = []
    for filename, flags in specifications:
        source = (args.sources / filename).resolve()
        command = [sys.executable, str(source), *flags]
        start = time.perf_counter()
        process = subprocess.run(command, capture_output=True, text=True,
                                 timeout=90, check=False)
        duration = time.perf_counter() - start
        stem = Path(filename).stem
        (args.output / f"{stem}_stdout.csv").write_text(process.stdout)
        (args.output / f"{stem}_stderr.txt").write_text(process.stderr)
        records = list(csv.DictReader(io.StringIO(process.stdout)))
        item = {
            "source": filename,
            "source_sha256": hashlib.sha256(source.read_bytes()).hexdigest(),
            "argv": command,
            "hard_timeout_seconds": 90,
            "returncode": process.returncode,
            "elapsed_seconds": duration,
            "records": records,
            "caveat": "Wall seconds and script-specific states are diagnostic, not a bit-operation or CM ledger.",
        }
        ledger.append(item)
        (args.output / "clause_table_replay.json").write_text(json.dumps(ledger, indent=2) + "\n")
        print(json.dumps({"source": filename, "returncode": process.returncode,
                          "elapsed_seconds": duration, "records": len(records)}), flush=True)
        if process.returncode:
            raise SystemExit(f"Replay failed: {filename}")


if __name__ == "__main__":
    main()
