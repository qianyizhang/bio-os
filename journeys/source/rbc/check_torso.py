"""Check the packed display geometry for transverse crossings after a new fit."""

import base64
import json
from itertools import combinations, product
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

HERE = Path(__file__).resolve().parent


def unpack(pair):
    vertices, indices = (base64.b64decode(s, validate=True) for s in pair)
    points = np.frombuffer(vertices, "<i2").reshape(-1, 3) / 32
    return points[np.frombuffer(indices, "<u2").reshape(-1, 3)]


def dot(a, b):
    return np.einsum("ij,ij->i", a, b)


def pierces(edges, triangles):
    # Segment form of Möller–Trumbore. Ignore tangent and coplanar contact.
    e1 = triangles[:, 1] - triangles[:, 0]
    e2 = triangles[:, 2] - triangles[:, 0]
    for k in range(3):
        start = edges[:, k]
        direction = edges[:, k - 1] - start
        p = np.cross(direction, e2)
        det = dot(p, e1)
        det[np.abs(det) < 1e-8] = np.nan
        delta = start - triangles[:, 0]
        q = np.cross(delta, e1)
        u = dot(delta, p) / det
        v = dot(direction, q) / det
        distance = dot(e2, q) / det
        if ((u > 0) & (v > 0) & (u + v < 1) & (distance > 0) & (distance < 1)).any():
            return True
    return False


def crosses(a, b):
    # Reject distant triangle pairs using bounding spheres in the packed frame.
    ca, cb = a.mean(1), b.mean(1)
    ra = np.linalg.norm(a - ca[:, None], axis=2).max(1)
    rb = np.linalg.norm(b - cb[:, None], axis=2).max(1)
    nearby = cKDTree(cb).query_ball_point(ca, ra + rb.max())
    j = np.array([face for bucket in nearby for face in bucket], dtype=int)
    i = np.repeat(np.arange(len(ca)), list(map(len, nearby)))
    possible = np.linalg.norm(ca[i] - cb[j], axis=1) < ra[i] + rb[j]
    x, y = a[i[possible]], b[j[possible]]
    return pierces(x, y) or pierces(y, x)


def main():
    packed = json.loads((HERE / "torso.json").read_text())
    body = {name: unpack(pair) for name, pair in packed.items()}
    frame = {"skin", "ribs", "pelvis", "spine", "shoulders", "femur"}
    organs = body.keys() - frame - {"struts", "marrow", "cortex"}
    for a, b in [*product(organs, frame), *combinations(sorted(organs), 2)]:
        # The aortic root intentionally meets the heart shell.
        expected = {a, b} == {"aorta", "heart"}
        if crosses(body[a], body[b]) != expected:
            raise ValueError(f"Review display contact between {a} and {b}")
    print("Checked organ surfaces against the body frame and each other.")


if __name__ == "__main__":
    main()
