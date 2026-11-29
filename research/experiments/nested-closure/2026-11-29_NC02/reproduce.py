#!/usr/bin/env python3
"""Reproduce NC02 with Python 3.10+ and Node.js; no Python packages required."""
from pathlib import Path
import subprocess
import sys


def main():
    base = Path(__file__).resolve().parent
    commands = [
        ["node", "sources/compile.js", "--audit"],
        ["node", "native_prepare.js", "sources", "timeout_nesting/native_replay"],
        [sys.executable, "timeout_nesting/timeout_nested.py", "--native-dir", "timeout_nesting/native_replay",
         "--out", "timeout_nesting/results_reproduced.json"],
        [sys.executable, "timeout_nesting/timeout_nested.py", "--native-dir", "timeout_nesting/native_replay",
         "--inherit-ablation", "--out", "timeout_nesting/inherit_reproduced.json"],
        [sys.executable, "timeout_nesting/audit_timeout.py"],
        [sys.executable, "timeout_nesting/audit_inherit.py"],
    ]
    for command in commands:
        print("Running:", " ".join(command), flush=True)
        subprocess.run(command, cwd=base, check=True)
    print("Finished. Recorded raw/*.json.gz snapshots remain unchanged.")
    print("New results are in timeout_nesting/. Wall-clock paths and timings can vary.")


if __name__ == "__main__":
    main()
