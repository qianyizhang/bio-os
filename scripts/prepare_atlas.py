"""Refresh the checked-in teaching geometry. No downloads or runtime dependencies.

Run from a full checkout with the matching med-assets sibling. The atlas itself,
the release, the compiler and browser tests only need the prepared files.
"""

from __future__ import annotations

import argparse
import base64
import json
import math
import struct
from hashlib import sha256
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILMS = ROOT / "journeys/source"
WORKSHOP = ROOT.parent / "med-assets/body/anatomy-workshop-r1"
RAW = WORKSHOP / "body-3d-source/tb3/presentation/task-explorer/anatomy"
PUBLIC = ROOT / "web/public"
ORGANS = {
    "lung_lower_lobe_left": "b22148bc98b0524a76a3d60bccdd9702dd94dc0223fb5276ba15d47ae6c8f6ad",
    "lung_lower_lobe_right": "1d23017adc49bf2bd610f3b675be99732f968382db921ccf6adb2fdcffe129bb",
    "lung_middle_lobe_right": "c5f89cefa2c5894108b84bf933afbd419399f89a7ca786bfb6495e2dba01b819",
    "lung_upper_lobe_left": "ec02009248f99a7bfcdb91bf856eb05ae526643018e2d1e05d3fc5383039a0fe",
    "lung_upper_lobe_right": "e3ca11acda193927cc1ec9e9fe096aa724811aa05f2f775aaf18ff26aee0ab29",
    "kidney_left": "1a0bddce61e60bd2c815c589aea5781a012bf55c88aa45bc411e62d584bf1ec4",
    "kidney_right": "23e94ee74c95779079162fe7c9cfe5b767cecf4ab764e87fbe3a2ff52d76a9ba",
    "heart": "545f45eb67d47965c6e86aa6bd9442069e603a600adaf278db2b90c11cc5f61d",
    "trachea": "b4b938c153da2192f0526c815f00f65306f1322151ea82cc03a4600da7963416",
}


def checked(path: Path, fingerprint: str) -> bytes:
    data = path.read_bytes()
    if sha256(data).hexdigest() != fingerprint:
        raise ValueError(f"Review changed teaching asset before re-packing {path}")
    return data


def selected_meshes(path: Path, names: tuple[str, ...], fingerprint: str):
    """Pin just the meshes used here. Other film props can change independently."""
    source = json.loads(path.read_bytes())
    meshes = {name: source[name] for name in names}
    payload = json.dumps(meshes, sort_keys=True, separators=(",", ":")).encode()
    if sha256(payload).hexdigest() != fingerprint:
        raise ValueError(f"Review changed teaching meshes before re-packing {path}")
    return meshes


def exterior(data: bytes, offset: tuple[int, int, int]):
    """Read the pinned exterior scene in its source frame, ignoring materials."""
    (length,) = struct.unpack_from("<I", data, 12)
    doc = json.loads(data[20 : 20 + length])

    def read(index, kind, dtype):
        accessor = doc["accessors"][index]
        view = doc["bufferViews"][accessor["bufferView"]]
        stride = struct.calcsize(dtype)
        if accessor["componentType"] != kind or view.get("byteStride", stride) != stride:
            raise ValueError("Unexpected teaching mesh format")
        p = 28 + length + view.get("byteOffset", 0) + accessor.get("byteOffset", 0)
        return struct.iter_unpack(dtype, data[p : p + stride * accessor["count"]])

    def walk(index, parent):
        node = doc["nodes"][index]
        if node.keys() & {"rotation", "matrix", "scale"}:
            raise ValueError("Check exterior display transforms")
        position = tuple(a + b for a, b in zip(parent, node.get("translation", [0, 0, 0]), strict=True))
        if "mesh" in node:
            yield node["mesh"], position
        for child in node.get("children", []):
            yield from walk(child, position)

    (root,) = doc["scenes"][doc.get("scene", 0)]["nodes"]
    for key, (x, y, z) in walk(root, (0, 0, 0)):
        (part,) = doc["meshes"][key]["primitives"]
        vertices = read(part["attributes"]["POSITION"], 5126, "<3f")
        dx, dy, dz = offset
        points = [((a + x) * 1000 + dx, (b + y) * 1000 + dy, (c + z) * 1000 + dz) for a, b, c in vertices]
        kind = doc["accessors"][part["indices"]]["componentType"]
        indices = [i for (i,) in read(part["indices"], kind, {5123: "<H", 5125: "<I"}[kind])]
        yield key, points, indices


