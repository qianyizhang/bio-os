"""Author the intact heart and the earlier anterior section in the same atlas frame.

The sign field is negative inside tissue. Carve both sides separately, then
optionally cut the front for comparison. No radius or distance is a clinical measurement.
"""

import sys

import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import gaussian_filter, label, map_coordinates
from skimage.measure import marching_cubes

STEP = 0.03
LOW = np.array([-2.64, -2.64, -2.04], np.float32)
HIGH = [2.64, 4.08, 1.32]
AXES = [np.arange(a, b, STEP, dtype=np.float32) for a, b in zip(LOW, HIGH)]
X, Y, Z = np.ix_(*AXES)
SHAPE = tuple(map(len, AXES))


def merge(a, b, r=0.12):
    return np.minimum(a, b) - np.maximum(r - np.abs(a - b), 0) ** 2 / (4 * r)


def trim(a, b, r=0.04):
    return -merge(-a, -b, r)


def oval(x, y, z, w, h, d, lean=0):
    u = (X - x + lean * (Y - y)) / w
    return (np.sqrt(u * u + ((Y - y) / h) ** 2 + ((Z - z) / d) ** 2) - 1) * min(w, h, d)


def branch(knots, wall=0.078, end=True):
    """Sweep a changing radius. Section the terminal lip across the local tangent."""
    points = np.array(knots, dtype=np.float32)
    length = np.r_[0, np.cumsum(np.linalg.norm(np.diff(points[:, :3], axis=0), axis=1))]
    spline = CubicSpline(length, points, bc_type="natural")
    path = spline(np.linspace(0, length[-1], int(length[-1] / 0.063) + 2)).astype(
        np.float32
    )
    field = np.full(SHAPE, 1, np.float32)
    for x, y, z, r in path:
        box = tuple(
            slice(*np.searchsorted(axis, [p - r - 0.35, p + r + 0.35]))
            for axis, p in zip(AXES, [x, y, z])
        )
        a, b, c = np.ix_(*(axis[i] - p for axis, p, i in zip(AXES, [x, y, z], box)))
        np.minimum(field[box], np.sqrt(a * a + b * b + c * c) - r, out=field[box])
    inside = field + wall
    if end:
        x, y, z, r = path[-1]
        v = spline(length[-1], 1)[:3]
        a, b, c = (v / np.linalg.norm(v)).astype(np.float32)
        plane = (X - x) * a + (Y - y) * b + (Z - z) * c
        # Other loops of the same arch may extend past this tangent.
        field = trim(
            field,
            np.minimum(
                plane, r + 0.19 - np.sqrt((X - x) ** 2 + (Y - y) ** 2 + (Z - z) ** 2)
            ),
            0.025,
        )
    return field, inside


def vessels(lines, wall):
    outer = inner = 1.0
    for line in lines:
        f, g = branch(line, wall)
        outer = merge(outer, f, 0.115)
        inner = merge(inner, g, 0.088)
    return outer, inner


