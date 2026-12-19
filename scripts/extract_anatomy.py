"""Extract only the three pinned static teaching exteriors from sibling med-assets."""

import hashlib
import json
from pathlib import Path
import struct

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    "gut": ("small-intestine/exports/teaching-economy-r01/small-intestine.glb", "b5bb67aae18a3fa305cbf29f7d1464cdfdc9d9d22b8dbb6de6c48efb03f0b190"),
    "pancreas": ("pancreas/exports/gross-locator-r05/gross-locator.glb", "ac79b7138619462dbeaf28dda592aa93fc770d53d49eecbc125074594971667b"),
    "stomach": ("stomach/exports/teaching-economy-r02/stomach.glb", "1afedcb4412b0833e07eded5276913250b37d82bbffda578d2e18110021d2452"),
}


def extract(blob: bytes) -> bytes:
    # Each pinned first mesh has identity transform, one primitive, packed arrays.
    size = struct.unpack_from("<I", blob, 12)[0]
    doc = json.loads(blob[20:20 + size])
    primitive = doc["meshes"][0]["primitives"][0]

    def stream(index: int, kind: int, stride: int) -> bytes:
        accessor = doc["accessors"][index]
        view = doc["bufferViews"][accessor["bufferView"]]
        if accessor["componentType"] != kind or view.get("byteStride", stride) != stride:
            raise ValueError("Unexpected mesh format")
        start = 28 + size + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        return blob[start:start + stride * accessor["count"]]

    attrs = primitive["attributes"]
    vertices = list(struct.iter_unpack("<3f", stream(attrs["POSITION"], 5126, 12)))
    center = [(max(axis) + min(axis)) / 2 for axis in zip(*vertices)]
    radius = max(sum((v - c) ** 2 for v, c in zip(p, center)) for p in vertices) ** 0.5
    # Little-endian vertex count, normalized xyz + normal (six float32), triangle indices.
    out = bytearray(struct.pack("<I", len(vertices)))
    normals = struct.iter_unpack("<3f", stream(attrs["NORMAL"], 5126, 12))
    for point, normal in zip(vertices, normals, strict=True):
        out.extend(struct.pack("<6f", *((v - c) / radius for v, c in zip(point, center)), *normal))
    out.extend(stream(primitive["indices"], 5123, 2))
    return bytes(out)


if __name__ == "__main__":
    destination = ROOT / "web/public/anatomy"
    destination.mkdir(exist_ok=True)
    for name, (path, digest) in SOURCES.items():
        source = (ROOT.parent / "med-assets/models" / path).read_bytes()
        if hashlib.sha256(source).hexdigest() != digest:
            raise ValueError(f"Review new source before replacing {name}")
        (destination / f"{name}.bin").write_bytes(extract(source))