def rounded_surface(points, indices):
    """One Loop subdivision for coarse teaching surfaces. Preserve open boundaries."""
    neighbors = [set() for _ in points]
    opposites = {}
    stream = iter(indices)
    faces = list(zip(stream, stream, stream, strict=True))
    for a, b, c in faces:
        for u, v, w in ((a, b, c), (b, c, a), (c, a, b)):
            neighbors[u].add(v)
            neighbors[v].add(u)
            opposites.setdefault((min(u, v), max(u, v)), []).append(w)
    fixed = {i for edge, across in opposites.items() if len(across) != 2 for i in edge}
    vertices = list(points)
    for i, ring in enumerate(neighbors):
        if i in fixed or len(ring) < 3:
            continue
        weight = 3 / 16 if len(ring) == 3 else 3 / (8 * len(ring))
        vertices[i] = tuple(
            x + weight * sum(points[j][k] - x for j in ring) for k, x in enumerate(points[i])
        )
    mid = {}
    for (a, b), across in opposites.items():
        mid[a, b] = mid[b, a] = len(vertices)
        if len(across) == 2:
            c, d = across
            axes = zip(points[a], points[b], points[c], points[d], strict=True)
            vertices.append(tuple((3 * (u + v) + w + z) / 8 for u, v, w, z in axes))
        else:
            vertices.append(tuple((u + v) / 2 for u, v in zip(points[a], points[b], strict=True)))
    refined = []
    for a, b, c in faces:
        u, v, w = mid[a, b], mid[b, c], mid[c, a]
        refined.extend((a, u, w, u, b, v, w, v, c, u, v, w))
    return vertices, refined


def anatomy() -> bytes:
    """Named local surfaces. Same source frame for all s1233 organs.

    Anterior view: X to subject left, Y superior, Z anterior. The skeleton,
    skin, brain and marrow serve as display context, never measurements.
    """
    overview = selected_meshes(
        FILMS / "assets/overview.json", ("spine", "ribs", "pelvis", "shoulders", "femur", "marrow"),
        "ceab1d6f48e13c4165d248228acadd5a982f20238c8ba917cb186a596ddbad1e",
    )
    abdomen = json.loads(
        checked(
            FILMS / "assets/prepared/abdomen.json",
            "9fb7a8b24a2697f06a532311764690daa2612b465b4dd2e5e11049a89eebebd2",
        )
    )
    packed = bytearray(b"BIO1")

    def append(name, points, indices):
        if len(points) >= 65536 or len(indices) % 3 or max(indices) >= len(points) or min(indices) < 0:
            raise ValueError(f"Invalid mesh {name}")
        packed.extend(struct.pack("<24sII", name.encode("ascii"), len(points), len(indices)))
        for point in points:
            packed.extend(struct.pack("<hhh", *(round(p * 32) for p in point)))
        packed.extend(struct.pack(f"<{len(indices)}H", *indices))

    for name in (*overview, *abdomen):
        raw, faces = (abdomen if name in abdomen else overview)[name]
        divisor = 100 if name in abdomen else 32
        vertices = [tuple(t / divisor for t in xyz) for xyz in struct.iter_unpack("<hhh", base64.b64decode(raw))]
        indices = [i for (i,) in struct.iter_unpack("<H", base64.b64decode(faces))]
        if name in abdomen or name == "marrow":
            append(name, *rounded_surface(vertices, indices))
        else:
            append(name, vertices, indices)
    for name, fingerprint in ORGANS.items():
        mesh = json.loads(checked(RAW / f"{name}.json", fingerprint))
        if mesh["source_case"] != "s1233":
            raise ValueError("Check the shared coordinate frame")
        vertices = [(-r, s - 335, a - 175) for r, a, s in mesh["vertices"]]
        # X reflection reverses winding. Restore outward normals for lighting.
        append(name, *rounded_surface(vertices, [i for face in mesh["faces"] for i in reversed(face)]))

    # Both BodyParts3D exports use the same source frame, including the brain
    # assembly's parent translation. Use the same display offset for both.
    models = ROOT.parent / "med-assets/models"
    offset = (0, -1050, -96)
    brain = checked(
        models / "brain/exports/teaching-economy-r02/brain-source-frame.glb",
        "fbd8034279b9119ffb8e7ee5e99208c06c5851d18be753283e8a871a6f1aec3a",
    )
    # Batch the 49 parts without welding across anatomical boundaries.
    vertices, faces = [], []
    chunk = 0
    for _, points, indices in exterior(brain, offset):
        if len(vertices) + len(points) >= 65536:
            append(f"brain{chunk}", vertices, faces)
            vertices, faces = [], []
            chunk += 1
        faces.extend(i + len(vertices) for i in indices)
        vertices.extend(points)
    append(f"brain{chunk}", vertices, faces)

    envelope = checked(
        models / "skin/exports/teaching-economy-r01/skin_source_frame.glb",
        "e89de0c33f094e76ba909ba1d5a46a46cf994c0850c080abbf4be43993600b9d",
    )
    ((_, points, indices),) = exterior(envelope, offset)
    selected = [
        vertex
        for i in range(0, len(indices), 3)
        if all(points[j][1] >= -480 for j in indices[i : i + 3])
        for vertex in indices[i : i + 3]
    ]
    remap = {v: i for i, v in enumerate(sorted(set(selected)))}
    append("skin", [points[v] for v in remap], [remap[v] for v in selected])
    return bytes(packed)


