"""Unsectioned study volume in the release heart's resting coordinate frame.

Landmarks from journeys/source/assets/heart_section.py at 1a56fbf are copied
here for the isolated prototype. The production builder bakes a static cut.
"""

import sys
from pathlib import Path

import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from skimage.measure import marching_cubes

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "source/assets"))
from heart_section import LOW, STEP, X, Y, Z, merge, oval, trim, vessels


def tissue():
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


def model():
    field, blue, lumen = tissue()
    field = gaussian_filter(field, 0.61)
    field = np.copysign(np.maximum(abs(field), 0.0005), field)
    xyz, faces, _, _ = marching_cubes(field, 0, allow_degenerate=False)

    def take(channel):
        return map_coordinates(channel, xyz.T, order=1)

    solid = (field < 0).astype(np.float32)
    shade = 0.55 * take(gaussian_filter(solid, 5)) + 0.45 * take(
        gaussian_filter(solid, 12)
    )
    vertices = np.column_stack(
        [
            xyz * STEP + LOW,
            take(blue),
            np.clip((shade - 0.19) * 1.89, 0, 1),
            np.clip(0.67 + take(lumen) * 5, 0, 1),
        ]
    )
    # Negative inside. Only the thin band around zero needs precision.
    distance = np.round(np.clip(field * 1620 + 128, 0, 255)).astype("u1")
    out = sys.stdout.buffer
    out.write(np.array([len(vertices), faces.size, *distance.shape], "<u4").tobytes())
    out.write(vertices.astype("<f4").tobytes())
    out.write(faces.astype("<u4").tobytes())
    out.write(distance.tobytes(order="F"))


if __name__ == "__main__":
    model()