def tissue(*, full=False):
    # Curving ventricular mass, a single apex and the atrial shoulders.
    lv = oval(0.69, -0.58, -0.16, 0.973, 1.77, 1.01, 0.213)
    rv = oval(-0.43, -0.34, -0.08, 0.973, 1.48, 0.94, 0.373)
    atria = merge(
        oval(-0.977, 1.363, -0.31, 0.785, 0.824, 0.75, 0.02),
        oval(0.773, 1.33, -0.52, 0.846, 0.79, 0.78, -0.03),
        0.39,
    )
    muscle = merge(merge(lv, rv, 0.53), atria, 0.224)
    muscle = merge(muscle, oval(-0.06, 0.66, -0.29, 0.64, 1.08, 0.79), 0.29)
    muscle += 0.014 * np.sin(6 * Y + 2 * Z) * np.sin(5 * X - 2 * Y) + 0.008 * np.cos(
        9 * Y + 5 * X + Z
    )

    # Distinct atrioventricular passages flank a common curved partition.
    left = merge(
        oval(0.773, 1.343, -0.50, 0.657, 0.633, 0.618, -0.086),
        oval(0.76, -0.525, -0.105, 0.595, 1.295, 0.647, 0.165),
        0.12,
    )
    left = merge(left, oval(0.804, 0.585, -0.079, 0.462, 0.69, 0.44, -0.1), 0.142)
    right = merge(
        oval(-1.012, 1.377, -0.291, 0.601, 0.634, 0.598),
        oval(-0.478, -0.31, -0.105, 0.716, 1.179, 0.73, 0.371),
        0.19,
    )
    right = merge(right, oval(-0.857, 0.681, -0.074, 0.481, 0.705, 0.507, 0.188), 0.154)
    # Limit each blood space at the septum, including the subvalvular region.
    seam = 0.031 - 0.194 * Y + 0.043 * np.sin(3 * Y)
    right = trim(right, X - seam + 0.076, 0.16)
    left = trim(left, seam - X + 0.146, 0.173)
    cavities = merge(left, right, 0.065)
    # Relief follows the inner walls and recedes into the apex.
    ridges = (
        0.5
        + 0.5 * np.sin(26 * X + 3 * np.sin(6 * Z) + 4 * Y + 2 * np.sin(5 * Y + 3 * X))
    ) ** 3
    cavities += ridges * 0.108 * np.clip(0.33 - Y, 0, 1) * np.clip(-Z * 3, 0, 1)
    ripples = (0.5 + 0.5 * np.cos(25 * (X - 0.32 * Y) + 3 * np.sin(2 * Y) + 4 * Z)) ** 3
    cavities += ripples * 0.052 * np.clip((Y - 0.79) * 3, 0, 1) * np.clip(-Z * 3, 0, 1)
    for x in [-0.782, -0.592, -0.376, 0.591, 0.82, 1.08]:
        # Low ridges raised out of the back wall rather than free rods.
        band = X - x + 0.124 * (Y + 0.52) + 0.042 * np.sin(5 * Y + x * 4.0)
        cavities += (
            0.073
            * np.exp(-((band / 0.049) ** 2))
            * np.clip(0.74 - Y, 0, 1)
            * np.clip(-Z * 3, 0, 1)
        )
    for x, y, z, w, h, d, s in [
        (-0.862, -0.669, -0.348, 0.146, 0.611, 0.214, 0.32),
        (-0.324, -0.815, -0.377, 0.129, 0.513, 0.249, 0.242),
        (0.493, -0.978, -0.326, 0.144, 0.589, 0.195, 0.14),
        (1.116, -0.93, -0.296, 0.141, 0.612, 0.203, 0.114),
    ]:
        cavities = trim(cavities, -oval(x, y, z, w, h, d, s), 0.105)
    # Merge tapered venous roots directly into the atrial shoulders.
    caval, cava = vessels(
        [
            [
                (-1.18, 1.62, -0.39, 0.392),
                (-1.27, 2.05, -0.41, 0.313),
                (-1.344, 2.56, -0.283, 0.251),
                (-1.294, 3.037, -0.014, 0.207),
            ],
            [
                (-1.29, 1.18, -0.47, 0.35),
                (-1.43, 0.76, -0.537, 0.299),
                (-1.508, 0.24, -0.627, 0.276),
                (-1.48, -0.56, -0.674, 0.222),
            ],
        ],
        0.071,
    )
    returns, veins = vessels(
        [
            [
                (0.966, 1.625, -0.652, 0.249),
                (1.478, 1.697, -0.761, 0.183),
                (1.847, 1.805, -0.625, 0.154),
                (2.04, 1.813, -0.476, 0.127),
            ],
            [
                (1.10, 1.187, -0.712, 0.235),
                (1.525, 1.222, -0.742, 0.174),
                (2.026, 0.957, -0.414, 0.122),
            ],
            [
                (0.46, 1.475, -0.71, 0.237),
                (-0.29, 1.644, -1.21, 0.18),
                (-1.31, 1.619, -1.237, 0.154),
                (-2.043, 1.83, -0.768, 0.128),
            ],
            [
                (0.47, 1.166, -0.7, 0.226),
                (-0.39, 1.197, -1.22, 0.172),
                (-1.34, 1.192, -1.264, 0.143),
                (-2.129, 0.926, -0.897, 0.124),
            ],
        ],
        0.058,
    )
    outer = merge(merge(muscle, caval, 0.153), returns, 0.125)
    lumen = merge(merge(cavities, cava, 0.125), veins, 0.095)
    arch, aorta = vessels(
        [
            [
                (0.339, 0.279, 0.003, 0.205),
                (0.26, 0.726, 0.155, 0.228),
                (0.328, 1.39, 0.228, 0.355),
                (0.26, 2.068, 0.129, 0.303),
                (0.32, 2.628, -0.015, 0.302),
                (0.73, 2.986, -0.286, 0.314),
                (1.122, 2.949, -0.662, 0.281),
                (1.338, 2.61, -1.064, 0.253),
                (1.461, 1.8, -1.314, 0.218),
                (1.539, 0.19, -1.273, 0.19),
            ],
            [
                (0.392, 2.69, -0.064, 0.169),
                (0.253, 3.096, -0.069, 0.142),
                (0.024, 3.47, 0.006, 0.123),
            ],
            [
                (0.638, 2.964, -0.277, 0.15),
                (0.669, 3.278, -0.194, 0.111),
                (0.642, 3.603, -0.117, 0.095),
            ],
            [
                (0.96, 3.006, -0.433, 0.152),
                (1.059, 3.28, -0.367, 0.114),
                (1.28, 3.49, -0.317, 0.097),
            ],
        ],
        0.062,
    )
    trunk, pulm = vessels(
        [
            [
                (-0.273, 0.171, -0.015, 0.236),
                (-0.29, 0.739, 0.186, 0.269),
                (-0.39, 1.28, 0.344, 0.341),
                (-0.343, 1.754, 0.456, 0.338),
                (-0.043, 2.095, 0.476, 0.309),
                (0.336, 2.223, 0.632, 0.254),
                (1.241, 2.423, 0.192, 0.202),
                (1.85, 2.36, 0.007, 0.153),
                (2.174, 2.475, 0.11, 0.124),
            ],
            [
                (-0.21, 2.033, 0.446, 0.249),
                (-0.732, 2.184, 0.002, 0.211),
                (-0.929, 2.24, -0.843, 0.181),
                (-1.725, 2.37, -0.967, 0.172),
                (-2.147, 2.32, -0.726, 0.139),
            ],
        ],
        0.068,
    )
    if full:
        outside = merge(merge(outer, arch, 0.081), trunk, 0.085)
        # The earlier cutaway omitted the narrow anterior cuff at the base.
        cuff = merge(
            oval(-0.853, 0.728, -0.083, 0.71, 0.51, 0.681, 0.145),
            oval(0.812, 0.663, -0.102, 0.675, 0.526, 0.684, -0.09),
            0.09,
        )
        outside = merge(outside, cuff, 0.122)
        drain = np.maximum(0.145 - Y, np.minimum(aorta, pulm))
        inside = merge(lumen, drain, 0.043)
        whole = trim(outside, -inside, 0.016)
        # Distinguish the anterior pulmonary fork from the arch underneath.
        blue = np.clip(0.45 + (np.minimum(outer, arch) - trunk) * 6, 0, 1)
        blue = np.maximum(blue, np.clip((muscle - caval + 0.018) * 4.0, 0, 1))
        return whole, blue, inside

    # Curved section, with a rolled edge rather than a zero-thickness sheet.
    cut = Z - (
        0.113 + 0.085 * np.cos(2.6 * X + Y) - 0.195 * np.clip(Y - 0.52, 0, 1) - 0.04 * Y
    )
    body = trim(trim(outer, -lumen, 0.03), cut, 0.062)
    # The outlets travel anterior to the atria. Separate curved windows
    # reveal the roots. The projected route can be read from the front.
    # Blend a short muscular collar into each outlet and carve back the
    # leading lip to expose each valve at its own depth.
    a_cut = (
        Z - 0.18 + 0.26 * np.maximum(1.11 - Y, 0) - 1.94 * np.maximum(Y - 1.17, 0) ** 2
    )
    p_cut = (
        Z - 0.37 + 0.41 * np.maximum(1.17 - Y, 0) - 2.45 * np.maximum(Y - 1.393, 0) ** 2
    )
    root = trim(trim(arch, -aorta, 0.016), a_cut, 0.037)
    fork = trim(trim(trunk, -pulm, 0.02), p_cut, 0.042)
    # Expose outflow from below the semilunar leaflets, blending the
    # muscle into each side of the opening as the vessel rises.
    collar = np.maximum(0.04 - Y, Y - 1.31)
    drain = np.minimum(aorta, pulm)
    body = trim(body, -np.maximum(drain, collar), 0.048)
    root = trim(root, 0.541 - Y, 0.054)
    fork = trim(fork, 0.564 - Y, 0.05)
    base = merge(merge(body, root, 0.093), fork, 0.084)
    whole = trim(base, -np.maximum(drain, collar), 0.049)
    blue = np.maximum(
        np.clip((muscle - caval + 0.02) * 3.41, 0, 1),
        np.clip((body - fork + 0.14) * 6, 0, 1),
    )
    blue = np.where((root < body) & (root < fork), 0, blue)
    section = np.clip(1 - abs(cut) / 0.104, 0, 1) * np.clip(
        1 - (body - whole) * 15, 0, 1
    )
    section *= np.clip((0.09 - caval) * -7, 0, 1) * np.clip((0.09 - returns) * -7, 0, 1)
    section = np.maximum(
        section,
        0.44
        * np.clip(1 - np.abs(np.minimum(a_cut, p_cut)) / 0.069, 0, 1)
        * np.clip((body - whole) * 18, 0, 1),
    )
    return whole, section, blue, np.minimum(lumen, np.minimum(aorta, pulm))