def sub(a, b):
    return [x - y for x, y in zip(a, b, strict=True)]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def unit(v):
    return [x / math.sqrt(dot(v, v)) for x in v]


def structures() -> bytes:
    """Alpha-carbon traces and a contact-plane projection, in angstroms.

    Use the 2DN1 biological assembly transform in REMARK 350. Plane chosen
    through Fe and both O atoms preserves Fe–O length in this projection.
    All other projected distances can be foreshortened.
    """
    pdb = checked(ROOT.parent / "med-assets/models/molecular/source/2DN1.pdb", "4251fa525fb3378c87094495d39e449fb2368aad40d94c3ee8f2e61c130e44e1")
    atoms = {}
    for line in pdb.decode().splitlines():
        if line.startswith(("ATOM  ", "HETATM")) and line[16] in " A":
            key = (line[21], int(line[22:26]), line[12:16].strip())
            atoms[key] = [float(line[i : i + 8]) for i in (30, 38, 46)]
    for (chain, n, name), (x, y, z) in list(atoms.items()):
        atoms[("C" if chain == "A" else "D", n, name)] = [y, x, -z]
    carbons = [p for (_, _, name), p in atoms.items() if name == "CA"]
    center = [sum(axis) / len(carbons) for axis in zip(*carbons, strict=True)]

    def centered(point):
        return [round(x, 2) for x in sub(point, center)]

    traces = [
        [centered(p) for (chain, _, name), p in atoms.items() if chain == ch and name == "CA"] for ch in "ABCD"
    ]
    metals = [centered(p) for (_, _, name), p in atoms.items() if name == "FE"]
    # REMARK 465 lists Val1 as unresolved in both chains.
    if list(map(len, traces)) != [140, 145, 140, 145] or len(metals) != 4:
        raise ValueError("Review hemoglobin assembly")
    fe = atoms["B", 147, "FE"]
    near, far = sorted(
        [p for (ch, n, _), p in atoms.items() if ch == "B" and n == 148], key=lambda p: math.dist(p, fe)
    )
    y_axis, v = unit(sub(fe, near)), sub(far, fe)
    x_axis = unit(sub(v, [u * dot(y_axis, v) for u in y_axis]))
    pocket = [
        (n, name, p)
        for (ch, n, name), p in atoms.items()
        if ch == "B" and (n in (147, 148) or (n in (63, 92) and name not in ("C", "CA", "N", "O")))
    ]
    projected = [
        [name, n, *(round(dot(axis, sub(p, fe)), 3) for axis in [x_axis, y_axis])] for n, name, p in pocket
    ]
    # Within-residue drawing strokes only. Never infer a bond across residues.
    strokes = [
        [j, i]
        for i, (n, name, p) in enumerate(pocket)
        for j, (m, other, q) in enumerate(pocket[:i])
        if n == m and math.dist(p, q) < (2.11 if "FE" in (name, other) else 1.85)
    ]
    model = selected_meshes(
        FILMS / "assets/prepared/models.json", ("large", "small"),
        "30aae3f1f3a18f1021bf88a0af2855ca3db9095672a9bc19d6ebe2501d0f48e7",
    )
    clouds = []
    for key in ("large", "small"):
        # 6QZP teaching surface. Project in nm with a depth buffer for shading.
        front = {}
        for a, b, c in struct.iter_unpack("<hhh", base64.b64decode(model[key][0])):
            x, y, z = a / 1000, -b / 1000, c / 1000
            pixel = round(x * 1.5), round(y * 1.5)
            if pixel not in front or front[pixel][2] < z:
                front[pixel] = (x, y, z)
        clouds.append([[round(x, 2) for x in p] for p in sorted(front.values(), key=lambda p: p[2])])
    geometry = {
        "traces": traces,
        "metals": metals,
        "oxygen": [centered(near), centered(far)],
        "contact": projected,
        "strokes": strokes,
        "distance": round(math.dist(fe, near), 2),
        "subunits": clouds,
    }
    return json.dumps(geometry, separators=(",", ":"), allow_nan=False).encode()


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Compare without writing")
    args = parser.parse_args()
    exports = {
        "anatomy/atlas.bin": anatomy(),
        "anatomy/structures.json": structures(),
        "licenses/workshop-notice.md": (WORKSHOP / "docs/licenses/NOTICE.md").read_bytes(),
    }
    for name, data in exports.items():
        file = PUBLIC / name
        if args.check:
            if not file.is_file() or file.read_bytes() != data:
                raise SystemExit(f"Stale atlas asset {name}")
        else:
            file.write_bytes(data)
        print(name, len(data), "bytes")


if __name__ == "__main__":
    main()
