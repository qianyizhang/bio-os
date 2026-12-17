"""Rebuild compact anatomy, binding-site coordinates and the standard oxygen reference."""

import base64
import hashlib
import itertools
import json
import struct
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ORIGINAL = HERE.parents[3] / "med-assets/models"
DEPOSITS = {
    "lung_pair": (
        "teaching-economy-r01",
        "5c56e323c09547b7d3333f2ff222cb165d322e9cac48aa0200733132129abf78",
    ),
    "kidney_left": (
        "teaching-economy-r01",
        "e000c2b4408caf1bbbbf2a5649c5e0e3ceaf94b3c2bf794da3a2f30587bb3778",
    ),
    "kidney_right": (
        "teaching-economy-r01",
        "fdddbde55104ab9af2b5ebafea7e52692dad7f94aad85d93a2237cbdd371e3eb",
    ),
    "spleen": (
        "hra-female-v1.10-r03",
        "4e2637cf6c844aef85ab77c2c1049d4e7647348a13c34d784795b98825f7c8c7",
    ),
    "liver": (
        "teaching-economy-r02",
        "5978654a1e5b8ac608735dde82434e3fe67c1e1883930c4fa1b60d53fe85dd7d",
    ),
}


def organ(key, version, digest):
    source = next((ORIGINAL / key / "exports" / version).glob("*.glb"))
    blob = source.read_bytes()
    if hashlib.sha256(blob).hexdigest() != digest:
        raise ValueError("Review source revision for " + key)
    length = struct.unpack_from("<I", blob, 12)[0]
    gltf = json.loads(blob[20 : 20 + length])

    def values(i):
        a = gltf["accessors"][i]
        view = gltf["bufferViews"][a["bufferView"]]
        offset = 28 + length + view.get("byteOffset", 0) + a.get("byteOffset", 0)
        dtype = np.dtype({5126: "<f4", 5123: "<u2", 5125: "<u4"}[a["componentType"]])
        width = 3 if a["type"] == "VEC3" else 1
        return np.ndarray(
            (a["count"], width),
            dtype,
            blob,
            offset,
            (view.get("byteStride", width * dtype.itemsize), dtype.itemsize),
        )

    xyz = []
    faces = []
    offset = 0
    for mesh in gltf["meshes"]:
        for p in mesh["primitives"]:
            x = values(p["attributes"]["POSITION"])
            xyz.append(x)
            faces.append(values(p["indices"]).flatten().astype(int) + offset)
            offset += len(x)
    x = np.vstack(xyz)
    idx = np.concatenate(faces)
    assert offset < 65536 and idx.max() < offset
    print(key, np.ptp(x, 0), offset)
    x = (x - (x.max(0) + x.min(0)) / 2) / np.ptp(x, 0).max()
    return [
        base64.b64encode(a.tobytes()).decode()
        for a in (np.rint(x * 30000).astype("<i2"), idx.astype("<u2"))
    ]


def oxygenated():
    # 2DN1 biological assembly 1, REMARK 350. Match the existing deoxy chains by least squares.
    deposit = (HERE / "2DN1.pdb").read_bytes()
    if (
        hashlib.sha256(deposit).hexdigest()
        != "4251fa525fb3378c87094495d39e449fb2368aad40d94c3ee8f2e61c130e44e1"
    ):
        raise ValueError("Review 2DN1 assembly and atom correspondence")
    lines = deposit.decode("ascii").splitlines()
    base = json.loads((HERE.parent / "dna/models.json").read_text())
    pairs = {}
    for name, src in zip("ABCD", "ABAB"):

        def positions(residue, atom=None, src=src, name=name):
            points = []
            for line in lines:
                if (
                    not line.startswith(("ATOM  ", "HETATM"))
                    or line[21] != src
                    or line[16] not in (" ", "A")
                ):
                    continue
                if (
                    residue
                    and line[17:20] != residue
                    or atom
                    and line[12:16].strip() != atom
                ):
                    continue
                x, y, z = [float(line[i : i + 8]) for i in (30, 38, 46)]
                points.append([x, y, z] if name in "AB" else [y, x, -z])
            return np.array(points)

        pairs[name] = [positions(None, "CA"), positions("HEM"), positions("OXY")]
    # The second symmetry mate can have a different chain naming order in another deposition.
    x = np.vstack([p[0] for p in pairs.values()])
    y = np.vstack([base[k][0][1:] for k in "ABCD"])
    assert len(x) == len(y) == 570
    u, _, vh = np.linalg.svd((x - x.mean(0)).T @ (y - y.mean(0)))
    r = u @ np.diag([1, 1, np.linalg.det(u @ vh)]) @ vh

    def align(p):
        return (p - x.mean(0)) @ r + y.mean(0)

    rms = np.sqrt(np.mean(np.sum((align(x) - y) ** 2, axis=1)))
    print("Paired backbone RMS in angstroms", rms)
    assert rms < 4
    for k, (ca, h, o) in pairs.items():
        assert len(o) == 2 and len(h) == 43
        assert 1.6 < np.linalg.norm(h[-1] - o[0]) < 2.1
        pairs[k] = [np.round(align(v), 3).tolist() for v in [ca, h, o]]
    return pairs


def main():
    organs = {k: organ(k, *v) for k, v in DEPOSITS.items()}
    # Severinghaus 1979, equation 1. Standard adult whole blood, mmHg to percent.
    curve = [
        round(100 * (p**3 + 150 * p) / (p**3 + 150 * p + 23400), 2) for p in range(121)
    ]
    assert curve[0] == 0 and 74 < curve[40] < 76 and 97 < curve[100] < 99
    assert all(a < b for a, b in itertools.pairwise(curve))
    (HERE / "atlas.json").write_text(
        json.dumps(
            {"organs": organs, "oxy": oxygenated(), "curve": curve},
            separators=(",", ":"),
        )
    )


if __name__ == "__main__":
    main()
