#!/usr/bin/env python3
"""Run the complete self-contained NC01 experiments with Python and Node.js."""
from pathlib import Path
import subprocess
import sys


def main():
    base = Path(__file__).resolve().parent
    commands = [
        ["node", "sources/compile.js", "--audit"],
        ["node", "native_prepare.js"],
        [sys.executable, "verify_nesting.py"],
        [sys.executable, "nesting_experiment/nested_closure.py"],
        [sys.executable, "nesting_experiment/symmetry_ablation.py"],
    ]
    for command in commands:
        print("Running:", " ".join(command), flush=True)
        subprocess.run(command, cwd=base, check=True)
    print("Finished. Raw results are in nesting_experiment/ and native_output/.")


if __name__ == "__main__":
    main()