def main():
    field, section, blue, inner = tissue()
    connected, n = label(field < 0)
    sizes = np.bincount(connected.ravel())[1:]
    if n > 1:
        if np.sort(sizes)[-2] > 70:
            raise ValueError(sizes)
        field[(field < 0) & (connected != 1 + sizes.argmax())] = 0.03
    solid = (field < 0).astype(np.float32)
    # Keep iso-vertices away from lattice corners by more than the
    # quantization step, so adjacent edges retain distinct endpoints.
    field = gaussian_filter(field, 0.65)
    field = np.copysign(np.maximum(abs(field), 0.00048), field)
    xyz, faces, _, _ = marching_cubes(field, 0, allow_degenerate=False)

    def sample(v):
        return map_coordinates(v, xyz.T, order=1)

    # Ambient occlusion from the actual cutaway volume at two scales.
    ao = (
        sample(gaussian_filter(solid, 4)) * 0.45
        + sample(gaussian_filter(solid, 11)) * 0.55
    )
    channels = np.stack(
        [
            sample(section),
            sample(blue),
            np.clip((ao - 0.16) * 1.84, 0, 1),
            np.clip(0.73 + sample(inner) * 5, 0, 1),
        ],
        axis=1,
    )
    vertices = np.column_stack((xyz * STEP + LOW, channels))
    out = sys.stdout.buffer
    out.write(np.array([len(vertices), faces.size], "<u4").tobytes())
    out.write(vertices.astype("<f4").tobytes())
    out.write(faces.astype("<u4").tobytes())


if __name__ == "__main__":
    main()
