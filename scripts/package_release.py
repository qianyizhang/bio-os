#!/usr/bin/env python3
"""Package source and the built preview into a reproducible, portable ZIP."""

from __future__ import annotations

import argparse
import hashlib
import json
import stat
import sys
import zipfile
from pathlib import Path

ROOT_ITEMS = {
    "README.md", "AGENTS.md", "GLOSSARY.md", "LICENSE", ".gitignore", "pyproject.toml", "uv.lock",
    "preview.py", "src", "worlds", "knowledge", "docs", "web", "scripts", "generated", "tests",
}
EXCLUDED_PARTS = {
    "node_modules", ".venv", ".git", "__pycache__", ".astro", ".pytest_cache",
    ".mypy_cache", ".ruff_cache", "releases", "personal", ".DS_Store",
}
REQUIRED = (
    "README.md", "AGENTS.md", "pyproject.toml", "uv.lock", "web/package-lock.json",
    "web/dist/index.html", "web/dist/glp1/index.html", "web/dist/explainers/index.html",
    "web/dist/worlds/glp1.json", "web/public/worlds/glp1.json",
    "web/dist/worlds/atlas.json", "web/public/worlds/atlas.json", "web/dist/films/index.json",
    "web/src/generated/atlas.d.ts", "generated/atlas.schema.json", "tests/test_atlas.py",
    "web/public/anatomy/atlas.bin", "web/public/anatomy/structures.json",
    "web/public/licenses/atlas.txt", "web/public/licenses/workshop-notice.md",
    "web/public/licenses/CC-BY-4.0.txt", "web/public/licenses/TotalSegmentator-v2.0.1-LICENSE.txt",
    "web/src/generated/world.d.ts", "generated/world.schema.json", "generated/build-report.json", "tests/test_world.py",
)


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def included(path: Path, root: Path) -> bool:
    relative = path.relative_to(root)
    if relative.parts[0] not in ROOT_ITEMS or any(part in EXCLUDED_PARTS for part in relative.parts):
        return False
    if relative.parts[:3] == ("web", "dist", "editions"):
        return False  # The starter contains only the atlas film picker.
    name = relative.name
    return not (
        name.startswith((".env", "codex-context", "codex-task", "bio-os-journal"))
        or name.endswith((".pyc", ".pyo", ".log"))
        or any(part.endswith(".egg-info") for part in relative.parts)
        or (name.startswith("bio-os-") and name.endswith(("-question.md", "-question.json", "-exploration.json")))
    )


def write_entry(archive: zipfile.ZipFile, name: str, data: bytes, executable: bool = False) -> None:
    # Stable timestamp and permissions make repeat builds byte-for-byte comparable.
    info = zipfile.ZipInfo(f"bio-os/{name}", date_time=(2026, 11, 5, 0, 0, 0))
    info.create_system = 3
    info.external_attr = (stat.S_IFREG | (0o755 if executable else 0o644)) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    archive.writestr(info, data, compresslevel=9)


def main() -> int:
    root = Path(__file__).resolve().parents[1]
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=root / "releases" / "bio-os-starter.zip")
    args = parser.parse_args()
    missing = [name for name in REQUIRED if not (root / name).is_file()]
    if missing:
        print("Release is incomplete; run setup and scripts/check.py first. Missing:\n  " + "\n  ".join(missing), file=sys.stderr)
        return 1
    report = json.loads((root / "generated/build-report.json").read_text(encoding="utf-8"))
    stale = []
    seed_inputs = report.get("inputs_sha256", {})
    atlas_inputs = report.get("atlas", {}).get("inputs_sha256", {})
    for name, expected in {**seed_inputs, **atlas_inputs}.items():
        path = (root / name).resolve()
        if not path.is_relative_to(root) or not path.is_file() or sha256(path.read_bytes()) != expected:
            stale.append(name)
    if not seed_inputs or not atlas_inputs or stale:
        print("The generated world is stale. Run uv run bio-os build before packaging.\n  " + "\n  ".join(stale), file=sys.stderr)
        return 1
    public = root / "web/public"
    dist = root / "web/dist"
    for source in public.rglob("*"):
        if not source.is_file() or not included(source, root):
            continue
        target = dist / source.relative_to(public)
        if (source.is_symlink() or target.is_symlink() or not target.is_file()
                or target.read_bytes() != source.read_bytes()):
            print(f"Stale or missing {target}. Run npm --prefix web run build.", file=sys.stderr)
            return 1
    world = json.loads((public / "worlds/glp1.json").read_bytes())["world"]
    atlas = json.loads((public / "worlds/atlas.json").read_bytes())
    if (atlas["seed_revision"] != world["revision"] or world["revision"] != report["world_revision"]
            or atlas["revision"] != report["atlas"]["revision"]):
        print("The atlas, seed and source report disagree. Rebuild before packaging.", file=sys.stderr)
        return 1
    films = json.loads((dist / "films/index.json").read_bytes())
    known = {f["id"]: f["file"] for f in atlas["films"]}
    if any(known.get(key) != filename for key, filename in films.items()):
        print("The preview contains an unknown Journey.", file=sys.stderr)
        return 1
    if {file.name for file in (dist / "films").iterdir()} != {"index.json", *films.values()}:
        print("Unexpected files in the preview’s film directory. Rebuild the preview.", file=sys.stderr)
        return 1
    for key, name in known.items():
        source = root / "journeys" / name
        built = dist / "films" / name
        if (Path(name).name != name or source.is_symlink() or built.is_symlink()
                or (key in films) != built.is_file()
                or source.is_file() and (key not in films or source.read_bytes() != built.read_bytes())):
            print(f"Stale or missing Journey {name}. Rebuild the preview.", file=sys.stderr)
            return 1
    payloads: list[tuple[str, bytes, bool]] = []
    for path in sorted(root.rglob("*")):
        if not included(path, root):
            continue
        if path.is_symlink():
            print(f"Refusing to package a symlink: {path.relative_to(root)}", file=sys.stderr)
            return 1
        if path.is_file():
            data = path.read_bytes()
            payloads.append((path.relative_to(root).as_posix(), data, data.startswith(b"#!/")))
    payloads.append(("web/dist/editions/index.json", b"[]", False))
    manifest = {
        "release": "0.1.0",
        "world_id": world["id"],
        "world_revision": world["revision"],
        "atlas_revision": atlas["revision"],
        "films": films,
        "preview": "python3 preview.py",
        "checks": "uv run python scripts/check.py",
        "files": [{"path": name, "sha256": sha256(data), "bytes": len(data)} for name, data, _ in payloads],
    }
    output = args.output.expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(output, "w") as archive:
        for name, data, executable in payloads:
            write_entry(archive, name, data, executable)
        write_entry(archive, "RELEASE_MANIFEST.json", (json.dumps(manifest, indent=2) + "\n").encode())
    digest = sha256(output.read_bytes())
    checksum = output.with_suffix(".zip.sha256")
    checksum.write_text(f"{digest}  {output.name}\n", encoding="utf-8")
    print(f"Created {output}\n{len(payloads) + 1} files; {output.stat().st_size:,} bytes\nWorld revision: {world['revision']}\nSHA-256: {digest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
