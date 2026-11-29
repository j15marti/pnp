#!/usr/bin/env python3
"""Reproduce NC03 from its complete bundle without overwriting recorded evidence."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time


ROOT = Path(__file__).resolve().parent


def verify_manifest() -> int:
    checked = 0
    for line in (ROOT / "SHA256SUMS").read_text().splitlines():
        expected, relative = line.split("  ", 1)
        path = ROOT / relative
        actual = hashlib.sha256(path.read_bytes()).hexdigest()
        if actual != expected:
            raise SystemExit(f"Integrity failure: {relative}")
        checked += 1
    return checked


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "reproduction_NC03")
    parser.add_argument("--verify-only", action="store_true")
    parser.add_argument("--skip-native", action="store_true",
                        help="Use the recorded exact native CNFs instead of replaying Node intake.")
    parser.add_argument("--skip-historical", action="store_true")
    parser.add_argument("--cubic", action="store_true",
                        help="Also replay the original cubic graph audit; requires networkx==3.4.2.")
    args = parser.parse_args()
    count = verify_manifest()
    print(f"Verified {count} files.", flush=True)
    if args.verify_only:
        return
    out = args.output.resolve()
    if out.exists() and any(out.iterdir()):
        raise SystemExit("Output directory is not empty; choose a new --output directory.")
    out.mkdir(parents=True, exist_ok=True)
    ledger = {"integrity_files": count, "python": sys.version,
              "notes": ["Measured times vary with the machine and concurrent load.",
                        "Wall-slice runs can change schedules and selected work.",
                        "Selected operations are not full bit-operation or memory-communication counts."],
              "jobs": []}

    def run(name: str, command: list[str], cwd: Path = ROOT,
            timeout: float = 180) -> None:
        started = time.perf_counter()
        try:
            result = subprocess.run(command, cwd=cwd, capture_output=True, text=True,
                                    timeout=timeout, check=False)
            stdout_text, stderr_text = result.stdout, result.stderr
            returncode, status = result.returncode, "COMPLETED"
        except subprocess.TimeoutExpired as error:
            def decode(value):
                return value.decode(errors="replace") if isinstance(value, bytes) else (value or "")
            stdout_text, stderr_text = decode(error.stdout), decode(error.stderr)
            returncode, status = None, "WATCHDOG_TIMEOUT"
        stdout = out / f"{name}.stdout.txt"
        stderr = out / f"{name}.stderr.txt"
        stdout.write_text(stdout_text)
        stderr.write_text(stderr_text)
        ledger["jobs"].append({"name": name, "command": command,
                               "cwd": str(cwd), "exit_code": returncode, "status": status,
                               "watchdog_seconds": timeout,
                               "elapsed_seconds": time.perf_counter() - started,
                               "stdout": stdout.name, "stderr": stderr.name})
        (out / "replay_ledger.json").write_text(json.dumps(ledger, indent=2) + "\n")
        print(f"{name}: {status}, exit {returncode}", flush=True)
        if returncode != 0:
            raise SystemExit(f"{name} failed; see {stderr}")

    node = shutil.which("node")
    if not node and (not args.skip_native or not args.skip_historical):
        raise SystemExit("Node.js is required for native intake and the AB01/AB03 historical audits.")
    native = ROOT / "closure_between_runs" / "native_replay"
    if not args.skip_native:
        native = out / "native_replay"
        run("native_intake", [node, str(ROOT / "native_prepare.js"),
                              str(ROOT / "sources"), str(native)])
    run("primary_grid", [sys.executable, str(ROOT / "closure_between_runs" / "common_closure.py"),
                         "--native-dir", str(native), "--out", str(out / "results.json")])

    # The original audit writes alongside its source. Use a separate workspace
    # with exactly the same relative imports so recorded audit bytes stay intact.
    audit_root = out / "audit_workspace"
    for directory, names in {
        "closure_between_runs": ("common_closure.py", "audit_common.py", "audit_oracle.py", "audit_mathematics.py"),
        "timeout_nesting": ("timeout_nested.py",),
        "nesting_experiment": ("nested_closure.py", "symmetry_ablation.py"),
    }.items():
        target = audit_root / directory
        target.mkdir(parents=True, exist_ok=True)
        for name in names:
            shutil.copyfile(ROOT / directory / name, target / name)
    run("independent_oracle", [sys.executable, str(audit_root / "closure_between_runs" / "audit_common.py")])
    run("algebra_controls", [sys.executable, str(audit_root / "closure_between_runs" / "audit_mathematics.py")])

    if not args.skip_historical:
        run("AB01", [node, str(ROOT / "nc03_sources" / "AB01_audit.js")])
        run("AB03", [node, str(ROOT / "nc03_sources" / "AB03_audit.js")])
        run("clause_tables", [sys.executable,
                              str(ROOT / "closure_between_runs" / "prior_replay" / "replay_clause_tables.py"),
                              "--sources", str(ROOT / "nc03_sources"),
                              "--output", str(out / "clause_tables")])
        recovered = out / "deletion_repair"
        shutil.copytree(ROOT / "nc03_sources" / "deletion_repair_archive", recovered)
        for stem in ("audit_deletions", "minority_tracks", "verify_identities_width"):
            run(stem, [sys.executable, str(recovered / "deletion_repair" / (stem + ".py"))],
                cwd=recovered, timeout=60)
    if args.cubic:
        try:
            import networkx
        except ImportError as error:
            raise SystemExit("The optional original cubic audit requires networkx==3.4.2.") from error
        if networkx.__version__ != "3.4.2":
            raise SystemExit(f"The recorded cubic dependency is networkx==3.4.2; found {networkx.__version__}.")
        ledger["networkx_version"] = networkx.__version__
        cubic_dir = out / "cubic_edge"
        cubic_dir.mkdir()
        source = cubic_dir / "cubic_edge_puncture_audit.py"
        shutil.copyfile(ROOT / "nc03_sources" / source.name, source)
        run("cubic_edge", [sys.executable, str(source)], cwd=cubic_dir, timeout=60)
    (out / "replay_ledger.json").write_text(json.dumps(ledger, indent=2) + "\n")
    print(f"Reproduction saved to {out}")


if __name__ == "__main__":
    main()
