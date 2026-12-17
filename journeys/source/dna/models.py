"""Rebuild the portable molecular meshes from the four local PDB deposits."""

import base64
import json

import gemmi as g
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes


def read(name):
    return g.read_structure(name + ".cif.gz")[0]


def pos(a):
    return np.array(list(a.pos))


def atoms(c):
    return np.array(
        [
            pos(a)
            for r in c
            for a in r
            if r.name != "HOH" and a.element.name not in ["MG", "ZN", "MN"]
        ]
    )


def norm(x):
    return x / np.linalg.norm(x)


def axes(y, x):
    y = norm(y)
    z = norm(np.cross(x, y))
    return np.stack([np.cross(y, z), y, z]).T


def pack(a):
    return base64.b64encode(a.tobytes()).decode()


data = {}


def surface(key, xyz, step, sig, level):
    lo = xyz.min(0) - 7 * sig
    grid = np.zeros(np.ceil((xyz.max(0) - lo + 7 * sig) / step).astype(int), np.float32)
    np.add.at(grid, tuple(np.round((xyz - lo) / step).astype(int).T), 1 / step**3)
    d = gaussian_filter(grid, sig / step)
    v, f, n, _ = marching_cubes(d, level)
    occl = map_coordinates(
        gaussian_filter(d, 3 * sig / step), (v + n * sig / step * 2).T, order=1
    )
    pts = v * step + lo
    print(
        key,
        len(v),
        np.round(np.ptp(pts, 0), 2),
        np.round(pts.mean(0), 2),
        np.percentile(occl, [5, 95]),
    )
    assert len(v) < 65536
    data[key] = [
        pack(np.round(pts * 100).astype("<i2")),
        pack(f[:, ::-1].astype("<u2")),
        pack(np.clip(255 - occl * 10700, 70, 255).astype("u1")),
    ]


def main():
    rib = read("6QZP")
    L, S = [
        np.concatenate(
            [atoms(c) for c in rib if c.name.startswith(tag) and c.name != "S6"]
        )
        for tag in "LS"
    ]
    cen = (L.mean(0) + S.mean(0)) / 2
    y = L.mean(0) - S.mean(0)
    x = cen - atoms(rib["S6"]).mean(0)
    rot = axes(y, x)
    for k, a in zip(["large", "small"], [L, S]):
        surface(k, (a - cen) @ rot, 3.75, 3.55, 0.013)
    p = read("8XRJ")
    pol = np.concatenate([atoms(p[n]) for n in "ABCDEFGHIJKL"])
    r = atoms(p["P"])
    cen = pol.mean(0)
    rot = axes(r[:15].mean(0) - cen, atoms(p["T"])[:100].mean(0) - cen)
    surface("pol", (pol - cen) @ rot, 2.05, 2.55, 0.013)
    tr = read("1EHZ")["A"]
    anti = np.mean([pos(a) for i in [33, 34, 35] for a in tr[i]], 0)
    accept = pos(tr[75].find_atom("O3'", "*"))
    rot = axes(accept - anti, np.mean(atoms(tr), 0) - anti)
    surface("trna", (atoms(list(tr)[:76]) - anti) @ rot, 1.45, 1.98, 0.014)
    hb = g.read_structure("2hhb.pdb")[0]

    def rounded(x):
        return np.round(x, 2).tolist()

    cen = np.mean(np.concatenate([atoms(c) for c in hb]), 0)
    for c in hb:
        ca = np.array([pos(a) for r in c for a in r if a.name == "CA"]) - cen
        heme = [
            [*rounded(pos(a) - cen), a.element.name]
            for r in c
            if r.name == "HEM"
            for a in r
        ]
        data[c.name] = [rounded(ca), heme]
        print(c.name, ca.shape, ca.mean(0), len(heme), np.ptp(ca, 0))
    print(np.ptp(np.concatenate([atoms(c) for c in hb]), 0))
    with open("../assets/2hhb.json", "w") as output:
        json.dump({key: data.pop(key) for key in "ABCD"}, output, separators=(",", ":"))
    with open("models.json", "w") as output:
        json.dump(data, output, separators=(",", ":"))


if __name__ == "__main__":
    main()
