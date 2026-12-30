"""Tabulate the oxygen reference for the red cell lesson."""

import itertools
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main():
    # Severinghaus 1979, equation 1. Standard adult whole blood, mmHg to percent.
    curve = [
        round(100 * (p**3 + 150 * p) / (p**3 + 150 * p + 23400), 2) for p in range(121)
    ]
    assert curve[0] == 0 and 74 < curve[40] < 76 and 97 < curve[100] < 99
    assert all(a < b for a, b in itertools.pairwise(curve))
    (HERE / "atlas.json").write_text(
        json.dumps(
            {"curve": curve},
            separators=(",", ":"),
        )
    )


if __name__ == "__main__":
    main()
