#!/usr/bin/env python3
"""Run the release gates, stopping immediately at the first failure."""

from __future__ import annotations

import argparse
import os
from pathlib import Path
import shutil
import subprocess
import sys


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--journeys", action="store_true", help="Also build and check offline films and the GLP-1 rehearsal")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    # A checkout without Git LFS can silently ship pointer text as a mesh or film.
    for pattern in ("web/public/anatomy/*.bin",
                    "journeys/previews/*.mp4", "collections/what-is-life/site/*.mp4"):
        for asset in root.glob(pattern):
            with asset.open("rb") as stream:
                if stream.read(64).startswith(b"version https://git-lfs.github.com/spec/v1"):
                    print(f"Missing asset {asset.name}. Install Git LFS and run git lfs pull.", file=sys.stderr)
                    return 1
    npm = shutil.which("npm")
    if npm is None:
        print("npm is required for the web checks. Install Node.js 24, then run npm --prefix web ci.", file=sys.stderr)
        return 1
    env = os.environ.copy()
    env["PYTHONPATH"] = str(root / "src") + os.pathsep + env.get("PYTHONPATH", "")
    steps = [
        ("Validate knowledge and world wiring", [sys.executable, "-m", "bio_os", "validate"]),
        ("Test model invariants and semantic boundaries", [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-v"]),
        ("Build world, schema, and types", [sys.executable, "-m", "bio_os", "build"]),
        ("Check browser types and components", [npm, "--prefix", "web", "run", "check"]),
        ("Test exploration imports and Codex handoffs", [npm, "--prefix", "web", "test"]),
    ]
    films = [npm, "--prefix", "journeys/source"]
    # The web endpoints embed the films. Never package yesterday's exports.
    if args.journeys:
        steps.append(("Build offline films", [*films, "run", "build"]))
    steps.append(("Build static browser application", [npm, "--prefix", "web", "run", "build"]))
    if args.journeys:
        steps.extend([
            ("Test films in Chrome", [*films, "test"]),
            ("Check the offline GLP-1 rehearsal", [*films, "run", "rehearse"]),
        ])
    for label, command in steps:
        print(f"\n{label}", flush=True)
        result = subprocess.run(command, cwd=root, env=env, check=False)
        if result.returncode:
            print(f"\nStopped: {label} failed.", file=sys.stderr)
            return result.returncode
    print("\nAll release gates passed. Browser interaction checks are described in docs/verification.md.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
