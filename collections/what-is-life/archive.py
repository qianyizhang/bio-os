"""Write a portable site ZIP from the build's explicit list of viewing files."""

from __future__ import annotations

import argparse
import hashlib
import io
import stat
import zipfile
from pathlib import Path


def package(names: list[str], *, local: bool) -> Path:
    home = Path(__file__).resolve().parent
    personal = home.parents[1] / "personal" / "what-is-life"
    site = (personal if local else home) / "site"
    output = personal if local else home.parents[1] / "releases"
    folder = "what-is-life-private" if local else "what-is-life"
    data = io.BytesIO()
    with zipfile.ZipFile(data, "w") as bundle:
        for name in sorted(names):
            source = site / name
            if (
                source.name != name
                or (source.suffix not in {".webp", ".html"} and name != "preview.mp4")
                or source.is_symlink()
                or not source.is_file()
            ):
                raise ValueError(f"Expected a regular viewing file in {site}: {name}")
            info = zipfile.ZipInfo(f"{folder}/{name}", date_time=(2026, 12, 20, 0, 0, 0))
            info.create_system = 3
            info.external_attr = (stat.S_IFREG | 0o644) << 16
            bundle.writestr(info, source.read_bytes(), compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
    output.mkdir(exist_ok=True)
    path = output / f"{folder}.zip"
    path.write_bytes(data.getvalue())
    digest = hashlib.sha256(data.getvalue()).hexdigest()
    path.with_suffix(".zip.sha256").write_text(f"{digest}  {path.name}\n", encoding="utf-8")
    return path


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--local", action="store_true")
    parser.add_argument("files", nargs="+")
    options = parser.parse_args()
    print(package(options.files, local=options.local))
