"""Command-line entry point. Use `bio-os --help` for supported workflows."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from pydantic import ValidationError

from bio_os import __version__
from bio_os.compiler import (
    CompilationError,
    available_worlds,
    build_artifacts,
    compile_world,
    find_root,
    schema_artifacts,
    write_artifacts,
)
from bio_os.validation import WorldValidationError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="bio-os", description="Validate and materialize an explicit biological learning world.")
    parser.add_argument("--version", action="version", version=f"bio-os {__version__}")
    parser.add_argument("--root", type=Path, help="Repository directory (defaults to current directory or its parents)")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("worlds", help="List local materialized world packages")
    schema = commands.add_parser("schema", help="Generate JSON Schema and TypeScript declarations")
    schema.add_argument("--check", action="store_true", help="Fail if generated schema artifacts are stale")
    validate = commands.add_parser("validate", help="Load, materialize and validate a world without writing")
    validate.add_argument("--world", default="glp1")
    validate.add_argument("--json", action="store_true", help="Print a machine-readable validation report")
    build = commands.add_parser("build", help="Emit the validated world, schema, declarations and source manifest")
    build.add_argument("--world", default="glp1")
    build.add_argument("--check", action="store_true", help="Fail if generated artifacts are stale, without modifying them")
    args = parser.parse_args(argv)
    try:
        root = args.root.resolve() if args.root else find_root()
        if args.command == "worlds":
            print("\n".join(available_worlds(root)))
            return 0
        if args.command == "schema":
            changed = write_artifacts(schema_artifacts(root), check=args.check)
            if args.check and changed:
                print("Stale generated schema artifacts:\n" + "\n".join(f"- {path.relative_to(root)}" for path in changed), file=sys.stderr)
                return 1
            print(f"Schema and TypeScript declarations {'are current' if args.check else 'generated'}.")
            return 0
        compilation = compile_world(root, args.world)
        if args.command == "validate" and args.json:
            print(json.dumps(compilation.report(), ensure_ascii=False, indent=2))
            return 0
        if args.command == "build":
            changed = write_artifacts(build_artifacts(root, compilation), check=args.check)
            if args.check and changed:
                print("Stale generated artifacts:\n" + "\n".join(f"- {path.relative_to(root)}" for path in changed), file=sys.stderr)
                print("Run bio-os build, then rebuild the web app.", file=sys.stderr)
                return 1
        counts = compilation.report()["counts"]
        action = "Validated" if args.command == "validate" else ("Verified current build for" if args.check else "Built")
        print(f"{action} {compilation.bundle.world.id} · revision {compilation.bundle.world.revision}")
        print(f"{counts['entities']} entities · {counts['claims']} claims · {counts['mechanisms']} mechanisms · {counts['scenarios']} scenarios")
        if compilation.atlas:
            print(f"Atlas · revision {compilation.atlas.revision} · {len(compilation.atlas.investigations)} investigations")
        if args.command == "build" and not args.check:
            print("World bundle: web/public/worlds/" + args.world + ".json")
            print("Frontend source consumes this validated bundle; run npm --prefix web run build to refresh web/dist.")
        return 0
    except (CompilationError, WorldValidationError, ValidationError, OSError) as error:
        print(f"bio-os: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
