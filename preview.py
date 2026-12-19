#!/usr/bin/env python3
"""Serve the packaged static learning world using only the standard library."""

from __future__ import annotations

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import sys
import webbrowser


class PreviewHandler(SimpleHTTPRequestHandler):
    def end_headers(self) -> None:
        # Always see a newly rebuilt world after reloading this development server.
        self.send_header("Cache-Control", "no-cache")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=4321)
    parser.add_argument("--host", default="127.0.0.1", help="Bind address; local only by default")
    parser.add_argument("--open", action="store_true", help="Open the local page in your browser")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("--port must be between 1 and 65535")
    directory = Path(__file__).resolve().parent / "web" / "dist"
    if not (directory / "index.html").is_file():
        print(
            "The static preview is missing. From the repo root, run:\n"
            "  uv run bio-os build\n"
            "  npm --prefix web ci\n"
            "  npm --prefix web run build",
            file=sys.stderr,
        )
        return 1
    handler = partial(PreviewHandler, directory=str(directory))
    try:
        server = ThreadingHTTPServer((args.host, args.port), handler)
    except OSError as exc:
        print(f"Cannot start preview: {exc}\nTry --port 4322 if the port is busy.", file=sys.stderr)
        return 1
    address = f"http://{args.host}:{args.port}"
    print(f"Bio OS is ready at {address}\nPress Ctrl+C to stop.", flush=True)
    if args.open:
        webbrowser.open(address)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nPreview stopped.")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
